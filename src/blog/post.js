// Formato de um post. Usado pelo site, pelo painel, pela API e pelo build,
// então aqui não entra nada de navegador nem de Vite.
//
// Arquivo: src/blog/posts/<endereço>.md (português) e <endereço>.en.md (inglês),
// com título, resumo, data e desenho no topo, entre linhas de ---.

export const POSTS_DIR = 'src/blog/posts';

export const POST_SCENES = [
  ['naruto-storm-recomp', 'disco que vira pixel'],
  ['barberfoundation', 'poste de barbearia'],
  ['visao', 'pessoa e galho'],
  ['dwload', 'play em cascata'],
];

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LIMITS = { slug: 80, title: 120, summary: 240, body: 100000 };

export function postFileName(slug, lang = 'pt') {
  return lang === 'en' ? `${slug}.en.md` : `${slug}.md`;
}

// <endereço>.md ou <endereço>.en.md; qualquer outro nome não é post
export function readFileName(name) {
  const match = /^([a-z0-9-]+)(\.en)?\.md$/.exec(name);
  return match && SLUG.test(match[1]) ? { slug: match[1], lang: match[2] ? 'en' : 'pt' } : null;
}

export function postPath(lang, slug = '') {
  const base = lang === 'en' ? '/en/blog' : '/blog';
  return slug ? `${base}/${slug}` : base;
}

export function slugify(title) {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, LIMITS.slug)
    .replace(/^-+|-+$/g, '');
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function validatePost(post) {
  const errors = [];
  const text = (key) => (typeof post?.[key] === 'string' ? post[key].trim() : '');

  if (!SLUG.test(text('slug')) || text('slug').length > LIMITS.slug) {
    errors.push('Endereço: use só letras minúsculas, números e hífen.');
  }
  for (const [key, label] of [['title', 'Título'], ['summary', 'Resumo'], ['body', 'Texto']]) {
    if (!text(key)) errors.push(`${label}: falta preencher.`);
    else if (text(key).length > LIMITS[key]) errors.push(`${label}: passou de ${LIMITS[key]} caracteres.`);
  }
  if (!isDate(text('date'))) errors.push('Data: escolha uma data válida.');
  if (text('scene') && !POST_SCENES.some(([id]) => id === text('scene'))) {
    errors.push('Desenho: escolha um da lista.');
  }
  return errors;
}

export function serializePost({ title, summary, date, scene, body }) {
  const line = (value) => value.replace(/\s+/g, ' ').trim();
  const head = [`title: ${line(title)}`, `summary: ${line(summary)}`, `date: ${line(date)}`];
  if (scene) head.push(`scene: ${line(scene)}`);
  return `---\n${head.join('\n')}\n---\n\n${body.replace(/\r\n/g, '\n').trim()}\n`;
}

export function parsePost(slug, raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`Post sem cabeçalho: ${slug}`);
  const meta = Object.fromEntries(
    match[1].split(/\r?\n/).map((row) => {
      const at = row.indexOf(':');
      return [row.slice(0, at).trim(), row.slice(at + 1).trim()];
    }),
  );
  for (const key of ['title', 'summary', 'date']) {
    if (!meta[key]) throw new Error(`Post ${slug} sem "${key}"`);
  }
  const { title, summary, date, scene = '' } = meta;
  return { slug, title, summary, date, scene, body: match[2].replace(/\r\n/g, '\n').trim() };
}

export function readingMinutes(body) {
  const prose = body.replace(/```[\s\S]*?```/g, ' ').trim();
  return Math.max(1, Math.round(prose.split(/\s+/).length / 200));
}

export function sortPosts(posts) {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function formatDate(iso, lang = 'pt') {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
