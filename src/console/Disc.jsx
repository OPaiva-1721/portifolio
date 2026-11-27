import { useId } from 'react';
import { DRIVE_COLORS } from './util.js';

// Disco desenhado em CSS (base espelhada) + SVG (rótulo com o título em arco).
export default function Disc({ title, serial, drive, className = '', style }) {
  const id = useId().replace(/:/g, '');
  const color = DRIVE_COLORS[drive] ?? 'var(--c-prata)';

  return (
    <span className={`disc disc-${drive} ${className}`} style={{ '--disc-color': color, ...style }} aria-hidden="true">
      <span className="disc-mirror" />
      <svg className="disc-label" viewBox="0 0 200 200">
        <defs>
          <path id={`arc-top-${id}`} d="M 30 100 A 70 70 0 0 1 170 100" />
          <path id={`arc-bottom-${id}`} d="M 38 100 A 62 62 0 0 0 162 100" />
        </defs>
        <circle cx="100" cy="100" r="84" className="disc-label-fill" />
        <circle cx="100" cy="100" r="84" className="disc-label-art" />
        <text className="disc-title">
          <textPath href={`#arc-top-${id}`} startOffset="50%" textAnchor="middle">
            {title}
          </textPath>
        </text>
        <text className="disc-serial">
          <textPath href={`#arc-bottom-${id}`} startOffset="50%" textAnchor="middle">
            {serial}
          </textPath>
        </text>
        <circle cx="100" cy="100" r="30" className="disc-hub" />
        <circle cx="100" cy="100" r="13" className="disc-hole" />
      </svg>
    </span>
  );
}
