import { useRef, useState } from 'react';
import Disc from './Disc.jsx';
import useRepoStats from './useRepoStats.js';
import { drives, relativeTime, spellCount, totalDiscs } from './util.js';

function moveFocus(event, count, current, onMove) {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = null;
  if (event.key in keys) next = (current + keys[event.key] + count) % count;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = count - 1;
  if (next === null) return;
  event.preventDefault();
  onMove(next);
}

function DiscDetail({ disc, spinKey }) {
  const stats = useRepoStats(disc.href);

  return (
    <article className="disc-detail" aria-live="polite">
      <div className="disc-detail-art">
        <Disc title={disc.name.toUpperCase()} serial={disc.serial} drive={disc.drive} className="disc-inserted" key={spinKey} />
      </div>
      <div className="disc-detail-body">
        <p className="disc-detail-serial">
          <span>{disc.serial}</span>
          <span>{disc.year}</span>
          <span className="status-chip">{disc.status}</span>
        </p>
        <h3>{disc.name}</h3>
        <p className="disc-detail-desc">{disc.description}</p>
        <h4>Requisitos</h4>
        <ul className="chip-list">
          {disc.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {stats ? (
          <p className="disc-detail-live">
            <span className="led led-live" aria-hidden="true" />
            Último save no GitHub {relativeTime(stats.pushedAt)}
            {stats.stars > 0 ? `, ${stats.stars} ${stats.stars === 1 ? 'estrela' : 'estrelas'}` : ''}
          </p>
        ) : null}
        <a className="btn-start btn-play" href={disc.href} target="_blank" rel="noopener noreferrer">
          Abrir no GitHub
        </a>
      </div>
    </article>
  );
}

export default function Biblioteca() {
  const [driveIndex, setDriveIndex] = useState(0);
  const [discIndex, setDiscIndex] = useState(0);
  const [spinKey, setSpinKey] = useState(0);
  const tabRefs = useRef([]);
  const discRefs = useRef([]);

  const drive = drives[driveIndex];
  const disc = drive.discs[discIndex] ?? drive.discs[0];

  const selectDrive = (index) => {
    setDriveIndex(index);
    setDiscIndex(0);
    setSpinKey((k) => k + 1);
  };

  const selectDisc = (index) => {
    if (index === discIndex) return;
    setDiscIndex(index);
    setSpinKey((k) => k + 1);
  };

  return (
    <section id="biblioteca" className="panel-section library" aria-labelledby="biblioteca-title">
      <header className="section-head">
        <h2 id="biblioteca-title">Biblioteca</h2>
        <p>
          {spellCount(totalDiscs).replace(/^./, (c) => c.toUpperCase())} projetos em {spellCount(drives.length)} unidades.
          Setas trocam de disco; cada um abre o repositório no GitHub.
        </p>
      </header>

      <div className="drive-tabs" role="tablist" aria-label="Unidades">
        {drives.map((item, index) => (
          <button
            type="button"
            role="tab"
            id={`drive-tab-${item.id}`}
            aria-selected={index === driveIndex}
            aria-controls="drive-panel"
            tabIndex={index === driveIndex ? 0 : -1}
            className={`drive-tab drive-${item.id}`}
            key={item.id}
            ref={(el) => (tabRefs.current[index] = el)}
            onClick={() => selectDrive(index)}
            onKeyDown={(event) =>
              moveFocus(event, drives.length, driveIndex, (next) => {
                selectDrive(next);
                tabRefs.current[next]?.focus();
              })
            }
          >
            <span className="drive-letter">{item.letter}</span>
            <span className="drive-name">{item.label}</span>
            <span className="drive-count">
              {item.discs.length} {item.discs.length === 1 ? 'disco' : 'discos'}
            </span>
          </button>
        ))}
      </div>

      <div className="drive-panel" id="drive-panel" role="tabpanel" aria-labelledby={`drive-tab-${drive.id}`}>
        <div className="disc-shelf" role="listbox" aria-label={`Discos da unidade ${drive.letter}`} aria-orientation="vertical">
          {drive.discs.map((item, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === discIndex}
              tabIndex={index === discIndex ? 0 : -1}
              className="shelf-item"
              key={item.id}
              ref={(el) => (discRefs.current[index] = el)}
              onClick={() => selectDisc(index)}
              onKeyDown={(event) =>
                moveFocus(event, drive.discs.length, discIndex, (next) => {
                  selectDisc(next);
                  discRefs.current[next]?.focus();
                })
              }
            >
              <Disc title={item.name.toUpperCase()} serial={item.serial} drive={item.drive} className="disc-thumb" />
              <span className="shelf-text">
                <span className="shelf-name">{item.name}</span>
                <span className="shelf-meta">{item.serial}</span>
              </span>
            </button>
          ))}
        </div>
        <DiscDetail disc={disc} spinKey={`${drive.id}-${spinKey}`} />
      </div>
    </section>
  );
}
