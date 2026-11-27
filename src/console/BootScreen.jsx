import { useEffect, useRef, useState } from 'react';
import { bio, education } from '../data/content.js';
import { drives, spellCount } from './util.js';

const STEP_MS = 110;
const HOLD_MS = 650;
const EXIT_MS = 420;

function buildLines() {
  const course = education.find((item) => /previs/i.test(item.period)) ?? education[0];
  const lines = [
    { kind: 'brand', text: 'PAIVA-1721' },
    { kind: 'dim', text: 'BIOS v2026.11  (C) Gabryel Paiva Neves, Toledo PR' },
    { kind: 'gap' },
    { kind: 'row', label: 'Processador', value: `${course.degree}, ${course.institution}` },
    { kind: 'row', label: 'Memória', value: 'testando stack…' },
    ...bio.stack.map((item) => ({ kind: 'stack', text: item })),
    { kind: 'gap' },
    { kind: 'plain', text: 'Detectando unidades' },
    ...drives.map((drive) => ({
      kind: 'drive',
      letter: drive.letter,
      label: drive.label,
      count: `${spellCount(drive.discs.length)} ${drive.discs.length === 1 ? 'disco' : 'discos'}`,
    })),
    { kind: 'gap' },
    { kind: 'plain', text: 'Iniciando sistema…' },
  ];
  return lines;
}

const LINES = buildLines();

function Line({ line }) {
  switch (line.kind) {
    case 'brand':
      return <p className="boot-brand">{line.text}</p>;
    case 'dim':
      return <p className="boot-dim">{line.text}</p>;
    case 'gap':
      return <p className="boot-gap" aria-hidden="true" />;
    case 'row':
      return (
        <p>
          <span className="boot-label">{line.label}</span> {line.value}
        </p>
      );
    case 'stack':
      return (
        <p className="boot-stack">
          {line.text} <span className="boot-ok">ok</span>
        </p>
      );
    case 'drive':
      return (
        <p className="boot-drive">
          <span>Unidade {line.letter}</span>
          <span>{line.label}</span>
          <span className="boot-dim">{line.count}</span>
        </p>
      );
    default:
      return <p>{line.text}</p>;
  }
}

export default function BootScreen({ onDone }) {
  const lines = LINES;
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setShown(lines.length);
      setLeaving(true);
      window.setTimeout(onDone, EXIT_MS);
    };

    const timers = [];
    lines.forEach((_, index) => {
      timers.push(window.setTimeout(() => setShown(index + 1), STEP_MS * (index + 1)));
    });
    timers.push(window.setTimeout(finish, STEP_MS * lines.length + HOLD_MS));

    const skip = (event) => {
      if (event.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(event.key)) return;
      finish();
    };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    document.documentElement.classList.add('is-booting');

    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
      document.documentElement.classList.remove('is-booting');
    };
  }, [lines, onDone]);

  const stackLines = lines.filter((line) => line.kind === 'stack');
  const visible = lines.slice(0, shown);
  const firstStack = lines.findIndex((line) => line.kind === 'stack');

  return (
    <div className={`boot${leaving ? ' boot-leaving' : ''}`} role="presentation">
      <div className="boot-screen" aria-hidden="true">
        {visible.map((line, index) => {
          if (line.kind !== 'stack') return <Line line={line} key={index} />;
          // a stack vira uma grade compacta no lugar da primeira linha dela
          if (index !== firstStack) return null;
          return (
            <div className="boot-stack-grid" key="stack">
              {stackLines.slice(0, shown - firstStack).map((item) => (
                <Line line={item} key={item.text} />
              ))}
            </div>
          );
        })}
        <span className="boot-caret" />
      </div>
      <p className="boot-skip">Qualquer tecla ou toque pula a inicialização</p>
    </div>
  );
}
