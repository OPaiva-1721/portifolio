import { useState } from 'react';
import { commits } from '../data/content.js';
import { spellCount } from './util.js';

const TOTAL_BLOCKS = 15;

// Ícone 5x5 espelhado gerado a partir do hash do commit: cada save tem o seu.
function SaveIcon({ hash }) {
  const bits = parseInt(hash, 16);
  const cells = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      if ((bits >> (row * 3 + col)) & 1) {
        cells.push([col, row]);
        if (col < 2) cells.push([4 - col, row]);
      }
    }
  }
  return (
    <svg className="save-icon" viewBox="0 0 5 5" aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect x={x} y={y} width="1" height="1" key={`${x}-${y}`} />
      ))}
    </svg>
  );
}

export default function MemoryCard() {
  const [selected, setSelected] = useState(0);
  const save = commits[selected];
  const freeBlocks = TOTAL_BLOCKS - commits.length - 1;

  return (
    <section id="memory-card" className="panel-section memory" aria-labelledby="memory-title">
      <header className="section-head">
        <h2 id="memory-title">Memory card</h2>
        <p>
          Cada save é um lugar onde trabalhei, do mais recente pro mais antigo.{' '}
          {spellCount(commits.length).replace(/^./, (c) => c.toUpperCase())} de {TOTAL_BLOCKS} blocos usados.
        </p>
      </header>

      <div className="memory-layout">
        <div className="memory-grid">
          {commits.map((commit, index) => (
            <button
              type="button"
              className="memory-block memory-used"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              key={commit.id}
            >
              <SaveIcon hash={commit.hash} />
              <span className="memory-name">{commit.scope}</span>
              {commit.tag ? <span className="memory-tag">{commit.tag}</span> : null}
            </button>
          ))}
          <a href="#jogador-2" className="memory-block memory-free">
            <span className="memory-plus" aria-hidden="true">+</span>
            <span className="memory-name">Bloco livre</span>
            <span className="memory-free-text">Seu time pode ser o próximo save</span>
          </a>
          {Array.from({ length: freeBlocks }, (_, index) => (
            <span className="memory-block memory-empty" aria-hidden="true" key={index} />
          ))}
        </div>

        <article className="save-detail" aria-live="polite">
          <p className="save-file">
            <SaveIcon hash={save.hash} />
            <span>{save.scope}</span>
            <span className="save-hash">{save.hash}</span>
          </p>
          {save.roles.map((role) => (
            <div className="save-role" key={role.role + role.date}>
              <h3>{role.role}</h3>
              <p className="save-date">{role.date}</p>
              <ul className="save-log">
                {role.additions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <ul className="chip-list">
                {role.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
