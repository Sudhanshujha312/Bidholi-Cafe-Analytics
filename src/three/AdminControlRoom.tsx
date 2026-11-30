import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './proceduralTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AdminControlRoomProps {
  pending: number;
  preparing: number;
  ready: number;
  completed: number;
}

export const AdminControlRoom: React.FC<AdminControlRoomProps> = ({
  pending,
  preparing,
  ready,
  completed,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const countsRef = useRef({ pending, preparing, ready, completed });
  countsRef.current = { pending, preparing, ready, completed };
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

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 200;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120E0C');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    camera.position.set(0, 2.3, 5.6);
    camera.lookAt(0, 0.45, 0);

    const hemi = new THREE.HemisphereLight('#c4d4eb', '#261c15', 0.75);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffe4c4', 1.7);
    key.position.set(4, 6, 4);
    scene.add(key);

    const grid = new THREE.GridHelper(10, 20, '#3e3229', '#221b17');
    scene.add(grid);

    // 4 Architectural Pipeline Pillars: Pending -> Preparing -> Ready -> Completed
    const unitGeo = new THREE.CylinderGeometry(0.28, 0.32, 1, 20);
    unitGeo.translate(0, 0.5, 0);
    const ringGeo = new THREE.TorusGeometry(0.4, 0.025, 10, 24);
    ringGeo.rotateX(Math.PI / 2);

    const specs = [
      { x: -2.25, color: '#d97706' },
      { x: -0.75, color: '#2563eb' },
      { x: 0.75, color: '#0d9488' },
      { x: 2.25, color: '#16a34a' },
    ];

    const nodes = specs.map((s) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: s.color,
        roughness: 0.25,
        metalness: 0.3,
        clearcoat: 0.4,
      });
      const mesh = new THREE.Mesh(unitGeo, mat);
      mesh.position.set(s.x, 0.02, 0);
      scene.add(mesh);

      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.set(s.x, 0.04, 0);
      scene.add(ring);

      return { mesh, mat, currentH: 0.25 };
    });

    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 640;
      const ch = container.clientHeight || 200;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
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
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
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

      const c = countsRef.current;
      const vals = [c.pending, c.preparing, c.ready, c.completed];
      const maxVal = Math.max(1, ...vals);

      nodes.forEach((node, idx) => {
        const targetH = Math.max(0.22, (vals[idx] / maxVal) * 1.65);
        node.currentH = reducedMotion
          ? targetH
          : THREE.MathUtils.damp(node.currentH, targetH, 5.5, delta);
        node.mesh.scale.y = node.currentH;
      });

      if (!reducedMotion) {
        camera.position.x = Math.sin(elapsed * 0.28) * 0.45;
        camera.lookAt(0, 0.55, 0);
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
      unitGeo.dispose();
      ringGeo.dispose();
      nodes.forEach((n) => n.mat.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return <div ref={mountRef} className="w-full h-full" aria-hidden="true" />;
};
