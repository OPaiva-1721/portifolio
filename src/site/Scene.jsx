import { useEffect, useRef } from 'react';

// Uma cena por projeto em destaque, desenhada com as mesmas linhas finas do mar.
// Cada função recebe um quadro de 600x600: t são segundos e p é quanto o projeto
// já passou pela tela (0 entrando, 1 saindo), então a rolagem também move o desenho.

const FOAM = '244,248,252';
const LIGHT = '142,197,234';
const BLUE = '93,159,214';
const TAU = Math.PI * 2;

const clamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const smooth = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

function line(ctx, points, color, alpha) {
  ctx.strokeStyle = `rgba(${color},${alpha})`;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// Naruto Storm Recomp: o disco é um redemoinho; de um lado ainda é água, do outro já virou pixel.
function disc(ctx, t, p) {
  const cx = 248;
  const cy = 300;
  const spin = t * 0.12 + p * 2.4;
  const pixels = new Map();
  for (let r = 44; r <= 236; r += 7.4) {
    let run = [];
    let sheen = 0;
    const flush = () => {
      if (run.length > 1) line(ctx, run, r > 222 || r < 50 ? FOAM : LIGHT, 0.2 + 0.75 * sheen);
      run = run.slice(-1);
    };
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * TAU;
      const rr = r + Math.sin(a * 3 + r * 0.045 - spin * 2) * 3.4 * (1 - r / 420);
      const x = cx + rr * Math.cos(a);
      const y = cy + rr * Math.sin(a);
      const edge = cx + 132 - p * 130 + 22 * Math.sin(y * 0.024 + t * 0.4);
      const far = (x - edge) / 190;
      if (far < 0) {
        run.push([x, y]);
        sheen = Math.abs(Math.cos(a - 0.9 + spin * 0.25)) ** 9;
        if (run.length > 6) flush();
        continue;
      }
      flush();
      run = [];
      if (i % 2) continue;
      const gx = Math.round((x + far * far * 250) / 10) * 10;
      const gy = Math.round((y + (y - cy) * far * 0.12) / 10) * 10;
      pixels.set(`${gx},${gy}`, [gx, gy, far]);
    }
    flush();
  }
  for (const [x, y, far] of pixels.values()) {
    const keep = (Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
    if (Math.abs(keep) < far * 0.75) continue;
    const size = 7.5 - far * 4;
    ctx.fillStyle = `rgba(${Math.abs(keep) > 0.8 ? FOAM : LIGHT},${0.9 - far * 0.55})`;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }
}

// BarberFoundation: o poste em pé na água; as listras correm como correnteza.
function pole(ctx, t, p) {
  const cx = 300;
  const r = 70;
  const top = 122;
  const bottom = 428;
  const gap = 6;
  const cycle = 20;
  const phase = t * 16 + p * 300;
  const stripe = (k) => {
    const m = ((k % cycle) + cycle) % cycle;
    if (m < 7) return [FOAM, 0.88];
    if (m >= 10 && m < 17) return [BLUE, 0.85];
    return null;
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - r, top, r * 2, bottom - top);
  ctx.clip();
  const first = Math.floor((top - 120 + phase) / gap);
  for (let k = first; k * gap - phase < bottom + 120; k++) {
    const look = stripe(k);
    if (!look) continue;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = -1 + i / 12;
      const turn = Math.asin(clamp(u, -1, 1)) / (Math.PI / 2);
      pts.push([cx + r * u, k * gap - phase - turn * 62 + Math.sqrt(1 - Math.min(u * u, 1)) * 12 + Math.sin(u * 4 + t) * 1.5]);
    }
    line(ctx, pts, look[0], look[1]);
  }
  ctx.restore();

  line(ctx, [[cx - r, top], [cx - r, bottom]], LIGHT, 0.8);
  line(ctx, [[cx + r, top], [cx + r, bottom]], LIGHT, 0.8);
  const ring = (y, w, h, color, alpha) => {
    ctx.strokeStyle = `rgba(${color},${alpha})`;
    ctx.beginPath();
    ctx.ellipse(cx, y, w, h, 0, 0, Math.PI);
    ctx.stroke();
  };
  for (let i = 0; i < 5; i++) {
    ring(top - 20 + i * 5, r + 9, 12, FOAM, 0.9 - i * 0.12);
    ring(bottom + i * 5, r + 9, 12, FOAM, 0.9 - i * 0.12);
  }
  // esfera do topo, em fatias
  for (let i = 1; i < 13; i++) {
    const a = (i / 13) * Math.PI;
    ring(64 - Math.cos(a) * 42, Math.sin(a) * 42, Math.sin(a) * 9, LIGHT, 0.35 + 0.5 * Math.sin(a));
  }
  ctx.strokeStyle = `rgba(${FOAM},.85)`;
  ctx.beginPath();
  ctx.arc(cx, 64, 42, 0, TAU);
  ctx.stroke();

  // reflexo quebrado e água em volta
  for (let i = 0; i < 19; i++) {
    const y = 466 + i * 6.6;
    const k = i / 19;
    const sway = Math.sin(i * 0.9 + t * 1.3) * (5 + k * 22);
    const half = r * (1 + k * 0.25) * (0.72 + 0.28 * Math.sin(i * 2.1 + t * 0.9));
    const look = stripe(Math.round(i * 1.6 + phase / gap)) ?? [LIGHT, 0.4];
    line(ctx, [[cx + sway - half, y], [cx + sway + half, y]], look[0], (1 - k) * 0.75);
  }
  for (let i = 0; i < 6; i++) {
    const grow = (i / 6 + t * 0.045) % 1;
    ctx.strokeStyle = `rgba(${LIGHT},${0.5 * (1 - grow) * smooth(grow * 6)})`;
    ctx.beginPath();
    ctx.ellipse(cx, 458, 82 + grow * 190, 15 + grow * 42, 0, 0, TAU);
    ctx.stroke();
  }
}

