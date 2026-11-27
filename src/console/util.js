import { DRIVES } from '../data/schema.js';
import { projects } from '../data/content.js';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const BOOT_KEY = 'paiva-1721:booted';

export const DRIVE_COLORS = {
  recomp: 'var(--d-recomp)',
  ia: 'var(--d-ia)',
  apps: 'var(--d-apps)',
};

// Discos agrupados por unidade, com número de série estável derivado da posição.
export const drives = DRIVES.map((drive) => {
  const discs = projects
    .filter((project) => project.drive === drive.id)
    .map((project, index) => ({
      ...project,
      serial: `PVA-${drive.letter}${String(index + 1).padStart(3, '0')}`,
    }));
  return { ...drive, discs };
});

export const totalDiscs = drives.reduce((sum, drive) => sum + drive.discs.length, 0);

const NUMBER_WORDS = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
export const spellCount = (n) => NUMBER_WORDS[n] ?? String(n);

// "github.com/dono/repo" → { owner, repo }; organização sozinha → null
export function repoFromHref(href) {
  const match = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/.exec(href ?? '');
  return match ? { owner: match[1], repo: match[2] } : null;
}

const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
const UNITS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

export function relativeTime(iso) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return 'agora';
}
