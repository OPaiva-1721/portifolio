import { useEffect, useState } from 'react';

const LINKS = [
  { href: '#biblioteca', label: 'Biblioteca' },
  { href: '#memory-card', label: 'Memory card' },
  { href: '#jogador-1', label: 'Jogador 1' },
  { href: '#jogador-2', label: 'Jogador 2' },
];

const formatTime = (date) =>
  date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export default function StatusBar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="statusbar">
      <a href="#inicio" className="statusbar-brand">
        PAIVA-1721
      </a>
      <nav className="statusbar-nav" aria-label="Seções">
        {LINKS.map((link) => (
          <a href={link.href} key={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="statusbar-meta">
        <time dateTime={now.toISOString()}>{formatTime(now)}</time>
        <span className="statusbar-player">
          <span className="led" aria-hidden="true" /> P1
        </span>
      </div>
    </header>
  );
}
