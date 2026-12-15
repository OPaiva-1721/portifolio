import { useEffect, useRef, useState } from 'react';

// Peça do post do PS3: sem o sinal de vídeo o jogo fica esperando;
// com o relógio ligado, cada batida empurra o jogo. A linha é a mesma do mar.
const TEXT = {
  pt: {
    turnOn: 'Ligar o sinal',
    turnOff: 'Desligar o sinal',
    one: 'sinal',
    many: 'sinais',
    running: 'São 60 sinais por segundo, e o jogo anda.',
    waiting: 'Sem o sinal, o jogo abre e fica esperando.',
  },
  en: {
    turnOn: 'Turn the signal on',
    turnOff: 'Turn the signal off',
    one: 'signal',
    many: 'signals',
    running: 'That is 60 signals per second, and the game moves.',
    waiting: 'Without the signal, the game opens and keeps waiting.',
  },
};

const WIDTH = 640;
const MIDDLE = 60;

function wavePath(phase, height) {
  let d = '';
  for (let x = 0; x <= WIDTH; x += 8) {
    const beat = Math.max(0, Math.sin((x / WIDTH) * Math.PI * 8 - phase)) ** 6;
    d += `${x ? 'L' : 'M'}${x} ${(MIDDLE - beat * height).toFixed(1)}`;
  }
  return d;
}

export default function FrameClock({ lang = 'pt' }) {
  const t = TEXT[lang];
  const [on, setOn] = useState(false);
  const [frames, setFrames] = useState(0);
  const pathRef = useRef(null);

  useEffect(() => {
    if (!on) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let frame = 0;
    const tick = (now) => {
      const seconds = Math.max(0, now - start) / 1000;
      setFrames(Math.floor(seconds * 60));
      if (!still) pathRef.current?.setAttribute('d', wavePath(seconds * 5, 38 * Math.min(1, seconds * 2)));
      frame = requestAnimationFrame(tick);
    };
    if (still) pathRef.current?.setAttribute('d', wavePath(0, 38));
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on]);

  const toggle = () => {
    if (on) pathRef.current?.setAttribute('d', wavePath(0, 0));
    setFrames(0);
    setOn(!on);
  };

  return (
    <figure className={on ? 'clock is-on' : 'clock'}>
      <svg viewBox={`0 0 ${WIDTH} 90`} aria-hidden="true">
        <path ref={pathRef} d={wavePath(0, 0)} />
      </svg>
      <div className="clock-row">
        <button type="button" onClick={toggle} aria-pressed={on}>
          {on ? t.turnOff : t.turnOn}
        </button>
        <span className="clock-frame">
          {frames.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR')} {frames === 1 ? t.one : t.many}
        </span>
      </div>
      <figcaption>{on ? t.running : t.waiting}</figcaption>
    </figure>
  );
}
