import { useEffect, useRef } from 'react';

// O mar noturno atrás do site inteiro: linhas finas de onda, espuma e uma faixa de luz azul.
// Anda com a rolagem, fica mais calmo no meio da página e volta a subir no contato.
// O mouse deixa um rastro de luz macio (caminho suavizado, sem quinas) que some sozinho.
// Leve de propósito: canvas 2D, ~30 quadros por segundo, para quando a aba some
// e desenha um quadro parado só para quem pede menos movimento.

const LINES = [
  { y: 0.28, amp: 0.05, len: 1.1, speed: 0.06, color: '142,197,234', alpha: 0.3, width: 1 },
  { y: 0.36, amp: 0.07, len: 0.8, speed: -0.05, color: '142,197,234', alpha: 0.22, width: 1 },
  { y: 0.44, amp: 0.06, len: 1.4, speed: 0.08, color: '244,248,252', alpha: 0.4, width: 1.2 },
  { y: 0.52, amp: 0.09, len: 0.9, speed: -0.07, color: '93,159,214', alpha: 0.35, width: 1 },
  { y: 0.6, amp: 0.05, len: 1.2, speed: 0.05, color: '142,197,234', alpha: 0.18, width: 1 },
  { y: 0.68, amp: 0.08, len: 0.7, speed: 0.09, color: '244,248,252', alpha: 0.22, width: 1 },
  { y: 0.78, amp: 0.06, len: 1.0, speed: -0.06, color: '142,197,234', alpha: 0.16, width: 1 },
];

// passadas do rastro: [fatia mais nova do rastro, largura, opacidade]
const TRAIL_PASSES = [
  [1, 26, 0.035],
  [0.7, 15, 0.05],
  [0.45, 7, 0.07],
  [0.22, 2.2, 0.16],
];
const WAKE_LIFE = 1.4;
const FRAME_MS = 30;