// Visão: a pessoa em relevo de profundidade; o galho na altura da cabeça solta o alerta.
function depth(ctx, t, p) {
  const px = 225;
  const body = (x, y) => {
    const hx = (x - px) / 47;
    const hy = (y - 176) / 62;
    const head = Math.sqrt(Math.max(0, 1 - hx * hx - hy * hy));
    let half = 25;
    if (y > 222) half = 25 + 92 * smooth((y - 222) / 62);
    const chest = y > 208 ? Math.sqrt(Math.max(0, 1 - ((x - px) / half) ** 2)) : 0;
    return Math.max(head, chest * 0.92);
  };
  for (let y = 70; y <= 560; y += 8.4) {
    const pts = [];
    for (let x = 30; x <= 570; x += 5) {
      const h = body(x, y);
      const swell = Math.sin(x * 0.018 + y * 0.03 + t * 0.7) * 3;
      pts.push([x, y - h * 30 + swell * (1 - h), h]);
    }
    // apaga o que fica atrás do relevo, sem pintar por cima do mar
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    pts.forEach(([x, yy], i) => (i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)));
    ctx.lineTo(570, y + 24);
    ctx.lineTo(30, y + 24);
    ctx.fill();
    ctx.restore();
    const fall = (1 - smooth((y - 330) / 200)) * smooth((y - 60) / 70);
    for (let i = 0; i < pts.length - 1; i += 2) {
      const [x, , h] = pts[i];
      const side = smooth((x - 30) / 110) * smooth((570 - x) / 110);
      const alpha = (0.16 * side + 0.75 * smooth(h * 2.2)) * fall;
      if (alpha > 0.01) line(ctx, pts.slice(i, i + 3), h > 0.05 ? FOAM : LIGHT, alpha);
    }
  }

  const near = 30 - p * 46;
  const tip = [322 + near, 182];
  const sway = Math.sin(t * 0.8) * 3;
  const twig = (from, to, bend, width, color = FOAM) => {
    ctx.lineWidth = width;
    // o galho vem de fora da cena: nasce transparente na borda direita
    const fade = ctx.createLinearGradient(600, 0, 500, 0);
    fade.addColorStop(0, `rgba(${color},0)`);
    fade.addColorStop(1, `rgba(${color},.95)`);
    ctx.strokeStyle = fade;
    ctx.beginPath();
    ctx.moveTo(...from);
    ctx.quadraticCurveTo((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + bend, ...to);
    ctx.stroke();
  };
  const base = ctx.lineWidth;
  for (let i = 0; i < 5; i++) twig([600, 92 + i * 4.5], [tip[0] + i * 9, tip[1] + sway - i], 26 - i * 2, base);
  twig([505 + near * 0.4, 140], [430 + near, 92 + sway], 10, base);
  twig([470 + near * 0.5, 158], [408 + near, 226 + sway], -8, base);
  twig([540, 124], [512 + near, 62 + sway], 4, base);
  const leaf = (x, y, a) => {
    ctx.save();
    ctx.translate(x, y + sway);
    ctx.rotate(a + Math.sin(t + x) * 0.07);
    ctx.lineWidth = base;
    ctx.strokeStyle = `rgba(${LIGHT},.95)`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(15, -12, 34, 0);
    ctx.quadraticCurveTo(15, 12, 0, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(28, 0);
    ctx.stroke();
    ctx.restore();
  };
  leaf(430 + near, 92, -2.6);
  leaf(448 + near, 103, -1.5);
  leaf(408 + near, 226, 2.5);
  leaf(424 + near, 212, 1.2);
  leaf(512 + near, 62, -2.2);
  leaf(tip[0] + 44, 178, 1.9);
  ctx.lineWidth = base * 1.3;
  for (let i = 0; i < 4; i++) {
    const grow = (i / 4 + t * 0.32) % 1;
    ctx.strokeStyle = `rgba(${FOAM},${0.95 * (1 - grow) * smooth(grow * 5)})`;
    ctx.beginPath();
    ctx.arc(tip[0], tip[1] + sway, 10 + grow * 54, Math.PI * 0.72, Math.PI * 1.28);
    ctx.stroke();
  }
  ctx.lineWidth = base;
}

// DWLoad: o play escorre como cachoeira e enche a poça.
function fall(ctx, t, p) {
  const left = 178;
  const right = 424;
  const topY = 44;
  const lowY = 316;
  const mid = (topY + lowY) / 2;
  const pool = 492 - p * 14;
  for (let x = left, i = 0; x < right; x += 6.2, i++) {
    const k = (x - left) / (right - left);
    const y1 = topY + (mid - topY) * k;
    const y2 = lowY + (mid - lowY) * k;
    const bend = (y) => Math.sin(y * 0.02 + i * 0.35 - t * 1.4) * 2.2;
    const solid = [];
    for (let y = y1; y <= y2; y += 7) solid.push([x + bend(y), y]);
    if (solid.length > 1) line(ctx, solid, FOAM, 0.95);
    const start = solid.at(-1)?.[0] ?? x;
    const end = pool + Math.sin(i * 1.7) * 13;
    const drop = [];
    for (let y = y2; y <= end; y += 7) {
      const f = (y - y2) / Math.max(end - y2, 1);
      drop.push([start + bend(y) * 0.5 + (x - 300) * f * 0.14, y]);
    }
    ctx.setLineDash([26 + (i % 4) * 13, 9 + (i % 3) * 8]);
    ctx.lineDashOffset = -(t * 95 + i * 37 + p * 320);
    line(ctx, drop, BLUE, 0.55);
    ctx.setLineDash([]);
  }
  for (let i = 0; i < 9; i++) {
    const grow = (i / 9 + t * 0.07) % 1;
    ctx.strokeStyle = `rgba(${i % 3 ? LIGHT : FOAM},${0.8 * (1 - grow) * smooth(grow * 5)})`;
    ctx.beginPath();
    ctx.ellipse(300, pool, 40 + grow * 225, 8 + grow * 48, 0, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const life = (t * 0.8 + i * 0.618) % 1;
    const dir = Math.sin(i * 12.9);
    const x = 300 + dir * 115 + dir * life * 50;
    const y = pool - Math.sin(life * Math.PI) * (16 + (i % 5) * 9);
    ctx.fillStyle = `rgba(${FOAM},${0.9 * (1 - life)})`;
    ctx.fillRect(x, y, 2.6, 2.6);
  }
}

const SCENES = {
  'naruto-storm-recomp': disc,
  barberfoundation: pole,
  visao: depth,
  dwload: fall,
};

function startScene(canvas, paint) {
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let size = 0;
  let frame = 0;
  let last = 0;
  let visible = false;

  function draw(now) {
    const rect = canvas.getBoundingClientRect();
    const p = reduce ? 0.5 : clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
    const scale = canvas.width / 600;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineWidth = Math.max(1.35, 600 / Math.max(size, 1));
    ctx.lineCap = 'round';
    paint(ctx, now / 1000, p);
  }
  function loop(now) {
    frame = 0;
    if (!visible) return;
    if (now - last > 30) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(loop);
  }
  function resize() {
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * Math.min(window.devicePixelRatio || 1, 2));
    draw(reduce ? 9000 : performance.now());
  }

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  // fora da tela não gasta nada
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !reduce;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  });
  seen.observe(canvas);
  return () => {
    cancelAnimationFrame(frame);
    visible = false;
    sizes.disconnect();
    seen.disconnect();
  };
}

export default function Scene({ id }) {
  const ref = useRef(null);
  const paint = SCENES[id];
  useEffect(() => (paint ? startScene(ref.current, paint) : undefined), [paint]);
  return paint ? <canvas ref={ref} className="scene" aria-hidden="true" /> : null;
}
