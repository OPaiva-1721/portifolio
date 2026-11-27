import { useCallback, useState } from 'react';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import BootScreen from './BootScreen.jsx';
import StatusBar from './StatusBar.jsx';
import TitleScreen from './TitleScreen.jsx';
import Biblioteca from './Biblioteca.jsx';
import MemoryCard from './MemoryCard.jsx';
import { JogadorDois, JogadorUm } from './Players.jsx';
import { BOOT_KEY, prefersReducedMotion } from './util.js';
import './console.css';

function alreadyBooted() {
  if (prefersReducedMotion()) return true;
  try {
    return sessionStorage.getItem(BOOT_KEY) === '1';
  } catch {
    return false;
  }
}

export default function ConsoleSite() {
  const [booted, setBooted] = useState(alreadyBooted);
  const [poweringOff, setPoweringOff] = useState(false);

  const finishBoot = useCallback(() => {
    try {
      sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      /* sem sessionStorage: só reinicia de novo na próxima visita */
    }
    setBooted(true);
  }, []);

  const powerOff = () => {
    const restart = () => {
      window.scrollTo(0, 0);
      setPoweringOff(false);
      if (!prefersReducedMotion()) setBooted(false);
    };
    if (prefersReducedMotion()) {
      restart();
      return;
    }
    setPoweringOff(true);
    window.setTimeout(restart, 650);
  };

  return (
    <div className={`console${poweringOff ? ' console-off' : ''}`}>
      {booted ? null : <BootScreen onDone={finishBoot} />}
      <a className="skip-link" href="#biblioteca">
        Pular para os projetos
      </a>
      <StatusBar />
      <main>
        <ErrorBoundary>
          <TitleScreen />
          <Biblioteca />
          <MemoryCard />
          <JogadorUm />
          <JogadorDois />
        </ErrorBoundary>
      </main>
      <footer className="console-footer">
        <p>Gabryel Paiva Neves, {new Date().getFullYear()}. Console fictício, projetos reais.</p>
        <button type="button" className="btn-power" onClick={powerOff}>
          <span className="power-glyph" aria-hidden="true" />
          Desligar e reiniciar
        </button>
      </footer>
    </div>
  );
}
