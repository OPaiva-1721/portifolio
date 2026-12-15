import { parsePost, readFileName, sortPosts } from './post.js';

const files = import.meta.glob('./posts/*.md', { eager: true, query: '?raw', import: 'default' });

const all = Object.entries(files).flatMap(([path, raw]) => {
  const info = readFileName(path.split('/').pop());
  return info ? [{ ...parsePost(info.slug, raw), lang: info.lang }] : [];
});

export const POSTS = {
  pt: sortPosts(all.filter((post) => post.lang === 'pt')),
  en: sortPosts(all.filter((post) => post.lang === 'en')),
};
