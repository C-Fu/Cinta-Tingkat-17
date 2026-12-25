import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Warm beige ceramic apartment corridor tiles (Mood Board 01).
 */
export function createFloorTileTextures(repeatX = 3, repeatY = 14) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: roughCanvas, ctx: rCtx } = makeCanvas(size, size);

  ctx.fillStyle = '#8b7f6e'; // grout
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 2;
  const step = size / tiles;
  const grout = 6;

  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const x = gx * step + grout / 2;
      const y = gy * step + grout / 2;
      const w = step - grout;
      const h = step - grout;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      const tone = (gx + gy) % 2 === 0 ? 0 : -6;
      grad.addColorStop(0, `rgb(${208 + tone}, ${195 + tone}, ${172 + tone})`);
      grad.addColorStop(0.55, `rgb(${198 + tone}, ${184 + tone}, ${160 + tone})`);
      grad.addColorStop(1, `rgb(${188 + tone}, ${174 + tone}, ${151 + tone})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle ceramic speckle
      for (let i = 0; i < 160; i++) {
        const sx = x + Math.random() * w;
        const sy = y + Math.random() * h;
        const a = Math.random() * 0.06;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,240,${a})` : `rgba(120,104,84,${a})`;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Glossy-matte tile roughness
      rCtx.fillStyle = '#737373';
      rCtx.fillRect(x, y, w, h);
    }
  }

  return {
    map: finalizeTexture(canvas, { repeatX, repeatY, srgb: true }),
    roughnessMap: finalizeTexture(roughCanvas, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * Cream plastered apartment wall texture with subtle tonal variation.
 */
export function createPlasterWallTexture(repeatX = 4, repeatY = 1, tint = '#e7dfd1') {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 18;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,252,246,0.03)' : 'rgba(130,115,96,0.028)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle lower baseboard darkening
  const bGrad = ctx.createLinearGradient(0, 420, 0, 512);
  bGrad.addColorStop(0, 'rgba(90,78,64,0)');
  bGrad.addColorStop(1, 'rgba(90,78,64,0.08)');
  ctx.fillStyle = bGrad;
  ctx.fillRect(0, 420, 512, 92);

  return finalizeTexture(canvas, { repeatX, repeatY, srgb: true });
}

/**
 * Warm laminate wood floor for interiors (Mood Board 02).
 */
export function createWoodFloorTexture(repeatX = 3, repeatY = 3, dark = false) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = dark ? '#4b3b2e' : '#a88462';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 6;
  const pw = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const shift = (p * 17) % 24 - 12;
    const baseR = (dark ? 78 : 170) + shift;
    const baseG = (dark ? 60 : 134) + shift * 0.8;
    const baseB = (dark ? 47 : 98) + shift * 0.6;
    ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    ctx.fillRect(p * pw + 1, 0, pw - 2, 512);

    for (let g = 0; g < 18; g++) {
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,235,210,0.06)' : 'rgba(30,18,10,0.09)';
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      const gx = p * pw + Math.random() * pw;
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 5, 170, gx - 5, 340, gx + 2, 512);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(25,18,12,0.4)';
    ctx.fillRect(p * pw, 0, 2, 512);
    const joint = ((p * 173) % 420) + 40;
    ctx.fillRect(p * pw, joint, pw, 2);
  }

  return finalizeTexture(canvas, { repeatX, repeatY, srgb: true });
}

/**
 * Wooden panel door texture (Unit 17-08 warm brown / Unit 17-09 dark espresso).
 */
