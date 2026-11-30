import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ComputedAnalytics, KpiId } from '../types/cafe';
import { formatINR, formatNumberIN } from '../utils/format';
import { detectSoftwareWebGL } from '../three/proceduralTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ThreeDDataExplorationProps {
  analytics: ComputedAnalytics;
  hoveredKpi: KpiId | null;
  onHoverKpi?: (kpiId: KpiId | null) => void;
  onSelectProduct?: (itemName: string) => void;
}

interface BarDatum {
  key: string;
  label: string;
  value: number;
  formattedValue: string;
  subLabel: string;
  isHighlight: boolean;
  selectableItem?: string;
}

interface KpiSeriesDescriptor {
  title: string;
  subtitle: string;
  unitLabel: string;
  peakSummary: string;
  bars: BarDatum[];
}

const PARTICLE_COUNT = 120;

const KPI_META: { id: KpiId; shortLabel: string }[] = [
  { id: 'revenue', shortLabel: 'Revenue' },
  { id: 'orders', shortLabel: 'Orders' },
  { id: 'items', shortLabel: 'Items' },
  { id: 'aov', shortLabel: 'AOV' },
  { id: 'peak-hour', shortLabel: 'Peak Hour' },
  { id: 'top-item', shortLabel: 'Top Item' },
];

function buildKpiSeries(
  analytics: ComputedAnalytics,
  kpi: KpiId | null,
): KpiSeriesDescriptor | null {
  if (!kpi) return null;

  switch (kpi) {
    case 'revenue': {
      const slice = analytics.dailySeries.slice(-24);
      const maxVal = Math.max(1, ...slice.map((d) => d.revenue));
      return {
        title: 'Daily Revenue Skyline',
        subtitle: 'Particles converged into daily gross revenue columns from /api/sales/data',
        unitLabel: 'Gross Revenue (INR)',
        peakSummary: `${analytics.highestSalesDay.dayName} (${analytics.highestSalesDay.date}): ${formatINR(analytics.highestSalesDay.revenue)}`,
        bars: slice.map((d) => ({
          key: d.date,
          label: d.shortDate,
          value: d.revenue,
          formattedValue: formatINR(d.revenue),
          subLabel: `${formatNumberIN(d.orders)} orders · ${formatNumberIN(d.items)} items`,
          isHighlight: d.revenue >= maxVal * 0.96,
        })),
      };
    }
    case 'orders': {
      const slice = analytics.dailySeries.slice(-24);
      const maxVal = Math.max(1, ...slice.map((d) => d.orders));
      return {
        title: 'Daily Order Volume',
        subtitle: 'Each bar height reflects fulfilled tickets per active café day',
        unitLabel: 'Unique Orders',
        peakSummary: `Total ${formatNumberIN(analytics.totalOrders)} orders across ${analytics.dayCount} days`,
        bars: slice.map((d) => ({
          key: d.date,
          label: d.shortDate,
          value: d.orders,
          formattedValue: `${formatNumberIN(d.orders)} orders`,
          subLabel: `${formatINR(d.revenue)} daily revenue`,
          isHighlight: d.orders >= maxVal * 0.96,
        })),
      };
    }
    case 'items': {
      const slice = analytics.dailySeries.slice(-24);
      const maxVal = Math.max(1, ...slice.map((d) => d.items));
      return {
        title: 'Items Sold Velocity',
        subtitle: 'Unit volume served across Coffee, Tea, Food, Snacks, and Dessert',
        unitLabel: 'Units Sold',
        peakSummary: `${formatNumberIN(analytics.itemsSold)} items · ${(analytics.itemsSold / Math.max(1, analytics.totalOrders)).toFixed(2)} per ticket`,
        bars: slice.map((d) => ({
          key: d.date,
          label: d.shortDate,
          value: d.items,
          formattedValue: `${formatNumberIN(d.items)} items`,
          subLabel: `${formatNumberIN(d.orders)} orders`,
          isHighlight: d.items >= maxVal * 0.96,
        })),
      };
    }
    case 'aov': {
      const slice = analytics.dailySeries.slice(-24);
      const maxVal = Math.max(1, ...slice.map((d) => d.avgOrderValue));
      return {
        title: 'Average Order Value Curve',
        subtitle: 'Mean basket ticket size tracked across the selected window',
        unitLabel: 'Average Basket (INR)',
        peakSummary: `Overall AOV: ${formatINR(analytics.averageOrderValue, 2)}`,
        bars: slice.map((d) => ({
          key: d.date,
          label: d.shortDate,
          value: d.avgOrderValue,
          formattedValue: formatINR(d.avgOrderValue, 2),
          subLabel: `${formatNumberIN(d.orders)} orders`,
          isHighlight: d.avgOrderValue >= maxVal * 0.96,
        })),
      };
    }
    case 'peak-hour': {
      const activeHours = analytics.hourlySeries.filter(
        (h) => h.revenue > 0 || (h.hour >= 8 && h.hour <= 22),
      );
      return {
        title: 'Hourly Demand Rhythm',
        subtitle: '120 order particles aligned by hour of day — campus rush peaks at evening',
        unitLabel: 'Hourly Revenue (INR)',
        peakSummary: `Peak: ${analytics.peakHour.label} (${formatINR(analytics.peakHour.revenue)})`,
        bars: activeHours.map((h) => ({
          key: String(h.hour),
          label: h.label,
          value: h.revenue,
          formattedValue: formatINR(h.revenue),
          subLabel: `${formatNumberIN(h.orders)} orders · ${formatNumberIN(h.items)} items`,
          isHighlight: h.isPeak,
        })),
      };
    }
    case 'top-item': {
      const products = analytics.productSeries;
      return {
        title: 'Product Revenue Pillars',
        subtitle: 'Particles clustered into proportional menu item towers (click a tower to filter)',
        unitLabel: 'Product Revenue (INR)',
        peakSummary: `Leader: ${analytics.topProduct.item} (${analytics.topProduct.sharePct.toFixed(1)}% share)`,
        bars: products.map((p, i) => ({
          key: p.item,
          label: p.item,
          value: p.revenue,
          formattedValue: formatINR(p.revenue),
          subLabel: `${formatNumberIN(p.quantity)} units · ${p.sharePct.toFixed(1)}% share`,
          isHighlight: i === 0,
          selectableItem: p.item,
        })),
      };
    }
  }
}

