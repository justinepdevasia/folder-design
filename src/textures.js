// Programmatically-drawn (canvas) textures for the surfaces we design ourselves:
//   - the FRONT cover (Homeland Realty Corp  ×  JJ Title)
//   - the INSIDE pocket info panels (insurance + mortgage) printed over an
//     AI-generated hero image, fully visible on the face of each pocket
//   - the small printed section labels above each pocket
// The four sponsor ads on the back use the real .jpg images.

import * as THREE from 'three';

// ---- small drawing helpers -------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// letter-spaced, centered text
function spacedText(ctx, text, cx, y, spacing) {
  const chars = text.split('');
  let total = 0;
  for (const c of chars) total += ctx.measureText(c).width + spacing;
  total -= spacing;
  let x = cx - total / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const c of chars) {
    ctx.fillText(c, x, y);
    x += ctx.measureText(c).width + spacing;
  }
  ctx.textAlign = prev;
}

function spacedTextLeft(ctx, text, x, y, spacing) {
  ctx.textAlign = 'left';
  let cx = x;
  for (const ch of text.split('')) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

function checkCircle(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.45, y + r * 0.02);
  ctx.lineTo(x - r * 0.08, y + r * 0.4);
  ctx.lineTo(x + r * 0.5, y - r * 0.42);
  ctx.stroke();
  ctx.restore();
}

// draw an image "cover" style (fills WxH, cropping overflow, centered)
function drawCover(ctx, img, W, H) {
  const ir = img.width / img.height, r = W / H;
  let w, h;
  if (ir > r) { h = H; w = h * ir; } else { w = W; h = w / ir; }
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function finishTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---- palette ---------------------------------------------------------------

const NAVY_DARK = '#0a223c';
const NAVY = '#13355b';
const GOLD = '#c6a35a';
const GOLD_SOFT = '#d8bd80';

// ============================================================================
// FRONT COVER
// ============================================================================

export function createFrontCoverTexture(opts = {}) {
  const realtor = opts.realtor || 'HOMELAND';
  const realtorSub = opts.realtorSub || 'REALTY CORP';
  const title = opts.title || 'JJ TITLE';
  const titleSub = opts.titleSub || 'TITLE & ESCROW SERVICES';
  const tagline = opts.tagline || 'Your home. Our expertise. One seamless closing.';

  const W = 1000, H = 1334; // ~3:4 portrait
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, NAVY);
  bg.addColorStop(0.55, '#0e2a49');
  bg.addColorStop(1, NAVY_DARK);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // soft vignette
  const vg = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.2, W / 2, H * 0.5, H * 0.75);
  vg.addColorStop(0, 'rgba(255,255,255,0.06)');
  vg.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // gold frame (double line)
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundRect(ctx, 54, 54, W - 108, H - 108, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(198,163,90,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 70, 70, W - 140, H - 140, 8); ctx.stroke();

  // corner flourishes
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  const corners = [[80, 80, 1, 1], [W - 80, 80, -1, 1], [80, H - 80, 1, -1], [W - 80, H - 80, -1, -1]];
  for (const [x, y, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + sx * 34, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * 34);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // top kicker
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = '600 22px Georgia, "Times New Roman", serif';
  spacedText(ctx, 'A PARTNERSHIP IN TRUSTED REAL ESTATE & TITLE', W / 2, 168, 4);

  // ---- Homeland block ----
  const hx = W / 2, hy = 300;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hx - 52, hy + 6);
  ctx.lineTo(hx, hy - 40);
  ctx.lineTo(hx + 52, hy + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - 38, hy + 2);
  ctx.lineTo(hx - 38, hy + 40);
  ctx.lineTo(hx + 38, hy + 40);
  ctx.lineTo(hx + 38, hy + 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 78px Georgia, "Times New Roman", serif';
  ctx.fillText(realtor, W / 2, 470);
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = '500 30px Georgia, serif';
  spacedText(ctx, realtorSub, W / 2, 516, 8);

  // center divider with ampersand
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(W / 2 - 220, 620); ctx.lineTo(W / 2 - 40, 620); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2 + 40, 620); ctx.lineTo(W / 2 + 220, 620); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'italic 700 46px Georgia, serif';
  ctx.fillText('&', W / 2, 636);

  // ---- JJ Title block ----
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W / 2, 730, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('JJ', W / 2, 746);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 70px Georgia, serif';
  ctx.fillText(title, W / 2, 868);
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = '500 26px Georgia, serif';
  spacedText(ctx, titleSub, W / 2, 910, 6);

  // tagline (italic, two lines)
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'italic 34px Georgia, serif';
  const words = tagline.split(' ');
  const mid = Math.ceil(words.length / 2);
  ctx.fillText(words.slice(0, mid).join(' '), W / 2, 1070);
  ctx.fillText(words.slice(mid).join(' '), W / 2, 1118);

  // bottom label
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(W / 2 - 200, 1200); ctx.lineTo(W / 2 + 200, 1200); ctx.stroke();
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = '600 22px Georgia, serif';
  spacedText(ctx, 'CLIENT  WELCOME  PACKET', W / 2, 1240, 5);

  return finishTexture(c);
}

