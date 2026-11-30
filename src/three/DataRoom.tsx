import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './proceduralTextures';
import { formatINR, formatNumberIN } from '../utils/format';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';

export interface Data3DItem {
  item: string;
  category: string;
  revenue: number;
  quantity: number;
  sharePct: number;
}

export interface HourlyDataPoint {
  hour: number;
  label: string;
  revenue: number;
  orders: number;
}

interface DataRoomProps {
  items: Data3DItem[];
  hourlySeries?: HourlyDataPoint[];
  selectedProduct?: string | null;
  selectedCategory?: string | null;
  onSelectProduct?: (itemName: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Coffee: '#d48c46',
  Tea: '#15803d',
  Food: '#b45309',
  Snacks: '#eab308',
  Dessert: '#8c4a2f',
};

const _targetCam = new THREE.Vector3();

export const DataRoom: React.FC<DataRoomProps> = ({
  items,
  hourlySeries = [],
  selectedProduct = null,
  selectedCategory = null,
  onSelectProduct,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState<Data3DItem | null>(null);
  const [localSelected, setLocalSelected] = useState<Data3DItem | null>(items[0] ?? null);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [cameraMode, setCameraMode] = useState<'iso' | 'front' | 'top'>('iso');
  const [webglFailed, setWebglFailed] = useState(false);

  const itemsRef = useRef<Data3DItem[]>(items);
  itemsRef.current = items;
  const hourlyRef = useRef<HourlyDataPoint[]>(hourlySeries);
  hourlyRef.current = hourlySeries;
  const selectedProductRef = useRef<string | null>(selectedProduct);
  selectedProductRef.current = selectedProduct;
  const selectedCategoryRef = useRef<string | null>(selectedCategory);
  selectedCategoryRef.current = selectedCategory;
  const onSelectRef = useRef(onSelectProduct);
  onSelectRef.current = onSelectProduct;

  const cameraModeRef = useRef<'iso' | 'front' | 'top'>(cameraMode);
  cameraModeRef.current = cameraMode;
  const resetCamFlagRef = useRef(false);

  useEffect(() => {
    if (selectedProduct) {
      const match = items.find((i) => i.item === selectedProduct);
      if (match) setLocalSelected(match);
    } else if (items.length > 0 && (!localSelected || !items.some((i) => i.item === localSelected.item))) {
      setLocalSelected(items[0]);
    }
  }, [items, selectedProduct, localSelected]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120E0C');
    scene.fog = new THREE.FogExp2('#120E0C', 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(5.4, 4.3, 7.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(0, 1.35, 0);

    let userInteracting = false;
    controls.addEventListener('start', () => {
      userInteracting = true;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    // Controlled neutral + warm BI lighting
    const hemi = new THREE.HemisphereLight('#c9d6e8', '#2a1d14', 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffdfb8', 2.0);
    key.position.set(5, 8, 5);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#d48c46', 0.95);
    rim.position.set(-5, 4, -5);
    scene.add(rim);

    const disposables: { dispose: () => void }[] = [];

    // Architectural Deck & Subtle Spatial Grid
    const deckGeo = new THREE.BoxGeometry(10.2, 0.18, 5.4);
    const deckMat = new THREE.MeshStandardMaterial({
      color: '#1b1613',
      roughness: 0.72,
      metalness: 0.18,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.y = -0.09;
    deck.receiveShadow = true;
    scene.add(deck);

    const grid = new THREE.GridHelper(10, 20, '#4f3e31', '#271f1a');
    grid.position.y = 0.005;
    scene.add(grid);
    disposables.push(deckGeo, deckMat);

    // Subtle Background Hourly Trajectory Line Ribbon
    const ribbonPoints: THREE.Vector3[] = [];
    const hrList = hourlyRef.current;
    const maxHrRev = Math.max(1, ...hrList.map((h) => h.revenue));
    if (hrList.length > 1) {
      hrList.forEach((h, idx) => {
        const rx = -4.2 + (idx / (hrList.length - 1)) * 8.4;
        const ry = 0.65 + (h.revenue / maxHrRev) * 2.2;
        ribbonPoints.push(new THREE.Vector3(rx, ry, -1.9));
      });
    } else {
      ribbonPoints.push(new THREE.Vector3(-4, 1.2, -1.9), new THREE.Vector3(4, 1.8, -1.9));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 48, 0.035, 8, false);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: '#d48c46',
      emissive: '#9a5018',
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    scene.add(ribbonMesh);
    disposables.push(ribbonGeo, ribbonMat);

    // Sculpted Vertical Revenue Towers
    const barsGroup = new THREE.Group();
    scene.add(barsGroup);

    const brassRingGeo = new THREE.CylinderGeometry(0.46, 0.5, 0.08, 24);
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#c88c42',
      metalness: 0.88,
      roughness: 0.24,
    });
    const capGeo = new THREE.CylinderGeometry(0.36, 0.38, 0.07, 24);
    const barUnitGeo = new THREE.CylinderGeometry(0.35, 0.38, 1, 24);
    barUnitGeo.translate(0, 0.5, 0);

    const categoryOrbGeo = new THREE.OctahedronGeometry(0.14, 0);
    disposables.push(brassRingGeo, brassMat, capGeo, barUnitGeo, categoryOrbGeo);

    interface BarNode {
      itemName: string;
      category: string;
      pillar: THREE.Mesh;
      cap: THREE.Mesh;
      orb: THREE.Mesh;
      hitBox: THREE.Mesh;
      material: THREE.MeshPhysicalMaterial;
      targetHeight: number;
      currentHeight: number;
    }

    const barNodes: BarNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    const initialItems = itemsRef.current.length > 0 ? itemsRef.current : [];
    const count = initialItems.length;
    const spacing = 1.45;
    const startX = -((count - 1) * spacing) / 2;

    initialItems.forEach((entry, idx) => {
      const x = startX + idx * spacing;
      const z = idx % 2 === 0 ? 0.3 : -0.2;
      const colorHex = CATEGORY_COLORS[entry.category] ?? '#d48c46';

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(x, 0, z);

      const baseRing = new THREE.Mesh(brassRingGeo, brassMat);
      baseRing.position.y = 0.04;
      baseRing.receiveShadow = true;
      nodeGroup.add(baseRing);

      const pMat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.26,
        metalness: 0.24,
        clearcoat: 0.45,
        emissive: '#000000',
        emissiveIntensity: 0,
      });
      const pillar = new THREE.Mesh(barUnitGeo, pMat);
      pillar.position.y = 0.08;
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      nodeGroup.add(pillar);

      const cap = new THREE.Mesh(capGeo, brassMat);
      cap.position.y = 1.08;
      nodeGroup.add(cap);

      const orb = new THREE.Mesh(categoryOrbGeo, pMat);
      orb.position.y = 1.35;
      nodeGroup.add(orb);

      const hitGeo = new THREE.BoxGeometry(1.0, 4.0, 1.0);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitBox = new THREE.Mesh(hitGeo, hitMat);
      hitBox.position.y = 2.0;
      hitBox.userData.itemName = entry.item;
      nodeGroup.add(hitBox);
      hitMeshes.push(hitBox);

      disposables.push(pMat, hitGeo, hitMat);
      barsGroup.add(nodeGroup);

      barNodes.push({
        itemName: entry.item,
        category: entry.category,
        pillar,
        cap,
        orb,
        hitBox,
        material: pMat,
        targetHeight: 1.5,
        currentHeight: 0.2,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let lastRaycast = 0;

    function updateMouse(clientX: number, clientY: number) {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycast < 45) return;
      lastRaycast = now;
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const name = hits[0].object.userData.itemName as string;
        const found = itemsRef.current.find((i) => i.item === name) ?? null;
        setHovered(found);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHovered(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onClick = (e: MouseEvent) => {
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const name = hits[0].object.userData.itemName as string;
        const found = itemsRef.current.find((i) => i.item === name);
        if (found) {
          setLocalSelected(found);
          onSelectRef.current?.(found.item);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta;

      const currentItems = itemsRef.current;
      const maxRev = Math.max(1, ...currentItems.map((i) => i.revenue));
      const activeProd = selectedProductRef.current;
      const activeCat = selectedCategoryRef.current;

      for (const node of barNodes) {
        const match = currentItems.find((i) => i.item === node.itemName);
        const rev = match?.revenue ?? 0;
        node.targetHeight = Math.max(0.2, (rev / maxRev) * 3.0);
        node.currentHeight = reducedMotion
          ? node.targetHeight
          : THREE.MathUtils.damp(node.currentHeight, node.targetHeight, 6, delta);

        const isHighlighted =
          (activeProd && node.itemName === activeProd) ||
          (!activeProd && activeCat && node.category === activeCat);
        const isDimmed =
          (activeProd && node.itemName !== activeProd) ||
          (!activeProd && activeCat && node.category !== activeCat);

        node.material.emissive.set(isHighlighted ? '#d48c46' : '#000000');
        node.material.emissiveIntensity = isHighlighted ? 0.35 : 0;
        node.material.opacity = isDimmed ? 0.42 : 1.0;
        node.material.transparent = Boolean(isDimmed);

        node.pillar.scale.y = node.currentHeight;
        node.cap.position.y = 0.08 + node.currentHeight + 0.035;
        node.orb.position.y =
          0.08 +
          node.currentHeight +
          0.34 +
          (reducedMotion ? 0 : Math.sin(elapsed * 2 + node.pillar.position.x) * 0.045);
        if (!reducedMotion) {
          node.orb.rotation.y += delta * (isHighlighted ? 1.8 : 0.8);
        }
      }

      if (resetCamFlagRef.current && !userInteracting) {
        const mode = cameraModeRef.current;
        if (mode === 'iso') _targetCam.set(5.4, 4.3, 7.2);
        else if (mode === 'front') _targetCam.set(0, 2.4, 8.6);
        else _targetCam.set(0, 9.0, 2.8);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 5, delta);
        if (camera.position.distanceTo(_targetCam) < 0.05) {
          resetCamFlagRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, items.length]);

  const activeDisplay = hovered ?? localSelected;

  const triggerCameraPreset = (mode: 'iso' | 'front' | 'top') => {
    setCameraMode(mode);
    resetCamFlagRef.current = true;
  };

  if (webglFailed) {
    return (
      <div className="rounded-xl border border-[#342A23] bg-[#16110E] p-8 text-[#F5EFE6]">
        <p className="font-display text-xl mb-4">Sales Data Room — Revenue Distribution</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((item) => (
            <button
              key={item.item}
              type="button"
              onClick={() => onSelectProduct?.(item.item)}
              className="text-left p-4 rounded-lg bg-[#201915] border border-[#342A23] hover:border-[#D48C46]"
            >
              <p className="text-xs text-[#C8BCAE]">{item.category}</p>
              <p className="font-semibold text-base mt-1">{item.item}</p>
              <p className="font-mono-tabular text-lg text-[#D48C46] mt-2">{formatINR(item.revenue)}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-cursor="spatial"
      className="relative w-full h-[460px] md:h-[540px] rounded-xl overflow-hidden border border-[#2F251F] bg-[#120E0C]"
    >
      <div ref={mountRef} className="w-full h-full" aria-label="The Sales Data Room 3D Visualization" />

      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
        <div className="bg-[#181310]/92 border border-[#342A23] rounded-lg px-4 py-2.5 text-[#F5EFE6]">
          <p className="text-xs text-[#C4B5A5]">
            {hovered ? 'Hovering Tower' : 'Focused Product'} · {activeDisplay?.category ?? 'Menu'}
          </p>
          <div className="flex flex-wrap items-baseline gap-4 mt-0.5">
            <span className="font-semibold text-base whitespace-nowrap">{activeDisplay?.item ?? '—'}</span>
            <span className="font-mono-tabular text-base text-[#E09F5A] font-semibold">
              {formatINR(activeDisplay?.revenue ?? 0)}
            </span>
            <span className="font-mono-tabular text-xs text-[#C4B5A5]">
              {formatNumberIN(activeDisplay?.quantity ?? 0)} units ({(activeDisplay?.sharePct ?? 0).toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[94vw] flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => setControlsCollapsed((v) => !v)}
          className="px-3 py-1 rounded-t-lg bg-[#1F1814] border border-b-0 border-[#3B2F27] text-xs font-medium text-[#E6DDD2] hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          aria-expanded={!controlsCollapsed}
        >
          {controlsCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{controlsCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        {!controlsCollapsed && (
          <div className="bg-[#1B1512]/95 border border-[#3B2F27] rounded-lg px-3 py-2 flex flex-wrap items-center justify-center gap-2 shadow-lg">
            <span className="text-xs text-[#B5A697] px-1 whitespace-nowrap">
              Drag to orbit · Click tower to cross-filter
            </span>
            <div className="h-4 w-px bg-[#3B2F27] hidden sm:block" aria-hidden="true" />
            <div className="flex items-center gap-1">
              {(['iso', 'front', 'top'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => triggerCameraPreset(preset)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    cameraMode === preset
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#D6C9BA] hover:bg-[#2A211C]'
                  }`}
                >
                  {preset === 'iso' ? 'Isometric' : preset === 'front' ? 'Elevation' : 'Top View'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => triggerCameraPreset('iso')}
                className="p-1.5 text-[#D6C9BA] hover:text-white rounded-md hover:bg-[#2A211C] transition-colors"
                aria-label="Reset camera view"
                title="Reset camera view"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Revenue3DChart = DataRoom;