interface ParticleSeed {
  angle: number;
  radius: number;
  heightOffset: number;
  speed: number;
  phase: number;
  scale: number;
  tintMix: number;
}

const ParticleBarMorphScene: React.FC<{
  series: KpiSeriesDescriptor | null;
  reducedMotion: boolean;
  hoveredBarIdx: number | null;
  onHoverBar: (idx: number | null) => void;
  onSelectBar: (idx: number) => void;
}> = ({ series, reducedMotion, hoveredBarIdx, onHoverBar, onSelectBar }) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const hitGroupRef = useRef<THREE.Group>(null);
  const morphProgressRef = useRef(0);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorWorking = useMemo(() => new THREE.Color(), []);
  const colEspresso = useMemo(() => new THREE.Color('#8a5a36'), []);
  const colAmber = useMemo(() => new THREE.Color('#d48c46'), []);
  const colPeak = useMemo(() => new THREE.Color('#f7c677'), []);
  const colCrema = useMemo(() => new THREE.Color('#ead9c5'), []);
  const colHover = useMemo(() => new THREE.Color('#ffffff'), []);

  // Deterministic particle cloud seeds (zero Math.random during render/animation)
  const seeds = useMemo<ParticleSeed[]>(() => {
    const arr: ParticleSeed[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const golden = i * 2.399963229728653;
      const norm = (i + 0.5) / PARTICLE_COUNT;
      arr.push({
        angle: golden,
        radius: 1.15 + Math.sqrt(norm) * 3.25,
        heightOffset: 0.45 + ((i * 37) % 100) / 48,
        speed: 0.22 + ((i * 19) % 10) * 0.025,
        phase: (i * 0.618) % (Math.PI * 2),
        scale: 0.11 + ((i * 13) % 7) * 0.015,
        tintMix: ((i * 29) % 100) / 100,
      });
    }
    return arr;
  }, []);

  // Compute bar layout geometry targets whenever active series changes
  const barLayout = useMemo(() => {
    if (!series || series.bars.length === 0) return [];
    const count = series.bars.length;
    const span = Math.min(8.4, Math.max(4.6, count * 0.42));
    const spacing = count > 1 ? span / (count - 1) : 0;
    const startX = count > 1 ? -span / 2 : 0;
    const maxVal = Math.max(1, ...series.bars.map((b) => b.value));
    const minVal = Math.min(...series.bars.map((b) => b.value));
    const range = maxVal - minVal;

    const barWidth = count <= 8 ? 0.52 : count <= 16 ? 0.28 : 0.2;

    return series.bars.map((bar, idx) => {
      // Keep subtle relative contrast even for tight series like AOV
      const rawRatio = bar.value / maxVal;
      const boostedRatio =
        range > 0 && minVal / maxVal > 0.65
          ? 0.25 + ((bar.value - minVal) / range) * 0.75
          : Math.max(0.08, rawRatio);
      const totalHeight = Math.max(0.24, boostedRatio * 2.85);
      return {
        idx,
        datum: bar,
        x: startX + idx * spacing,
        z: 0,
        width: barWidth,
        totalHeight,
      };
    });
  }, [series]);

  // Persistent per-particle interpolated state for smooth cloud <-> bar morph
  const currentPos = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  const currentScale = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const s = seeds[i];
      currentPos.current[i * 3] = Math.cos(s.angle) * s.radius;
      currentPos.current[i * 3 + 1] = s.heightOffset;
      currentPos.current[i * 3 + 2] = Math.sin(s.angle) * (s.radius * 0.55);
      currentScale.current[i * 3] = s.scale;
      currentScale.current[i * 3 + 1] = s.scale;
      currentScale.current[i * 3 + 2] = s.scale;
    }
  }, [seeds]);

  useFrame((state, delta) => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();
    const targetMorph = barLayout.length > 0 ? 1 : 0;
    const dampSpeed = reducedMotion ? 24 : 7.5;
    morphProgressRef.current = THREE.MathUtils.damp(
      morphProgressRef.current,
      targetMorph,
      dampSpeed,
      dt,
    );

    const morph = morphProgressRef.current;
    const barCount = barLayout.length;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const s = seeds[i];
      // Cloud target position
      const orbitAngle = s.angle + t * s.speed * 0.35;
      const cloudX = Math.cos(orbitAngle) * s.radius;
      const cloudY = s.heightOffset + Math.sin(t * 1.1 + s.phase) * 0.22;
      const cloudZ = Math.sin(orbitAngle) * (s.radius * 0.52);

      let tx = cloudX;
      let ty = cloudY;
      let tz = cloudZ;
      let sx = s.scale;
      let sy = s.scale;
      let sz = s.scale;
      let rotY = t * 0.4 + s.phase;
      let rotX = t * 0.25;

      let barIndexForParticle = -1;
      let isPeakBar = false;
      let isHoveredBar = false;

      if (barCount > 0) {
        barIndexForParticle = i % barCount;
        const slotIndex = Math.floor(i / barCount);
        const totalSlotsInBar = Math.max(
          1,
          Math.floor((PARTICLE_COUNT - 1 - barIndexForParticle) / barCount) + 1,
        );
        const bar = barLayout[barIndexForParticle];
        isPeakBar = bar.datum.isHighlight;
        isHoveredBar = hoveredBarIdx === barIndexForParticle;

        const sliceHeight = bar.totalHeight / totalSlotsInBar;
        const barX = bar.x;
        const barY = sliceHeight * (slotIndex + 0.5);
        const barZ = isHoveredBar ? 0.16 : 0;

        tx = THREE.MathUtils.lerp(cloudX, barX, morph);
        ty = THREE.MathUtils.lerp(cloudY, barY, morph);
        tz = THREE.MathUtils.lerp(cloudZ, barZ, morph);

        const targetW = bar.width * (isHoveredBar ? 1.16 : 1);
        const targetH = Math.max(0.05, sliceHeight * 0.94);
        sx = THREE.MathUtils.lerp(s.scale, targetW, morph);
        sy = THREE.MathUtils.lerp(s.scale, targetH, morph);
        sz = THREE.MathUtils.lerp(s.scale, targetW, morph);
        rotY = THREE.MathUtils.lerp(rotY, 0, morph);
        rotX = THREE.MathUtils.lerp(rotX, 0, morph);
      }

      const px = THREE.MathUtils.damp(currentPos.current[i * 3], tx, dampSpeed + 2, dt);
      const py = THREE.MathUtils.damp(currentPos.current[i * 3 + 1], ty, dampSpeed + 2, dt);
      const pz = THREE.MathUtils.damp(currentPos.current[i * 3 + 2], tz, dampSpeed + 2, dt);
      currentPos.current[i * 3] = px;
      currentPos.current[i * 3 + 1] = py;
      currentPos.current[i * 3 + 2] = pz;

      const csx = THREE.MathUtils.damp(currentScale.current[i * 3], sx, dampSpeed + 2, dt);
      const csy = THREE.MathUtils.damp(currentScale.current[i * 3 + 1], sy, dampSpeed + 2, dt);
      const csz = THREE.MathUtils.damp(currentScale.current[i * 3 + 2], sz, dampSpeed + 2, dt);
      currentScale.current[i * 3] = csx;
      currentScale.current[i * 3 + 1] = csy;
      currentScale.current[i * 3 + 2] = csz;

      dummy.position.set(px, py, pz);
      dummy.rotation.set(rotX * (1 - morph), rotY * (1 - morph), 0);
      dummy.scale.set(csx, csy, csz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Dynamic material color: espresso/crema cloud -> data amber/gold bars
      if (morph < 0.15) {
        colorWorking.lerpColors(colEspresso, colCrema, s.tintMix);
        if (s.tintMix > 0.72) colorWorking.lerp(colAmber, 0.7);
      } else {
        if (isHoveredBar) {
          colorWorking.copy(colPeak).lerp(colHover, 0.32);
        } else if (isPeakBar) {
          colorWorking.copy(colPeak);
        } else {
          colorWorking.copy(colEspresso).lerp(colAmber, 0.48 + (barIndexForParticle % 3) * 0.12);
        }
      }
      mesh.setColorAt(i, colorWorking);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  // Determine active callout bar (hovered bar or highlighted peak bar)
  const calloutBar = useMemo(() => {
    if (barLayout.length === 0) return null;
    if (hoveredBarIdx !== null && barLayout[hoveredBarIdx]) {
      return barLayout[hoveredBarIdx];
    }
    return barLayout.find((b) => b.datum.isHighlight) ?? barLayout[barLayout.length - 1];
  }, [barLayout, hoveredBarIdx]);

  return (
    <group>
      {/* Studio Espresso Lighting */}
      <ambientLight intensity={0.48} color="#f5e9db" />
      <hemisphereLight args={['#f6e5cf', '#1b1410', 0.55]} />
      <directionalLight position={[5, 8, 6]} intensity={1.85} color="#fff2de" />
      <directionalLight position={[-6, 4, -4]} intensity={0.75} color="#d48c46" />
      <pointLight position={[0, 3.2, 2.5]} intensity={1.4} distance={14} color="#e09f5a" />

      {/* Architectural Dark Stage & Subtle Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[16, 10]} />
        <meshStandardMaterial color="#16110e" roughness={0.9} metalness={0.12} />
      </mesh>
      <gridHelper args={[12, 24, '#47362a', '#261d17']} position={[0, 0.002, 0]} />

      {/* Instanced Morphing Particle / Bar Mesh */}
      <instancedMesh ref={instancedRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          roughness={0.28}
          metalness={0.35}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Invisible Raycast Columns when morphed into bars for hover/click telemetry */}
      <group ref={hitGroupRef}>
        {barLayout.map((bar) => (
          <mesh
            key={bar.datum.key}
            position={[bar.x, bar.totalHeight / 2, 0]}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onHoverBar(bar.idx);
            }}
            onPointerOut={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onHoverBar(null);
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onSelectBar(bar.idx);
            }}
          >
            <boxGeometry args={[Math.max(0.28, bar.width * 1.2), bar.totalHeight + 0.35, 0.45]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Single Floating Datum Annotation on Peak / Hovered Bar */}
      {calloutBar && (
        <Html
          position={[calloutBar.x, calloutBar.totalHeight + 0.42, 0]}
          center
          distanceFactor={8}
          zIndexRange={[10, 0]}
        >
          <div className="pointer-events-none px-2.5 py-1.5 rounded-lg bg-[#120E0C]/92 border border-[#D48C46]/55 text-[#F7F4EE] shadow-lg whitespace-nowrap text-center">
            <p className="text-[10px] uppercase tracking-wider text-[#E09F5A] font-medium">
              {calloutBar.datum.label}
            </p>
            <p className="text-xs font-mono-tabular font-semibold">
              {calloutBar.datum.formattedValue}
            </p>
          </div>
        </Html>
      )}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.46}
        minAzimuthAngle={-Math.PI * 0.26}
        maxAzimuthAngle={Math.PI * 0.26}
        enableDamping
        dampingFactor={0.07}
      />
    </group>
  );
};

