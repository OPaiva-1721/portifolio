// Plugin do Vite: depois do build, cria um HTML por post, com título, resumo e
// imagem próprios. Sem isso, WhatsApp, LinkedIn e buscadores veriam só a página inicial.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { POSTS_DIR, parsePost, postPath, readFileName, validatePost } from '../src/blog/post.js';
import { BLOG_TEXT } from '../src/blog/strings.js';

const SITE = 'https://portifolio-orcin-mu.vercel.app';
const NAME = 'Gabryel Paiva Neves';

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html mudou: não achei ${pattern}`);
  return html.replace(pattern, (_, before, after) => `${before}${escapeHtml(value)}${after}`);
}

const meta = (key) => new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(">)`);

export function pageHtml(shell, { title, description, url, image, lang, type = 'website', alternates = [] }) {
  let html = shell;
  html = swap(html, /(<html lang=")[^"]*(">)/, lang === 'en' ? 'en' : 'pt-BR');
  html = swap(html, /(<title>)[^<]*(<\/title>)/, title);
  for (const key of ['og:title', 'twitter:title']) html = swap(html, meta(key), title);
  for (const key of ['description', 'og:description', 'twitter:description']) html = swap(html, meta(key), description);
  for (const key of ['og:image', 'twitter:image']) html = swap(html, meta(key), image);
  html = swap(html, meta('og:type'), type);
  html = swap(html, meta('og:url'), url);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(">)/, url);
  const links = alternates.map(
    ([code, href]) => `<link rel="alternate" hreflang="${code === 'en' ? 'en' : 'pt-BR'}" href="${escapeHtml(href)}">\n`,
  );
  return html.replace('</head>', () => `${links.join('')}</head>`);
}

export function readPosts(root) {
  const dir = path.join(root, POSTS_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const info = readFileName(name);
    if (!info) return [];
    const post = parsePost(info.slug, readFileSync(path.join(dir, name), 'utf8'));
    const errors = validatePost(post);
    if (errors.length > 0) throw new Error(`${name}: ${errors.join(' ')}`);
    return [{ ...post, lang: info.lang }];
  });
}

function writePages({ root, outDir }) {
  const shell = readFileSync(path.join(outDir, 'index.html'), 'utf8');
  const posts = readPosts(root);
  const image = (scene) => {
    const file = `media/og-${scene}.jpg`;
    return `${SITE}/${scene && existsSync(path.join(outDir, file)) ? file : 'media/og.jpg'}`;
  };
  const write = (address, html) => {
    const dir = path.join(outDir, address);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'index.html'), html);
  };

  for (const lang of ['pt', 'en']) {
    write(
      postPath(lang),
      pageHtml(shell, {
        title: `Blog, ${NAME}`,
        description: BLOG_TEXT[lang].lede,
        url: SITE + postPath(lang),
        image: image(''),
        lang,
        alternates: ['pt', 'en'].map((code) => [code, SITE + postPath(code)]),
      }),
    );
  }

  for (const post of posts) {
    const versions = posts.filter((item) => item.slug === post.slug);
    write(
      postPath(post.lang, post.slug),
      pageHtml(shell, {
        title: post.title,
        description: post.summary,
        url: SITE + postPath(post.lang, post.slug),
        image: image(post.scene),
        lang: post.lang,
        type: 'article',
        alternates: versions.length > 1 ? versions.map((item) => [item.lang, SITE + postPath(item.lang, item.slug)]) : [],
      }),
    );
  }

  // endereço que não existe responde 404 de verdade, com a página do site
  writeFileSync(
    path.join(outDir, '404.html'),
    shell.replace('</head>', () => '<meta name="robots" content="noindex">\n</head>'),
  );

  const urls = ['/', postPath('pt'), postPath('en'), ...posts.map((post) => postPath(post.lang, post.slug))];
  writeFileSync(
    path.join(outDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url>\n    <loc>${SITE}${url}</loc>\n  </url>\n`)
      .join('')}</urlset>\n`,
  );
}

export default function blogPages() {
  let config;
  return {
    name: 'blog-pages',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      writePages({ root: config.root, outDir: path.resolve(config.root, config.build.outDir) });
    },
  };
}