export function createDoorWoodTexture(variant = 'farah') {
  const { canvas, ctx } = makeCanvas(512, 1024);
  const isDark = variant === 'hakim';
  const base = isDark ? '#322925' : '#6e4c36';
  const highlight = isDark ? '#423630' : '#855d42';
  const groove = isDark ? '#1d1714' : '#4a3121';

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, groove);
  grad.addColorStop(0.12, base);
  grad.addColorStop(0.5, highlight);
  grad.addColorStop(0.88, base);
  grad.addColorStop(1, groove);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle vertical wood grain
  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,220,190,0.045)' : 'rgba(15,8,4,0.08)';
    ctx.lineWidth = 1 + Math.random() * 2;
    const x = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 14, 1024);
    ctx.stroke();
  }

  // Molded recessed door panels
  const panels = [
    [68, 70, 376, 390],
    [68, 520, 376, 420],
  ];
  for (const [x, y, w, h] of panels) {
    ctx.strokeStyle = groove;
    ctx.lineWidth = 10;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = isDark ? 'rgba(255,230,210,0.09)' : 'rgba(255,230,200,0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Crisp signage plaque texture (`17-08`, `17-09`, `Tingkat 17`).
 */
export function createPlaqueTexture(mainText, subText = '', { dark = true } = {}) {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = dark ? '#211e1c' : '#efe7da';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = dark ? '#b89b72' : '#574c3f';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = dark ? '#f4ede2' : '#241f1b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subText) {
    ctx.font = '600 44px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillStyle = dark ? '#d2b48c' : '#6c5a46';
    ctx.fillText(subText, 256, 76);
    ctx.font = '700 112px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillStyle = dark ? '#f7f1e7' : '#211c18';
    ctx.fillText(mainText, 256, 162);
  } else {
    ctx.font = '700 124px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(mainText, 256, 134);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Corrugated cardboard moving box texture with packing tape and marker label.
 */
export function createCardboardTexture(label = 'DAPUR / 17-08') {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#c79c6d');
  grad.addColorStop(0.5, '#ba8e5f');
  grad.addColorStop(1, '#aa7f51');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fiber lines
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,55,25,0.04)' : 'rgba(255,235,205,0.04)';
    ctx.fillRect(0, i * 8.5, 512, 2);
  }

  // Clear-brown packing tape across top & center seam
  ctx.fillStyle = 'rgba(218, 185, 132, 0.72)';
  ctx.fillRect(216, 0, 80, 512);
  ctx.fillRect(0, 224, 512, 64);

  // Black marker label
  ctx.fillStyle = 'rgba(36, 28, 22, 0.78)';
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 256, 150);

  // Small fragile arrows
  ctx.strokeStyle = 'rgba(36, 28, 22, 0.6)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(76, 420); ctx.lineTo(76, 360); ctx.lineTo(58, 378);
  ctx.moveTo(76, 360); ctx.lineTo(94, 378);
  ctx.moveTo(124, 420); ctx.lineTo(124, 360); ctx.lineTo(106, 378);
  ctx.moveTo(124, 360); ctx.lineTo(142, 378);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Architectural blueprint texture for Hakim's desk & monitor.
 */
export function createBlueprintTexture({ darkScreen = false } = {}) {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = darkScreen ? '#102438' : '#f2eee6';
  ctx.fillRect(0, 0, 512, 320);

  const line = darkScreen ? 'rgba(130, 210, 255, 0.35)' : 'rgba(42, 62, 86, 0.22)';
  const strong = darkScreen ? 'rgba(170, 232, 255, 0.85)' : 'rgba(32, 48, 68, 0.78)';

  // Grid
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke();
  }
  for (let y = 0; y <= 320; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  // Floorplan lines
  ctx.strokeStyle = strong;
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 52, 384, 216);
  ctx.beginPath();
  ctx.moveTo(210, 52); ctx.lineTo(210, 175);
  ctx.moveTo(210, 200); ctx.lineTo(210, 268);
  ctx.moveTo(210, 150); ctx.lineTo(340, 150);
  ctx.moveTo(360, 150); ctx.lineTo(448, 150);
  ctx.stroke();

  // Door arcs
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(210, 175, 25, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(340, 150, 22, -Math.PI / 2, 0); ctx.stroke();

  ctx.fillStyle = strong;
  ctx.font = '600 13px monospace';
  ctx.fillText('BLOCK C - ELEVATION 17', 74, 252);
  ctx.fillText('SCALE 1:100', 356, 252);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Brushed stainless steel texture for elevator doors.
 */
export function createStainlessTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#8d9297');
  grad.addColorStop(0.35, '#cfd3d6');
  grad.addColorStop(0.65, '#a2a7ac');
  grad.addColorStop(1, '#7f8489');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Classic black-and-white soccer ball texture for Danish's ball.
 */
export function createSoccerBallTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#f2efe9';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#1f2124';
  const spots = [
    [64, 64], [192, 64], [320, 64], [448, 64],
    [128, 128], [256, 128], [384, 128],
    [64, 192], [192, 192], [320, 192], [448, 192],
  ];
  for (const [cx, cy] of spots) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * 26;
      const py = cy + Math.sin(a) * 26;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