function startSea(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0;
  let H = 0;
  let particles = [];
  let scrollY = window.scrollY;
  let last = 0;
  let frame = 0;
  let running = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const wake = [];
  let lastDrop = null;

  const band = (x, t, s) => H * (0.74 - 0.4 * (x / W)) + H * 0.06 * Math.sin((x / W) * 5 + t * 0.3 + s * 2);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(700, Math.round((W * H) / 1700));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      off: (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.16,
      r: Math.random() * 1.3 + 0.45,
      v: Math.random() * 0.35 + 0.12,
      tw: Math.random() * Math.PI * 2,
    }));
  }

  // marola leve que o rastro deixa nas linhas por onde passa
  function wakeOffset(x, y, t) {
    let d = 0;
    for (const w of wake) {
      const age = t - w.t0;
      const radius = 12 + age * 50;
      if (Math.abs(y - w.y) > radius + 30 || Math.abs(x - w.x) > radius + 30) continue;
      const dist = Math.hypot(x - w.x, y - w.y);
      const ring = Math.exp(-((dist - radius) ** 2) / 1400);
      d += Math.sin((dist - radius) / 16) * 5 * ring * w.power * (1 - age / WAKE_LIFE);
    }
    return d;
  }

  function followMouse(t) {
    while (wake.length && t - wake[0].t0 > WAKE_LIFE) wake.shift();
    if (!mouse.on) {
      lastDrop = null;
      return;
    }
    mouse.x += (mouse.tx - mouse.x) * 0.22;
    mouse.y += (mouse.ty - mouse.y) * 0.22;
    const dist = lastDrop ? Math.hypot(mouse.x - lastDrop.x, mouse.y - lastDrop.y) : 0;
    if (lastDrop && dist <= 12) return;
    if (lastDrop) {
      const speed = dist / Math.max(t - lastDrop.t, 0.016);
      wake.push({ x: mouse.x, y: mouse.y, t0: t, power: Math.min(1, 0.4 + speed / 1600) });
      if (wake.length > 40) wake.shift();
    }
    lastDrop = { x: mouse.x, y: mouse.y, t };
  }

  function drawTrail(t, calm) {
    if (wake.length < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [share, width, alpha] of TRAIL_PASSES) {
      const pts = wake.filter((w) => t - w.t0 < WAKE_LIFE * share);
      if (pts.length < 2) continue;
      ctx.lineWidth = width;
      ctx.strokeStyle = `rgba(142,197,234,${alpha * calm * 1.4})`;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        if (pts[i].t0 - pts[i - 1].t0 > 0.2) {
          ctx.moveTo(pts[i].x, pts[i].y); // o mouse parou: começa outro rastro
          continue;
        }
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const end = pts[pts.length - 1];
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(now) {
    const t = now / 1000;
    const s = scrollY / Math.max(H, 1);
    const toEnd = (document.documentElement.scrollHeight - window.innerHeight - scrollY) / Math.max(H, 1);
    const calm = 1 - Math.min(s, 1) * 0.55 + (1 - Math.min(Math.max(toEnd, 0), 1)) * 0.45;

    followMouse(t);
    ctx.clearRect(0, 0, W, H);

    // faixa de luz azul
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(59,123,191,${0.1 * calm})`;
    ctx.lineWidth = 42;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 20) {
      const y = band(x, t, s);
      if (x < 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // linhas de onda: a rolagem empurra a fase
    const hasWake = wake.length > 0;
    for (const L of LINES) {
      ctx.strokeStyle = `rgba(${L.color},${L.alpha * (0.55 + 0.45 * calm)})`;
      ctx.lineWidth = L.width;
      ctx.beginPath();
      const phase = t * L.speed * 2 + s * 2.4 * Math.sign(L.speed);
      for (let x = 0; x <= W; x += 8) {
        const k = x / W;
        const base =
          H * L.y +
          H * L.amp * Math.sin((k * Math.PI * 2) / L.len + phase) +
          H * L.amp * 0.35 * Math.sin((k * Math.PI * 5.3) / L.len - phase * 1.6);
        const y = hasWake ? base + wakeOffset(x, base, t) : base;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // espuma: corre pela faixa e acelera com a rolagem
    const flow = 1 + Math.min(Math.abs(s) * 2, 4);
    ctx.fillStyle = '#f4f8fc';
    for (const p of particles) {
      p.x += p.v * flow;
      if (p.x > W + 4) p.x = -4;
      const y = band(p.x, t, s) + p.off;
      const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.7 + p.tw));
      ctx.globalAlpha = Math.min(1, a * calm * (1 - Math.min(Math.abs(p.off) / (H * 0.35), 1) * 0.7));
      ctx.fillRect(p.x, y, p.r, p.r);
    }
    ctx.globalAlpha = 1;

    drawTrail(t, calm);
  }

  function loop(now) {
    if (document.hidden) {
      running = false;
      last = 0;
      return;
    }
    if (now - last > FRAME_MS) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(loop);
  }

  function start() {
    if (reduce.matches) {
      draw(4000);
      return;
    }
    if (running) return;
    running = true;
    frame = requestAnimationFrame(loop);
  }

  const onResize = () => {
    resize();
    if (reduce.matches) draw(4000);
  };
  const onScroll = () => {
    scrollY = window.scrollY;
    if (reduce.matches) draw(4000);
  };
  const onVisible = () => {
    if (!document.hidden) start();
  };
  // só mouse: no celular o dedo serve pra rolar
  const onMove = (event) => {
    if (reduce.matches || event.pointerType !== 'mouse') return;
    mouse.tx = event.clientX;
    mouse.ty = event.clientY;
    if (!mouse.on) {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.on = true;
    }
  };
  const onLeave = () => {
    mouse.on = false;
  };

  resize();
  start();
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVisible);
  document.addEventListener('mouseleave', onLeave);

  return () => {
    cancelAnimationFrame(frame);
    running = false;
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVisible);
    document.removeEventListener('mouseleave', onLeave);
  };
}

export default function Sea() {
  const ref = useRef(null);
  useEffect(() => startSea(ref.current), []);
  return <canvas ref={ref} className="sea" aria-hidden="true" />;
}
