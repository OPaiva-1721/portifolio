import { bio, certifications, contact, education } from '../data/content.js';

const TrophyIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" />
  </svg>
);

export function JogadorUm() {
  const achievements = [
    ...education.map((item) => ({
      key: item.id,
      title: item.degree,
      detail: `${item.institution}, ${item.period}`,
      locked: /previs/i.test(item.period),
    })),
    ...certifications.map((item) => ({ key: item, title: item, detail: 'Certificação', locked: false })),
  ];

  return (
    <section id="jogador-1" className="panel-section player-one" aria-labelledby="p1-title">
      <header className="section-head">
        <h2 id="p1-title">Jogador 1</h2>
      </header>
      <div className="player-grid">
        <p className="player-bio">{bio.text}</p>
        <div className="player-loadout">
          <h3>Equipamento</h3>
          <ul className="chip-list chip-list-strong">
            {bio.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>Habilidades</h3>
          <ul className="chip-list">
            {bio.softSkills.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <h3 className="achievements-title">Conquistas</h3>
      <ul className="achievements">
        {achievements.map((item) => (
          <li className={`achievement${item.locked ? ' achievement-progress' : ''}`} key={item.key}>
            <TrophyIcon />
            <span className="achievement-text">
              <span className="achievement-name">{item.title}</span>
              <span className="achievement-detail">{item.locked ? `Em andamento. ${item.detail}` : item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JogadorDois() {
  const links = [
    { href: `mailto:${contact.email}`, label: 'Mandar e-mail', detail: contact.email, external: false },
    { href: contact.whatsapp, label: 'Chamar no WhatsApp', detail: 'Resposta mais rápida', external: true },
    { href: `https://github.com/${contact.github}`, label: 'Ver o GitHub', detail: `github.com/${contact.github}`, external: true },
    { href: '/#cv', label: 'Abrir currículo', detail: 'Versão para imprimir ou salvar em PDF', external: true },
  ];

  return (
    <section id="jogador-2" className="panel-section player-two" aria-labelledby="p2-title">
      <h2 id="p2-title" className="p2-title">
        Jogador 2,
        <br />
        aperte start
      </h2>
      <p className="p2-copy">
        Procuro vaga de estágio ou júnior em desenvolvimento de software. Se o seu time tem um controle sobrando, é só chamar.
      </p>
      <ul className="p2-links">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <span className="p2-link-label">{link.label}</span>
              <span className="p2-link-detail">{link.detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
