import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './proceduralTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MenuCounterSceneProps {
  activeCategory: string;
}

const CATEGORY_TINTS: Record<string, string> = {
  All: '#d48c46',
  Coffee: '#d48c46',
  Tea: '#15803d',
  Food: '#b45309',
  Snacks: '#eab308',
  Dessert: '#a0522d',
};

export const MenuCounterScene: React.FC<MenuCounterSceneProps> = ({ activeCategory }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef(activeCategory);
  categoryRef.current = activeCategory;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 220;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#16110E');
    scene.fog = new THREE.FogExp2('#16110E', 0.08);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    camera.position.set(0, 1.4, 5.2);
    camera.lookAt(0, 0.4, 0);

    const hemi = new THREE.HemisphereLight('#d4e0f0', '#2b1e16', 0.6);
    scene.add(hemi);

    const spot = new THREE.PointLight('#d48c46', 4.5, 14, 1.5);
    spot.position.set(0, 2.6, 1.5);
    scene.add(spot);

    // Sculpted ceramic cup & counter silhouette
    const counterGeo = new THREE.BoxGeometry(10, 0.14, 2.2);
    const counterMat = new THREE.MeshStandardMaterial({ color: '#271e18', roughness: 0.55 });
    const counter = new THREE.Mesh(counterGeo, counterMat);
    counter.position.set(0, -0.35, 0);
    scene.add(counter);

    const cupPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.18, 0),
      new THREE.Vector2(0.28, 0.42),
      new THREE.Vector2(0.25, 0.42),
      new THREE.Vector2(0.15, 0.04),
      new THREE.Vector2(0, 0.04),
    ];
    const cupGeo = new THREE.LatheGeometry(cupPts, 24);
    const cupMat = new THREE.MeshStandardMaterial({ color: '#f2ece1', roughness: 0.3 });
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(2.4, -0.28, 0.2);
    scene.add(cup);

    // Subtle rising aroma motes
    const pCount = 60;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = -0.2 + Math.random() * 2.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#e09f5a',
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 220;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let lastTime = performance.now();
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
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const targetColor = new THREE.Color('#d48c46');

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const tintHex = CATEGORY_TINTS[categoryRef.current] ?? '#d48c46';
      targetColor.set(tintHex);
      spot.color.lerp(targetColor, Math.min(1, delta * 4));
      pMat.color.lerp(targetColor, Math.min(1, delta * 4));

      if (!reducedMotion) {
        cup.rotation.y += delta * 0.25;
        const attr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < pCount; i++) {
          arr[i * 3 + 1] += delta * 0.22;
          if (arr[i * 3 + 1] > 2.4) arr[i * 3 + 1] = -0.2;
        }
        attr.needsUpdate = true;
      }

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
      counterGeo.dispose();
      counterMat.dispose();
      cupGeo.dispose();
      cupMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return <div ref={mountRef} className="w-full h-full" aria-hidden="true" />;
};