export const ThreeDDataExploration: React.FC<ThreeDDataExplorationProps> = ({
  analytics,
  hoveredKpi,
  onHoverKpi,
  onSelectProduct,
}) => {
  const reducedMotion = useReducedMotion();
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [lockedKpi, setLockedKpi] = useState<KpiId | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);

  useEffect(() => {
    setIsSoftwareGl(detectSoftwareWebGL());
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  const activeKpi = hoveredKpi ?? lockedKpi;
  const activeSeries = useMemo(
    () => buildKpiSeries(analytics, activeKpi),
    [analytics, activeKpi],
  );

  // Reset bar hover when KPI switches
  useEffect(() => {
    setHoveredBarIdx(null);
  }, [activeKpi]);

  const handleSelectBar = (idx: number) => {
    if (!activeSeries || !onSelectProduct) return;
    const bar = activeSeries.bars[idx];
    if (bar?.selectableItem) {
      onSelectProduct(bar.selectableItem);
    }
  };

  return (
    <section
      aria-labelledby="data-exploration-heading"
      data-cursor="spatial"
      className="bg-[#120E0C] text-[#F7F4EE] border border-[#2C221C] rounded-xl overflow-hidden shadow-lg"
    >
      {/* Top Contextual Bar */}
      <div className="px-5 py-4 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#E09F5A] font-medium uppercase tracking-wider">
            <span>3D Data Exploration</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#D8CBB8] normal-case">
              {activeSeries ? activeSeries.unitLabel : `${formatNumberIN(analytics.recordCount)} Live Records`}
            </span>
          </div>
          <h2 id="data-exploration-heading" className="text-lg sm:text-xl font-semibold text-[#F7F4EE] mt-0.5 truncate">
            {activeSeries ? activeSeries.title : 'Ambient Sales Particle Field'}
          </h2>
          <p className="text-xs text-[#B9ACA0] mt-0.5 truncate">
            {activeSeries
              ? activeSeries.subtitle
              : 'Hover any KPI card above — or choose a dimension — to morph 120 data particles into 3D bar charts.'}
          </p>
        </div>

        {/* Accessible Dimension Selector (mirrors KPI hover for touch & keyboard) */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select 3D metric morph">
          <button
            type="button"
            onClick={() => {
              setLockedKpi(null);
              onHoverKpi?.(null);
            }}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeKpi === null
                ? 'bg-[#D48C46] text-[#120E0C]'
                : 'bg-[#1E1714] text-[#C8BCAE] hover:text-white border border-white/10'
            }`}
          >
            Particle Cloud
          </button>
          {KPI_META.map((item) => {
            const isActive = activeKpi === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLockedKpi((prev) => (prev === item.id ? null : item.id))}
                onMouseEnter={() => onHoverKpi?.(item.id)}
                onMouseLeave={() => onHoverKpi?.(null)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#D48C46] text-[#120E0C]'
                    : 'bg-[#1E1714] text-[#C8BCAE] hover:text-white border border-white/10'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive R3F Viewport */}
      <div className="relative h-[300px] sm:h-[330px] w-full bg-[#120E0C]">
        {webglReady ? (
          <Canvas
            dpr={isSoftwareGl ? 1 : [1, 2]}
            camera={{ position: [0, 3.1, 7.6], fov: 39 }}
            gl={{ antialias: !isSoftwareGl, powerPreference: 'high-performance' }}
          >
            <color attach="background" args={['#120E0C']} />
            <fog attach="fog" args={['#120E0C', 9, 19]} />
            <ParticleBarMorphScene
              series={activeSeries}
              reducedMotion={reducedMotion}
              hoveredBarIdx={hoveredBarIdx}
              onHoverBar={setHoveredBarIdx}
              onSelectBar={handleSelectBar}
            />
          </Canvas>
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center px-6 text-center">
            <p className="text-sm font-medium text-[#F7F4EE]">
              {activeSeries ? activeSeries.title : 'Live Sales Telemetry'}
            </p>
            <p className="text-xs text-[#B9ACA0] mt-1">
              {activeSeries
                ? activeSeries.peakSummary
                : `${formatNumberIN(analytics.totalOrders)} orders · ${formatINR(analytics.totalRevenue)}`}
            </p>
          </div>
        )}

        {/* Bottom Live Telemetry Readout */}
        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-[#1A1411]/90 border border-white/10 text-[#E8DFD3] font-mono-tabular">
            {activeSeries && hoveredBarIdx !== null && activeSeries.bars[hoveredBarIdx]
              ? `${activeSeries.bars[hoveredBarIdx].label}: ${activeSeries.bars[hoveredBarIdx].formattedValue} (${activeSeries.bars[hoveredBarIdx].subLabel})`
              : activeSeries
                ? activeSeries.peakSummary
                : `Cloud Active · ${formatNumberIN(analytics.totalOrders)} orders · ${formatINR(analytics.totalRevenue)}`}
          </div>
          <span className="px-2.5 py-1 rounded-md bg-[#1A1411]/85 border border-white/10 text-[#A89A8B]">
            Drag to orbit · Hover KPI cards to morph
          </span>
        </div>
      </div>
    </section>
  );
};

export default ThreeDDataExploration;
