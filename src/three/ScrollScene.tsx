import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './proceduralTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ScrollSceneProps {
  /** 0 = 984 Orders cloud, 1 = 1,869 Items clusters, 2 = Revenue bars, 3 = 19:00 Evening peak, 4 = Cold Coffee leader */
  activeStage: number;
  className?: string;
}

const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

export const ScrollScene: React.FC<ScrollSceneProps> = ({ activeStage, className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef(activeStage);
  stageRef.current = activeStage;
  const reducedMotion = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#14100E');
    scene.fog = new THREE.FogExp2('#14100E', 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 3.2, 8.6);
    camera.lookAt(0, 0.6, 0);

    const hemi = new THREE.HemisphereLight('#d6e0f0', '#2b1e16', 0.75);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffcf96', 1.8);
    key.position.set(4, 7, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#d48c46', 1.0);
    rim.position.set(-5, 4, -4);
    scene.add(rim);

    // Subtle ground grid
    const grid = new THREE.GridHelper(12, 24, '#3e3026', '#241c17');
    grid.position.y = -1.2;
    scene.add(grid);

    // Instanced particle-bars representing orders -> items -> revenue -> peak -> leader
    const count = isMobile ? 180 : 360;
    const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.28,
      metalness: 0.4,
    });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.frustumCulled = false;
    scene.add(inst);

    // Precompute deterministic layout targets for all 5 stages (zero GC in loop)
    const stagePos = Array.from({ length: 5 }, () => new Float32Array(count * 3));
    const stageScaleY = Array.from({ length: 5 }, () => new Float32Array(count));
    const currentPos = new Float32Array(count * 3);
    const currentScaleY = new Float32Array(count);

    const categoryX = [-3.0, -1.5, 0, 1.5, 3.0];
    const barHeights = [2.6, 2.1, 1.5, 1.45, 1.35, 1.28]; // Cold Coffee tallest

    for (let i = 0; i < count; i++) {
      const seed1 = ((i * 73) % 100) / 100;
      const seed2 = ((i * 137) % 100) / 100;
      const seed3 = ((i * 211) % 100) / 100;

      // Stage 0: 984 Orders — dispersed atmospheric stream
      stagePos[0][i * 3] = (seed1 - 0.5) * 8.4;
      stagePos[0][i * 3 + 1] = (seed2 - 0.3) * 3.8;
      stagePos[0][i * 3 + 2] = (seed3 - 0.5) * 5.2;
      stageScaleY[0][i] = 1;

      // Stage 1: 1,869 Items Sold — 5 organized product category clusters
      const catIdx = i % 5;
      const angle = (i / count) * Math.PI * 14;
      const radius = 0.25 + (i % 9) * 0.055;
      stagePos[1][i * 3] = categoryX[catIdx] + Math.cos(angle) * radius;
      stagePos[1][i * 3 + 1] = -0.3 + ((i % 7) - 3) * 0.22;
      stagePos[1][i * 3 + 2] = Math.sin(angle) * radius;
      stageScaleY[1][i] = 1.4;

      // Stage 2: ₹2,14,240 Revenue — 6 vertical revenue bar towers
      const prodIdx = i % 6;
      const px = -2.75 + prodIdx * 1.1;
      const layer = Math.floor(i / 6);
      const maxLayers = Math.ceil(count / 6);
      const frac = layer / maxLayers;
      stagePos[2][i * 3] = px + ((i % 3) - 1) * 0.13;
      stagePos[2][i * 3 + 1] = -1.05 + frac * barHeights[prodIdx];
      stagePos[2][i * 3 + 2] = ((Math.floor(i / 18) % 3) - 1) * 0.13;
      stageScaleY[2][i] = 1.8;

      // Stage 3: 19:00 Peak Hour — Hourly wave peaking at index 10 (19:00)
      const hourBucket = i % 13;
      const hx = -3.6 + hourBucket * 0.6;
      const hourNorm =
        hourBucket === 10 ? 1.0 : hourBucket >= 8 && hourBucket <= 11 ? 0.78 : 0.32 + (hourBucket % 4) * 0.1;
      stagePos[3][i * 3] = hx;
      stagePos[3][i * 3 + 1] = -1.05 + ((i % 10) / 10) * (hourNorm * 2.7);
      stagePos[3][i * 3 + 2] = (((i * 19) % 5) - 2) * 0.12;
      stageScaleY[3][i] = 1.6;

      // Stage 4: Cold Coffee Leader — Product 0 spotlighted front-center, others dimmed
      const isLeader = prodIdx === 0;
      stagePos[4][i * 3] = isLeader ? ((i % 5) - 2) * 0.14 : px;
      stagePos[4][i * 3 + 1] = isLeader
        ? -1.05 + frac * 3.1
        : -1.05 + frac * (barHeights[prodIdx] * 0.55);
      stagePos[4][i * 3 + 2] = isLeader ? 1.1 + (((i * 7) % 3) - 1) * 0.14 : -1.0;
      stageScaleY[4][i] = isLeader ? 2.2 : 1.1;

      currentPos[i * 3] = stagePos[0][i * 3];
      currentPos[i * 3 + 1] = stagePos[0][i * 3 + 1];
      currentPos[i * 3 + 2] = stagePos[0][i * 3 + 2];
      currentScaleY[i] = 1;
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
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

      const s = Math.max(0, Math.min(4, stageRef.current));
      const targetArr = stagePos[s];
      const targetScaleArr = stageScaleY[s];

      // Subtle camera warmth & angle shift by story stage
      const camTargetX = s === 4 ? 1.2 : s === 3 ? -1.4 : 0;
      const camTargetY = s === 2 ? 2.6 : 3.1;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 3.5, delta);
      camera.lookAt(0, 0.3, 0);

      key.color.set(s === 3 ? '#ff9d42' : '#ffcf96');
      key.intensity = s === 3 ? 2.4 : 1.8;

      const dampLambda = reducedMotion ? 100 : 5.2;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        currentPos[ix] = THREE.MathUtils.damp(currentPos[ix], targetArr[ix], dampLambda, delta);
        currentPos[ix + 1] = THREE.MathUtils.damp(
          currentPos[ix + 1],
          targetArr[ix + 1],
          dampLambda,
          delta,
        );
        currentPos[ix + 2] = THREE.MathUtils.damp(
          currentPos[ix + 2],
          targetArr[ix + 2],
          dampLambda,
          delta,
        );
        currentScaleY[i] = THREE.MathUtils.damp(
          currentScaleY[i],
          targetScaleArr[i],
          dampLambda,
          delta,
        );

        const floatY =
          reducedMotion || s >= 2 ? 0 : Math.sin(elapsed * 1.4 + i * 0.2) * 0.04;

        _dummy.position.set(currentPos[ix], currentPos[ix + 1] + floatY, currentPos[ix + 2]);
        _dummy.scale.set(1, currentScaleY[i], 1);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);

        // Color coding per stage
        if (s === 4) {
          _tmpColor.set(i % 6 === 0 ? '#e09f5a' : '#433830');
        } else if (s === 3) {
          _tmpColor.set(i % 13 === 10 ? '#e09f5a' : '#5e4b3e');
        } else if (s === 1) {
          const palette = ['#d48c46', '#15803d', '#b45309', '#eab308', '#8c4a2f'];
          _tmpColor.set(palette[i % 5]);
        } else {
          _tmpColor.set(i % 4 === 0 ? '#e09f5a' : '#a87042');
        }
        inst.setColorAt(i, _tmpColor);
      }

      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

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
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      geo.dispose();
      mat.dispose();
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (webglFailed) {
    return (
      <div
        className={`w-full h-full bg-[#14100E] rounded-xl flex items-center justify-center p-8 text-[#C8BCAE] ${className}`}
      >
        <p className="text-sm">Bidholi Cafe Data Progression Stage</p>
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
};
