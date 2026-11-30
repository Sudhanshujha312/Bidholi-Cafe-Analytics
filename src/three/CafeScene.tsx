import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createMenuBoardTexture,
  createSlateTexture,
  createWoodTexture,
  detectSoftwareWebGL,
} from './proceduralTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface CafeSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  className?: string;
}

// Module-level reusable math helpers (zero GC inside animation loop)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 1.35, -0.5);

export const CafeScene: React.FC<CafeSceneProps> = ({ scrollProgressRef, className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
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
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120e0c');
    scene.fog = new THREE.FogExp2('#120e0c', 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0.2, 2.35, 6.4);
    camera.lookAt(_currentLookAt);

    // Three-point warm/cool café lighting rig (<= 2 shadow casters)
    const hemiLight = new THREE.HemisphereLight('#c4d3e8', '#2a1a10', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffd8a8', 1.9);
    keyLight.position.set(4.5, 6.5, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d48c46', 0.85);
    rimLight.position.set(-4, 4.5, -4);
    scene.add(rimLight);

    // Warm overhead pendant bulb point lights (no shadow casting for speed)
    const pendantLight1 = new THREE.PointLight('#ffaa55', 2.4, 9, 1.8);
    pendantLight1.position.set(-1.3, 3.1, -0.4);
    scene.add(pendantLight1);

    const pendantLight2 = new THREE.PointLight('#ffaa55', 2.4, 9, 1.8);
    pendantLight2.position.set(1.3, 3.1, -0.4);
    scene.add(pendantLight2);

    // Procedural Textures & Shared Materials
    const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const woodTex = createWoodTexture(maxAniso);
    const slateTex = createSlateTexture(maxAniso);
    const menuTex = createMenuBoardTexture(maxAniso);
    const contactShadowTex = createContactShadowTexture();

    const disposables: { dispose: () => void }[] = [woodTex, slateTex, menuTex, contactShadowTex];

    const floorMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      roughness: 0.78,
      metalness: 0.08,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.48,
      metalness: 0.04,
    });
    const darkWalnutMat = new THREE.MeshStandardMaterial({
      color: '#251710',
      roughness: 0.62,
      metalness: 0.05,
    });
    const counterTopMat = new THREE.MeshStandardMaterial({
      color: '#e6dfd5',
      roughness: 0.25,
      metalness: 0.05,
    });
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: '#d9d9d9',
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.3,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#c98a3b',
      metalness: 0.9,
      roughness: 0.22,
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: '#201c1a',
      roughness: 0.32,
      metalness: 0.05,
    });
    const creamCeramicMat = new THREE.MeshStandardMaterial({
      color: '#f2ece1',
      roughness: 0.28,
      metalness: 0.04,
    });
    const coffeeCremaMat = new THREE.MeshStandardMaterial({
      color: '#a8642c',
      roughness: 0.42,
      metalness: 0.02,
    });
    const matteCharcoalMat = new THREE.MeshStandardMaterial({
      color: '#1b1816',
      roughness: 0.75,
      metalness: 0.2,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#ffdfb3',
      emissive: '#ff9d3b',
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    disposables.push(
      floorMat,
      walnutMat,
      darkWalnutMat,
      counterTopMat,
      chromeMat,
      brassMat,
      ceramicMat,
      creamCeramicMat,
      coffeeCremaMat,
      matteCharcoalMat,
      bulbMat,
    );

    // 1. Floor & Subtle Back Wall
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo);

    const wallGeo = new THREE.PlaneGeometry(18, 8);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#171210', roughness: 0.9, metalness: 0 });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, 4, -3.2);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);
    disposables.push(wallGeo, wallMat);

    // 2. Composite Counter Group (Primary hero subject)
    const counterGroup = new THREE.Group();
    const baseGeo = new THREE.BoxGeometry(4.8, 1.05, 1.15);
    const baseMesh = new THREE.Mesh(baseGeo, darkWalnutMat);
    baseMesh.position.y = 0.525;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    counterGroup.add(baseMesh);

    const topGeo = new THREE.BoxGeometry(5.0, 0.09, 1.3);
    const topMesh = new THREE.Mesh(topGeo, counterTopMat);
    topMesh.position.y = 1.095;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    counterGroup.add(topMesh);

    // Fluted front slats on counter
    const slatGeo = new THREE.BoxGeometry(0.08, 0.92, 0.04);
    for (let i = -18; i <= 18; i++) {
      const slat = new THREE.Mesh(slatGeo, walnutMat);
      slat.position.set(i * 0.125, 0.52, 0.585);
      counterGroup.add(slat);
    }

    // Brass footrail
    const railGeo = new THREE.CylinderGeometry(0.025, 0.025, 4.6, 12);
    railGeo.rotateZ(Math.PI / 2);
    const railMesh = new THREE.Mesh(railGeo, brassMat);
    railMesh.position.set(0, 0.16, 0.72);
    counterGroup.add(railMesh);

    counterGroup.position.set(0, 0, -1.1);
    scene.add(counterGroup);
    disposables.push(baseGeo, topGeo, slatGeo, railGeo);

    // 3. Composite Commercial Espresso Machine (6 parts)
    const machineGroup = new THREE.Group();
    const mBodyGeo = new THREE.BoxGeometry(1.15, 0.52, 0.62);
    const mBody = new THREE.Mesh(mBodyGeo, chromeMat);
    mBody.position.y = 0.34;
    mBody.castShadow = true;
    machineGroup.add(mBody);

    const mSideGeo = new THREE.BoxGeometry(1.2, 0.44, 0.54);
    const mSide = new THREE.Mesh(mSideGeo, matteCharcoalMat);
    mSide.position.y = 0.31;
    machineGroup.add(mSide);

    const mTrayGeo = new THREE.BoxGeometry(1.1, 0.06, 0.24);
    const mTray = new THREE.Mesh(mTrayGeo, chromeMat);
    mTray.position.set(0, 0.03, 0.36);
    machineGroup.add(mTray);

    const groupHeadGeo = new THREE.CylinderGeometry(0.085, 0.07, 0.12, 16);
    const handleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10);
    handleGeo.rotateX(Math.PI / 2);
    [-0.28, 0.28].forEach((gx) => {
      const gh = new THREE.Mesh(groupHeadGeo, chromeMat);
      gh.position.set(gx, 0.28, 0.36);
      machineGroup.add(gh);
      const handle = new THREE.Mesh(handleGeo, walnutMat);
      handle.position.set(gx, 0.24, 0.5);
      machineGroup.add(handle);
    });

    // Cup warmer rail on top
    const warmerGeo = new THREE.BoxGeometry(1.06, 0.03, 0.5);
    const warmer = new THREE.Mesh(warmerGeo, brassMat);
    warmer.position.set(0, 0.615, 0);
    machineGroup.add(warmer);

    machineGroup.position.set(-0.95, 1.14, -1.22);
    scene.add(machineGroup);
    disposables.push(mBodyGeo, mSideGeo, mTrayGeo, groupHeadGeo, handleGeo, warmerGeo);

    // 4. Composite Signature Coffee Cup & Saucer on Counter (LatheGeometry + Torus + Crema)
    function createCoffeeCupGroup(cupMat: THREE.Material): THREE.Group {
      const grp = new THREE.Group();
      const saucerPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.11, 0),
        new THREE.Vector2(0.16, 0.022),
        new THREE.Vector2(0.145, 0.028),
        new THREE.Vector2(0.08, 0.01),
        new THREE.Vector2(0, 0.01),
      ];
      const saucerGeo = new THREE.LatheGeometry(saucerPts, 24);
      const saucer = new THREE.Mesh(saucerGeo, cupMat);
      saucer.castShadow = true;
      grp.add(saucer);

      const cupPts = [
        new THREE.Vector2(0, 0.012),
        new THREE.Vector2(0.055, 0.012),
        new THREE.Vector2(0.092, 0.14),
        new THREE.Vector2(0.082, 0.14),
        new THREE.Vector2(0.048, 0.025),
        new THREE.Vector2(0, 0.025),
      ];
      const cupGeo = new THREE.LatheGeometry(cupPts, 24);
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.castShadow = true;
      grp.add(cup);

      const handleTorus = new THREE.TorusGeometry(0.036, 0.01, 10, 18, Math.PI);
      handleTorus.rotateZ(-Math.PI / 2);
      const handleMesh = new THREE.Mesh(handleTorus, cupMat);
      handleMesh.position.set(0.082, 0.085, 0);
      grp.add(handleMesh);

      const cremaGeo = new THREE.CircleGeometry(0.08, 20);
      cremaGeo.rotateX(-Math.PI / 2);
      const crema = new THREE.Mesh(cremaGeo, coffeeCremaMat);
      crema.position.y = 0.125;
      grp.add(crema);

      disposables.push(saucerGeo, cupGeo, handleTorus, cremaGeo);
      return grp;
    }

    const heroCup = createCoffeeCupGroup(creamCeramicMat);
    heroCup.scale.setScalar(1.35);
    heroCup.position.set(0.65, 1.14, -0.82);
    scene.add(heroCup);

    // 5. Bistro Tables & Chairs (2 seating sets in foreground/midground)
    function createBistroSet(x: number, z: number): THREE.Group {
      const set = new THREE.Group();
      // Contact shadow plane
      const shadowPlaneGeo = new THREE.PlaneGeometry(1.7, 1.7);
      const shadowPlaneMat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
      });
      const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.015;
      set.add(shadowPlane);

      // Table pedestal & top
      const tBaseGeo = new THREE.CylinderGeometry(0.26, 0.3, 0.04, 20);
      const tBase = new THREE.Mesh(tBaseGeo, matteCharcoalMat);
      tBase.position.y = 0.02;
      set.add(tBase);

      const tStemGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.72, 14);
      const tStem = new THREE.Mesh(tStemGeo, matteCharcoalMat);
      tStem.position.y = 0.38;
      tStem.castShadow = true;
      set.add(tStem);

      const tTopGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.045, 28);
      const tTop = new THREE.Mesh(tTopGeo, walnutMat);
      tTop.position.y = 0.75;
      tTop.castShadow = true;
      tTop.receiveShadow = true;
      set.add(tTop);

      // Cup on table
      const tableCup = createCoffeeCupGroup(ceramicMat);
      tableCup.position.set(0.14, 0.775, 0.08);
      set.add(tableCup);

      // Two chairs flanking the table
      const seatGeo = new THREE.CylinderGeometry(0.22, 0.21, 0.035, 18);
      const legGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.44, 8);
      const backGeo = new THREE.BoxGeometry(0.34, 0.34, 0.03);

      [-0.78, 0.78].forEach((cx) => {
        const chair = new THREE.Group();
        const seat = new THREE.Mesh(seatGeo, walnutMat);
        seat.position.y = 0.45;
        seat.castShadow = true;
        chair.add(seat);

        [
          [-0.12, -0.12],
          [0.12, -0.12],
          [-0.12, 0.12],
          [0.12, 0.12],
        ].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(legGeo, matteCharcoalMat);
          leg.position.set(lx, 0.22, lz);
          chair.add(leg);
        });

        const back = new THREE.Mesh(backGeo, darkWalnutMat);
        back.position.set(cx > 0 ? 0.16 : -0.16, 0.68, 0);
        back.rotation.y = Math.PI / 2;
        back.castShadow = true;
        chair.add(back);

        chair.position.set(cx, 0, 0);
        set.add(chair);
      });

      disposables.push(shadowPlaneGeo, shadowPlaneMat, tBaseGeo, tStemGeo, tTopGeo, seatGeo, legGeo, backGeo);
      set.position.set(x, 0, z);
      return set;
    }

    scene.add(createBistroSet(-2.1, 1.55));
    scene.add(createBistroSet(2.15, 1.35));

    // 6. Hanging Brass Pendant Lamps (3 fixtures)
    const cordGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.5, 8);
    const shadeGeo = new THREE.ConeGeometry(0.26, 0.24, 24, 1, true);
    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#1f1a17',
      roughness: 0.4,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });
    const bulbGeo = new THREE.SphereGeometry(0.055, 12, 12);

    [-1.4, 0, 1.4].forEach((px) => {
      const lamp = new THREE.Group();
      const cord = new THREE.Mesh(cordGeo, matteCharcoalMat);
      cord.position.y = 4.05;
      lamp.add(cord);

      const shade = new THREE.Mesh(shadeGeo, shadeMat);
      shade.position.y = 3.22;
      lamp.add(shade);

      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.y = 3.16;
      lamp.add(bulb);

      lamp.position.set(px, 0, -0.75);
      scene.add(lamp);
    });
    disposables.push(cordGeo, shadeGeo, shadeMat, bulbGeo);

    // 7. Wall Menu Board
    const boardFrameGeo = new THREE.BoxGeometry(3.4, 1.7, 0.08);
    const boardFaceGeo = new THREE.PlaneGeometry(3.25, 1.55);
    const boardFaceMat = new THREE.MeshStandardMaterial({
      map: menuTex,
      roughness: 0.65,
      metalness: 0.05,
    });
    const boardFrame = new THREE.Mesh(boardFrameGeo, walnutMat);
    boardFrame.position.set(0.35, 2.75, -3.12);
    scene.add(boardFrame);

    const boardFace = new THREE.Mesh(boardFaceGeo, boardFaceMat);
    boardFace.position.set(0.35, 2.75, -3.07);
    scene.add(boardFace);
    disposables.push(boardFrameGeo, boardFaceGeo, boardFaceMat);

    // 8. Scroll-Reactive Order Data Particles (warm amber nodes rising from counter)
    const particleCount = isMobile ? 70 : 140;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const pOffsets = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 8;
      pPositions[i * 3 + 1] = 0.4 + Math.random() * 4.2;
      pPositions[i * 3 + 2] = -2.5 + Math.random() * 6.5;
      pSpeeds[i] = 0.12 + Math.random() * 0.25;
      pOffsets[i] = Math.random() * Math.PI * 2;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#e09f5a',
      size: 0.055,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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

      const sp = Math.max(0, Math.min(1, scrollProgressRef.current));
      const motionMult = reducedMotion ? 0 : 1;

      // Smooth camera path from cozy cafe view to elevated analytical overview as user scrolls
      const px = pointerRef.current.x * 0.45 * motionMult;
      const py = pointerRef.current.y * 0.22 * motionMult;

      _targetCamPos.set(
        THREE.MathUtils.lerp(0.25, -1.6, sp) + px,
        THREE.MathUtils.lerp(2.25, 3.85, sp) + py,
        THREE.MathUtils.lerp(6.2, 4.1, sp),
      );
      _targetLookAt.set(
        THREE.MathUtils.lerp(0.0, 0.25, sp),
        THREE.MathUtils.lerp(1.35, 1.65, sp),
        THREE.MathUtils.lerp(-0.6, -1.2, sp),
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);

      _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, 4.5, delta);
      _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, 4.5, delta);
      _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, 4.5, delta);
      camera.lookAt(_currentLookAt);

      // Subtle particle drift intensifying slightly as orders become data
      particleMat.opacity = 0.25 + sp * 0.65;
      particleMat.size = 0.045 + sp * 0.04;
      if (!reducedMotion) {
        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          arr[idx + 1] += pSpeeds[i] * delta * (0.6 + sp * 1.4);
          arr[idx] += Math.sin(elapsed * 0.8 + pOffsets[i]) * 0.002;
          if (arr[idx + 1] > 4.8) {
            arr[idx + 1] = 0.35;
          }
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      disposables.forEach((d) => d.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, scrollProgressRef]);

  if (webglFailed) {
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br from-[#1b1410] via-[#120e0c] to-[#261a12] flex items-center justify-center ${className}`}
        aria-label="Bidholi Cafe atmosphere backdrop"
      >
        <div className="text-center px-6 opacity-60">
          <p className="font-display text-2xl text-[#F5EFE6]">Bidholi Cafe</p>
          <p className="text-sm text-[#C8BCAE] mt-1">Interactive Espresso Counter &amp; Sales Studio</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
};
