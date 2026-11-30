import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createContactShadowTexture, detectSoftwareWebGL } from '../three/proceduralTextures';

type CursorMode =
  | 'default'
  | 'button'
  | 'link'
  | 'card'
  | 'product'
  | 'kpi'
  | 'chart'
  | 'spatial';

const TRAIL_COUNT = 7;

function detectCursorMode(target: HTMLElement | null): CursorMode {
  if (!target) return 'default';
  if (target.closest('[data-cursor="product"]')) return 'product';
  if (target.closest('[data-cursor="kpi"]')) return 'kpi';
  if (target.closest('[data-cursor="chart"], .recharts-wrapper')) return 'chart';
  if (target.closest('[data-cursor="spatial"], canvas')) return 'spatial';
  if (
    target.closest(
      'button, [role="button"], [data-magnetic="true"], input[type="submit"], input[type="button"]',
    )
  ) {
    return 'button';
  }
  if (target.closest('[data-cursor="card"]')) return 'card';
  if (target.closest('a, [data-cursor="link"]')) return 'link';
  return 'default';
}

export const SpatialCursor: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [enabled, setEnabled] = useState(false);

  const modeRef = useRef<CursorMode>('default');
  const isDataRoomRef = useRef(false);
  const roomPulseRef = useRef(0);

  useEffect(() => {
    const isData =
      location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin');
    isDataRoomRef.current = isData;
    roomPulseRef.current = 1;
  }, [location.pathname]);

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false);
      document.documentElement.classList.remove('has-spatial-cursor');
      document.documentElement.style.setProperty('--cursor-nx', '0');
      document.documentElement.style.setProperty('--cursor-ny', '0');
      return;
    }

    const evaluateSupport = () => {
      const fine =
        window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
      const wide = window.innerWidth >= 1024;
      setEnabled(fine && wide);
    };

    evaluateSupport();
    window.addEventListener('resize', evaluateSupport);

    const onTouchStart = () => {
      setEnabled(false);
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true, once: true });

    return () => {
      window.removeEventListener('resize', evaluateSupport);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) {
      document.documentElement.classList.remove('has-spatial-cursor');
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      document.documentElement.classList.remove('has-spatial-cursor');
      return;
    }

    document.documentElement.classList.add('has-spatial-cursor');

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      30,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      40,
    );
    camera.position.set(0, 0, 14);

    // Subtle studio reflection environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.6;
    roomEnv.dispose();
    pmrem.dispose();

    // Lighting
    const ambient = new THREE.AmbientLight('#f7ead9', 0.45);
    const keyLight = new THREE.DirectionalLight('#fff2df', 2.1);
    keyLight.position.set(3.5, 5.2, 6);
    const rimLight = new THREE.DirectionalLight('#d48c46', 1.1);
    rimLight.position.set(-4.5, -3.5, 4);
    const fillLight = new THREE.DirectionalLight('#b7c9db', 0.45);
    fillLight.position.set(-3, 2, 5);
    scene.add(ambient, keyLight, rimLight, fillLight);

    // Materials
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d48c46'),
      metalness: 0.48,
      roughness: 0.2,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    });

    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c88b4b'),
      metalness: 0.65,
      roughness: 0.26,
      transparent: true,
      opacity: 0.88,
    });

    const beanMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2916'),
      metalness: 0.14,
      roughness: 0.34,
      clearcoat: 0.55,
      clearcoatRoughness: 0.24,
    });

    const beanCreaseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#190d07'),
      roughness: 0.7,
    });

    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#e09f5a'),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });

    // Floating Contact Shadow Plane (gives height/depth above UI)
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), shadowMat);
    shadowMesh.position.set(0, 0, -0.26);
    scene.add(shadowMesh);

    // Core 3D Pointer Group
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // 1. Default / Button / Link / Chart Sphere
    const sphereMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), coreMat);
    coreGroup.add(sphereMesh);

    // 2. Sculpted Coffee Bean (Menu / Product Item)
    const beanGroup = new THREE.Group();
    const beanGeo = new THREE.SphereGeometry(0.115, 20, 20);
    const beanLeft = new THREE.Mesh(beanGeo, beanMat);
    beanLeft.scale.set(0.54, 1.18, 0.62);
    beanLeft.position.set(-0.028, 0, 0);
    const beanRight = new THREE.Mesh(beanGeo, beanMat);
    beanRight.scale.set(0.54, 1.18, 0.62);
    beanRight.position.set(0.028, 0, 0);
    const beanCrease = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.18, 0.12), beanCreaseMat);
    beanCrease.rotation.z = 0.12;
    beanGroup.rotation.z = -0.35;
    beanGroup.add(beanLeft, beanRight, beanCrease);
    beanGroup.visible = false;
    coreGroup.add(beanGroup);

    // 3. 3D Octahedron Prism (Spatial 3D Scenes)
    const octaMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), coreMat);
    octaMesh.visible = false;
    coreGroup.add(octaMesh);

    // Outer Gimbal Ring Group (lags behind with inertia)
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.011, 14, 48), ringMat);
    ringGroup.add(outerRing);

    const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.34, 48), haloMat);
    ringGroup.add(haloRing);

    // KPI Segmented Data-Ring Arcs
    const kpiArcs = new THREE.Group();
    const arcGeo = new THREE.TorusGeometry(0.31, 0.01, 10, 24, Math.PI * 0.42);
    const arc1 = new THREE.Mesh(arcGeo, ringMat);
    const arc2 = new THREE.Mesh(arcGeo, ringMat);
    arc2.rotation.z = Math.PI;
    kpiArcs.add(arc1, arc2);
    kpiArcs.visible = false;
    ringGroup.add(kpiArcs);

    // Chart Precision Reticle Ticks
    const chartTicks = new THREE.Group();
    const tickGeo = new THREE.BoxGeometry(0.055, 0.012, 0.012);
    for (let i = 0; i < 4; i++) {
      const tick = new THREE.Mesh(tickGeo, ringMat);
      const a = (i * Math.PI) / 2;
      tick.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0);
      tick.rotation.z = a;
      chartTicks.add(tick);
    }
    chartTicks.visible = false;
    ringGroup.add(chartTicks);

    // Motion Trail Spheres
    const trailGeo = new THREE.SphereGeometry(0.036, 12, 12);
    const trailMeshes: THREE.Mesh[] = [];
    const trailMats: THREE.MeshBasicMaterial[] = [];
    const trailPositions: THREE.Vector2[] = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#e09f5a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const m = new THREE.Mesh(trailGeo, mat);
      scene.add(m);
      trailMeshes.push(m);
      trailMats.push(mat);
      trailPositions.push(new THREE.Vector2(0, 0));
    }

    // Viewport Projection Helper
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    let visibleHeight = 2 * Math.tan(fovRad / 2) * camera.position.z;
    let visibleWidth = visibleHeight * camera.aspect;

    const screenToWorld = (sx: number, sy: number, out: THREE.Vector2) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      out.set(((sx / w) - 0.5) * visibleWidth, (0.5 - (sy / h)) * visibleHeight);
    };

    // Pointer, Inertia & Magnetic State
    let pointerClientX = -9999;
    let pointerClientY = -9999;
    let isPointerInside = false;
    const targetWorld = new THREE.Vector2(0, 0);
    const coreWorld = new THREE.Vector2(0, 0);
    const ringWorld = new THREE.Vector2(0, 0);
    const prevCoreWorld = new THREE.Vector2(0, 0);

    let smoothNx = 0;
    let smoothNy = 0;
    let speedIntensity = 0;
    let ringScaleCurrent = 1;
    let coreScaleX = 1;
    let coreScaleY = 1;
    let coreScaleZ = 1;
    let haloOpacityCurrent = 0;
    let isPressed = false;

    // Magnetic Button Tracking
    let magneticEl: HTMLElement | null = null;

    const clearMagnetic = () => {
      if (magneticEl) {
        magneticEl.style.translate = '';
        magneticEl.style.transition = 'translate 320ms cubic-bezier(0.16, 1, 0.3, 1)';
        const elRef = magneticEl;
        window.setTimeout(() => {
          if (magneticEl !== elRef) {
            elRef.style.transition = '';
          }
        }, 340);
        magneticEl = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerClientX = e.clientX;
      pointerClientY = e.clientY;

      if (!isPointerInside) {
        isPointerInside = true;
        screenToWorld(pointerClientX, pointerClientY, targetWorld);
        coreWorld.copy(targetWorld);
        ringWorld.copy(targetWorld);
        prevCoreWorld.copy(targetWorld);
        trailPositions.forEach((p) => p.copy(targetWorld));
      } else {
        screenToWorld(pointerClientX, pointerClientY, targetWorld);
      }

      const el = e.target as HTMLElement | null;
      const nextMode = detectCursorMode(el);
      modeRef.current = nextMode;

      // Magnetic button attraction (5-9px subtle pull)
      const magCandidate = el?.closest<HTMLElement>(
        '[data-magnetic="true"], button:not([disabled])',
      );
      if (
        magCandidate &&
        !magCandidate.hasAttribute('data-no-magnetic') &&
        magCandidate.getBoundingClientRect().width < 340 &&
        magCandidate.getBoundingClientRect().height < 110
      ) {
        if (magneticEl && magneticEl !== magCandidate) {
          clearMagnetic();
        }
        magneticEl = magCandidate;
        const rect = magCandidate.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = THREE.MathUtils.clamp((e.clientX - cx) * 0.18, -8.5, 8.5);
        const dy = THREE.MathUtils.clamp((e.clientY - cy) * 0.18, -7.5, 7.5);
        magCandidate.style.transition = 'translate 110ms ease-out';
        magCandidate.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      } else if (magneticEl) {
        clearMagnetic();
      }
    };

    const onPointerDown = () => {
      isPressed = true;
    };
    const onPointerUp = () => {
      isPressed = false;
    };
    const onPointerLeave = () => {
      isPointerInside = false;
      clearMagnetic();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      visibleHeight = 2 * Math.tan(fovRad / 2) * camera.position.z;
      visibleWidth = visibleHeight * camera.aspect;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    // Colors
    const colCafe = new THREE.Color('#c8823c');
    const colData = new THREE.Color('#e2a154');
    const colEspresso = new THREE.Color('#5a351e');
    const colTargetCore = new THREE.Color();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!isPointerInside) {
        renderer.clear();
        return;
      }

      // 1. Core follows tightly; outer ring lags with inertia
      coreWorld.x = THREE.MathUtils.damp(coreWorld.x, targetWorld.x, 30, dt);
      coreWorld.y = THREE.MathUtils.damp(coreWorld.y, targetWorld.y, 30, dt);

      ringWorld.x = THREE.MathUtils.damp(ringWorld.x, targetWorld.x, 12.5, dt);
      ringWorld.y = THREE.MathUtils.damp(ringWorld.y, targetWorld.y, 12.5, dt);

      // Compute velocity in world space for physical 3D rotation & trail
      const vx = (coreWorld.x - prevCoreWorld.x) / Math.max(dt, 0.004);
      const vy = (coreWorld.y - prevCoreWorld.y) / Math.max(dt, 0.004);
      prevCoreWorld.copy(coreWorld);

      const speed = Math.hypot(vx, vy);
      speedIntensity = THREE.MathUtils.damp(
        speedIntensity,
        THREE.MathUtils.clamp(speed / 18, 0, 1),
        14,
        dt,
      );

      // Update CSS cursor-parallax normalized offsets smoothly
      const targetNx = THREE.MathUtils.clamp(
        (pointerClientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        -1,
        1,
      );
      const targetNy = THREE.MathUtils.clamp(
        (pointerClientY / Math.max(1, window.innerHeight) - 0.5) * 2,
        -1,
        1,
      );
      smoothNx = THREE.MathUtils.damp(smoothNx, targetNx, 8, dt);
      smoothNy = THREE.MathUtils.damp(smoothNy, targetNy, 8, dt);
      document.documentElement.style.setProperty('--cursor-nx', smoothNx.toFixed(4));
      document.documentElement.style.setProperty('--cursor-ny', smoothNy.toFixed(4));

      // Decay room transition morph pulse (< 450ms)
      roomPulseRef.current = THREE.MathUtils.damp(roomPulseRef.current, 0, 9, dt);
      const pulse = roomPulseRef.current;

      // Determine target scales & visible sub-meshes per element mode
      const mode = modeRef.current;
      let targetRingScale = 1;
      let targetCoreSX = 1;
      let targetCoreSY = 1;
      let targetCoreSZ = 1;
      let targetHaloOpacity = 0;

      sphereMesh.visible = mode !== 'product' && mode !== 'spatial';
      beanGroup.visible = mode === 'product';
      octaMesh.visible = mode === 'spatial';
      kpiArcs.visible = mode === 'kpi';
      chartTicks.visible = mode === 'chart';

      switch (mode) {
        case 'button':
          targetCoreSX = 1.25;
          targetCoreSY = 1.25;
          targetCoreSZ = 1.25;
          targetRingScale = 0.72; // contracts toward button
          break;
        case 'link':
          targetCoreSX = 0.68;
          targetCoreSY = 1.45;
          targetCoreSZ = 0.68;
          targetRingScale = 0.92;
          break;
        case 'card':
          targetCoreSX = 1.15;
          targetCoreSY = 1.15;
          targetCoreSZ = 1.15;
          targetRingScale = 1.28;
          targetHaloOpacity = 0.22;
          break;
        case 'product':
          targetCoreSX = 1.12;
          targetCoreSY = 1.12;
          targetCoreSZ = 1.12;
          targetRingScale = 1.38;
          targetHaloOpacity = 0.16;
          break;
        case 'kpi':
          targetCoreSX = 1.1;
          targetCoreSY = 1.1;
          targetCoreSZ = 1.1;
          targetRingScale = 1.18;
          targetHaloOpacity = 0.14;
          break;
        case 'chart':
          targetCoreSX = 0.85;
          targetCoreSY = 0.85;
          targetCoreSZ = 0.85;
          targetRingScale = 1.08;
          break;
        case 'spatial':
          targetCoreSX = 1.1;
          targetCoreSY = 1.1;
          targetCoreSZ = 1.1;
          targetRingScale = 1.35;
          break;
        default:
          break;
      }

      if (isPressed) {
        targetCoreSX *= 0.82;
        targetCoreSY *= 0.82;
        targetCoreSZ *= 0.82;
        targetRingScale *= 0.86;
      }

      // Add brief room morph expansion
      targetRingScale += pulse * 0.45;

      ringScaleCurrent = THREE.MathUtils.damp(ringScaleCurrent, targetRingScale, 16, dt);
      coreScaleX = THREE.MathUtils.damp(coreScaleX, targetCoreSX, 18, dt);
      coreScaleY = THREE.MathUtils.damp(coreScaleY, targetCoreSY, 18, dt);
      coreScaleZ = THREE.MathUtils.damp(coreScaleZ, targetCoreSZ, 18, dt);
      haloOpacityCurrent = THREE.MathUtils.damp(haloOpacityCurrent, targetHaloOpacity, 14, dt);

      // Material color shift between Cafe rooms and Analytics rooms
      colTargetCore.copy(isDataRoomRef.current ? colData : colCafe);
      if (mode === 'card') colTargetCore.lerp(colEspresso, 0.35);
      coreMat.color.lerp(colTargetCore, 0.14);

      // Position & velocity-driven 3D rotation for physical mass
      const elevationZ = 0.18 + (mode === 'card' || mode === 'product' ? 0.08 : 0) - (isPressed ? 0.1 : 0);
      coreGroup.position.set(coreWorld.x, coreWorld.y, elevationZ);
      coreGroup.scale.set(coreScaleX, coreScaleY, coreScaleZ);

      // Moving right -> +rotY; Moving left -> -rotY; Moving up (+wy) -> tilts upward (-rotX)
      const tiltTargetY = THREE.MathUtils.clamp(vx * 0.055, -0.68, 0.68);
      const tiltTargetX = THREE.MathUtils.clamp(-vy * 0.055, -0.68, 0.68);
      coreGroup.rotation.y = THREE.MathUtils.damp(coreGroup.rotation.y, tiltTargetY, 16, dt);
      coreGroup.rotation.x = THREE.MathUtils.damp(coreGroup.rotation.x, tiltTargetX, 16, dt);

      if (mode === 'product') {
        beanGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.25;
      } else if (mode === 'spatial') {
        octaMesh.rotation.y = elapsed * 1.25;
        octaMesh.rotation.x = elapsed * 0.7;
      }

      // Outer ring inertia + directional tilt + room spin
      ringGroup.position.set(ringWorld.x, ringWorld.y, 0.04);
      ringGroup.scale.setScalar(ringScaleCurrent);
      ringGroup.rotation.y = THREE.MathUtils.damp(ringGroup.rotation.y, tiltTargetY * 0.85, 11, dt);
      ringGroup.rotation.x = THREE.MathUtils.damp(ringGroup.rotation.x, tiltTargetX * 0.85, 11, dt);
      ringGroup.rotation.z =
        mode === 'kpi'
          ? elapsed * 0.65
          : mode === 'link'
            ? 0.45
            : pulse * Math.PI * 0.65;
      haloMat.opacity = haloOpacityCurrent;

      // Floating shadow disc below core
      shadowMesh.position.set(coreWorld.x + 0.06, coreWorld.y - 0.09, -0.26);
      shadowMesh.scale.setScalar(0.85 + elevationZ * 1.1);
      shadowMat.opacity = isPressed ? 0.46 : 0.3;

      // Subtle fading motion trail chained behind core
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const leader = i === 0 ? coreWorld : trailPositions[i - 1];
        const followRate = 24 - i * 1.6;
        trailPositions[i].x = THREE.MathUtils.damp(trailPositions[i].x, leader.x, followRate, dt);
        trailPositions[i].y = THREE.MathUtils.damp(trailPositions[i].y, leader.y, followRate, dt);

        const m = trailMeshes[i];
        const fade = (1 - i / TRAIL_COUNT) * speedIntensity;
        m.position.set(trailPositions[i].x, trailPositions[i].y, 0.08 - i * 0.015);
        m.scale.setScalar(Math.max(0.01, (1 - i * 0.11) * (0.45 + speedIntensity * 0.65)));
        trailMats[i].opacity = fade * 0.34;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      clearMagnetic();
      document.documentElement.classList.remove('has-spatial-cursor');
      document.documentElement.style.setProperty('--cursor-nx', '0');
      document.documentElement.style.setProperty('--cursor-ny', '0');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full z-[90]"
    />
  );
};
