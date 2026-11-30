import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createWoodTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.04) * 8 + Math.cos(y * 0.13) * 4;
      const shade = 40 + Math.floor(Math.sin(y * 0.09 + wave * 0.1) * 14);
      ctx.fillStyle = `rgb(${shade + 22}, ${shade + 2}, ${Math.max(12, shade - 10)})`;
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = 'rgba(22, 12, 6, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) {
      const baseY = (i / 42) * 512;
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, baseY + Math.sin(x * 0.02 + i) * 5);
      }
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createSlateTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b1816';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      const r = 4 + (i % 14);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createMenuBoardTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#161311';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = '#c58b4e';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 984, 472);

    ctx.fillStyle = '#f5efe6';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText('BIDHOLI CAFE', 56, 84);

    ctx.fillStyle = '#d48c46';
    ctx.font = '500 20px monospace';
    ctx.fillText('SIGNATURE MENU  ·  EST. DATA LEDGER', 56, 120);

    ctx.strokeStyle = 'rgba(212, 140, 70, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 144);
    ctx.lineTo(968, 144);
    ctx.stroke();

    const rows = [
      ['Cold Coffee', '₹150', 'Veg Sandwich', '₹100'],
      ['Cappuccino', '₹120', 'French Fries', '₹110'],
      ['Masala Tea', '₹80', 'Chocolate Brownie', '₹130'],
    ];

    rows.forEach((row, idx) => {
      const y = 210 + idx * 82;
      ctx.fillStyle = '#f5efe6';
      ctx.font = '500 28px sans-serif';
      ctx.fillText(row[0], 56, y);
      ctx.fillStyle = '#d48c46';
      ctx.font = '600 28px monospace';
      ctx.fillText(row[1], 370, y);

      ctx.fillStyle = '#f5efe6';
      ctx.font = '500 28px sans-serif';
      ctx.fillText(row[2], 540, y);
      ctx.fillStyle = '#d48c46';
      ctx.font = '600 28px monospace';
      ctx.fillText(row[3], 890, y);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