// ============================================================================
// INSIDE POCKET INFO PANEL — printed on the visible pocket face.
// Hero image loads asynchronously; the texture redraws (with text overlay)
// once it's ready. Returns immediately with a navy placeholder.
// ============================================================================

export function createInfoPocketTexture(cfg) {
  const W = 1200, H = 990; // ~1.21 ratio, matches the pocket-face plane
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function draw(img) {
    // --- background (hero photo, or navy fallback before it loads) ---
    if (img) {
      drawCover(ctx, img, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d4063'); g.addColorStop(1, NAVY_DARK);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // --- legibility gradients ---
    let g = ctx.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, 'rgba(8,22,40,0.9)');
    g.addColorStop(0.6, 'rgba(8,22,40,0.55)');
    g.addColorStop(1, 'rgba(8,22,40,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 320);

    g = ctx.createLinearGradient(0, H * 0.36, 0, H);
    g.addColorStop(0, 'rgba(8,20,38,0)');
    g.addColorStop(0.5, 'rgba(8,20,38,0.82)');
    g.addColorStop(1, 'rgba(8,20,38,0.97)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.36, W, H * 0.64);

    // --- brand (top-left) --- placed in the "safe zone" below the curved top
    // edge so the curved pocket lip never clips the company name.
    ctx.textBaseline = 'alphabetic';
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = GOLD;
    ctx.fillRect(54, 140, 10, 44);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(cfg.brand, 82, 178);
    if (cfg.brandSub) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 20px Arial, sans-serif';
      spacedTextLeft(ctx, cfg.brandSub, 84, 208, 2);
    }
    ctx.restore();

    // --- headline (lower third) ---
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 64px Georgia, serif';
    let hy = H - 318;
    for (const line of cfg.headline) { ctx.fillText(line, 60, hy); hy += 74; }

    // gold accent under headline
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(62, H - 250); ctx.lineTo(202, H - 250); ctx.stroke();

    // --- service bullets (single row) ---
    ctx.font = '600 30px Arial, sans-serif';
    let bx = 60; const by = H - 130;
    for (const b of cfg.bullets) {
      checkCircle(ctx, bx + 15, by - 10, 15, GOLD);
      ctx.fillStyle = '#eef3f8';
      ctx.textAlign = 'left';
      ctx.fillText(b, bx + 44, by);
      bx += 44 + ctx.measureText(b).width + 46;
    }

    // --- contact strip ---
    ctx.fillStyle = GOLD_SOFT;
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillText(cfg.contact, 62, H - 54);

    tex.needsUpdate = true;
  }

  draw(null);
  const img = new Image();
  img.onload = () => draw(img);
  img.onerror = () => {};
  img.src = cfg.hero;

  return tex;
}

// ============================================================================
// SECTION LABEL — small printed heading above each pocket (transparent bg)
// ============================================================================

export function createSectionLabel(text) {
  const W = 1040, H = 150; // wide enough that letter-spaced text never clips
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#16324f';
  ctx.font = '700 46px Georgia, serif';
  spacedText(ctx, text, W / 2, H / 2 - 10, 5);

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, H / 2 + 40);
  ctx.lineTo(W / 2 + 150, H / 2 + 40);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ============================================================================
// SPONSOR BROCHURE — full-bleed premium ad for the back of the folder.
// Hero photo + brand lockup + headline + services + contact. Loads its hero
// image asynchronously and redraws when ready.
// ============================================================================

function fitFont(ctx, text, maxW, weight, family, start, min) {
  let size = start;
  for (; size > min; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return size;
}

function sponsorIcon(ctx, type, x, y, s, accent, dark) {
  ctx.save();
  if (type === 'skyline') {
    ctx.fillStyle = accent;
    const bw = s * 0.26;
    ctx.fillRect(x, y + s * 0.45, bw, s * 0.55);
    ctx.fillRect(x + s * 0.37, y + s * 0.13, bw, s * 0.87);
    ctx.fillRect(x + s * 0.74, y + s * 0.55, bw, s * 0.45);
  } else if (type === 'target') {
    const cx = x + s / 2, cy = y + s / 2;
    ctx.strokeStyle = accent; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.25, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.09, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'wfg') {
    ctx.fillStyle = accent;
    roundRect(ctx, x, y, s, s, s * 0.18); ctx.fill();
    ctx.fillStyle = dark;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${s * 0.32}px Arial, sans-serif`;
    ctx.fillText('WFG', x + s / 2, y + s * 0.56);
  } else if (type === 'shield') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.5, y + s * 0.02);
    ctx.lineTo(x + s * 0.95, y + s * 0.2);
    ctx.lineTo(x + s * 0.95, y + s * 0.55);
    ctx.quadraticCurveTo(x + s * 0.95, y + s * 0.86, x + s * 0.5, y + s * 0.98);
    ctx.quadraticCurveTo(x + s * 0.05, y + s * 0.86, x + s * 0.05, y + s * 0.55);
    ctx.lineTo(x + s * 0.05, y + s * 0.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.3, y + s * 0.5);
    ctx.lineTo(x + s * 0.45, y + s * 0.66);
    ctx.lineTo(x + s * 0.72, y + s * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

export function createSponsorSheet(cfg) {
  const W = 900, H = 1200; // 3:4 portrait (matches the back grid cells)
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const accent = cfg.accent || GOLD;
  const dark = '#0b1a2e';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function draw(img) {
    // background hero (or brand-tinted fallback while loading)
    if (img) {
      drawCover(ctx, img, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#16324f'); g.addColorStop(1, NAVY_DARK);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // legibility gradients (top for the logo, bottom for the copy) — kept light
    // so the hero photo stays bright and inviting
    let g = ctx.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, 'rgba(7,16,30,0.7)'); g.addColorStop(1, 'rgba(7,16,30,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 320);

    g = ctx.createLinearGradient(0, H * 0.46, 0, H);
    g.addColorStop(0, 'rgba(6,14,26,0)');
    g.addColorStop(0.5, 'rgba(6,14,26,0.7)');
    g.addColorStop(1, 'rgba(6,14,26,0.94)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.46, W, H * 0.54);

    // accent top rule
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 12);

    // ---- brand lockup (top-left) ----
    sponsorIcon(ctx, cfg.icon, 54, 52, 66, accent, dark);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    fitFont(ctx, cfg.name, W - 200, 700, 'Georgia, serif', 46, 28);
    ctx.fillText(cfg.name, 142, 92);
    ctx.fillStyle = accent;
    ctx.font = '700 18px Arial, sans-serif';
    spacedTextLeft(ctx, cfg.kicker, 144, 122, 1.5);

    // ---- headline ----
    ctx.fillStyle = '#ffffff';
    let hy = 834;
    for (const line of cfg.headline) {
      fitFont(ctx, line, W - 120, 700, 'Georgia, serif', 56, 34);
      ctx.fillText(line, 60, hy);
      hy += 66;
    }

    // accent divider
    ctx.fillStyle = accent;
    ctx.fillRect(62, 928, 92, 5);

    // ---- services (2x2 with accent checks) ----
    ctx.font = '600 26px Arial, sans-serif';
    const cells = [
      [cfg.services[0], 60, 990], [cfg.services[1], 470, 990],
      [cfg.services[2], 60, 1052], [cfg.services[3], 470, 1052],
    ];
    for (const [label, x, y] of cells) {
      if (!label) continue;
      checkCircle(ctx, x + 13, y - 9, 13, accent);
      ctx.fillStyle = '#eaf0f6';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 38, y);
    }

    // ---- contact strip ----
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(60, 1096); ctx.lineTo(W - 60, 1096); ctx.stroke();
    let cx = 60;
    for (const [k, v] of cfg.contact) {
      ctx.fillStyle = accent;
      ctx.font = '700 13px Arial, sans-serif';
      spacedTextLeft(ctx, k, cx, 1138, 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Arial, sans-serif';
      ctx.fillText(v, cx, 1168);
      cx += Math.max(ctx.measureText(v).width, 180) + 70;
    }

    tex.needsUpdate = true;
  }

  draw(null);
  const img = new Image();
  img.onload = () => draw(img);
  img.onerror = () => {};
  img.src = cfg.hero;

  return tex;
}
