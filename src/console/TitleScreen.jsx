import { useEffect, useRef } from 'react';
import { bio } from '../data/content.js';
import Disc from './Disc.jsx';
import { prefersReducedMotion } from './util.js';

function pressStart() {
  const target = document.getElementById('biblioteca');
  if (!target) return;
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  // leva o foco pra aba ativa, pra quem navega por teclado continuar dali
  window.setTimeout(() => target.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }), 400);
}

export default function TitleScreen() {
  const heroRef = useRef(null);

  // Enter na tela de título funciona como o botão start
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Enter') return;
      if (document.documentElement.classList.contains('is-booting')) return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      if (window.scrollY > window.innerHeight * 0.5) return;
      pressStart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // o brilho do disco acompanha o ponteiro
  const onPointerMove = (event) => {
    if (prefersReducedMotion()) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    heroRef.current.style.setProperty('--sheen', `${Math.round((x * 0.7 + y * 0.3) * 360)}deg`);
  };

  return (
    <section id="inicio" className="title-screen" ref={heroRef} onPointerMove={onPointerMove}>
      <div className="title-copy">
        <h1 className="title-name">
          <span>Gabryel</span>
          <span>Paiva Neves</span>
        </h1>
        <p className="title-role">Recompilação de jogos, automação com IA e apps de ponta a ponta</p>
        <p className="title-tagline">{bio.tagline}</p>
        <div className="title-actions">
          <button type="button" className="btn-start" onClick={pressStart}>
            <span className="led" aria-hidden="true" />
            Aperte start
          </button>
          <a href="/#cv" className="btn-quiet" target="_blank" rel="noopener noreferrer">
            Abrir currículo
          </a>
        </div>
        <p className="title-hint">
          <kbd>Enter</kbd> também funciona
        </p>
      </div>
      <div className="title-tray" aria-hidden="true">
        <Disc title="GABRYEL PAIVA NEVES" serial="PVA-0001  DISCO DO SISTEMA" drive="system" className="disc-hero" />
      </div>
    </section>
  );
}
