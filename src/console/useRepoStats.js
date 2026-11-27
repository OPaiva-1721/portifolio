import { useEffect, useState } from 'react';
import { repoFromHref } from './util.js';

const CACHE_PREFIX = 'paiva-1721:repo:';

function readCache(key) {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    /* armazenamento cheio ou bloqueado: segue sem cache */
  }
}

// Dados públicos do repositório (último push, estrelas). Falha em silêncio:
// sem rede ou com limite da API estourado, o painel só não mostra a linha.
export default function useRepoStats(href) {
  const repo = repoFromHref(href);
  const key = repo ? `${repo.owner}/${repo.repo}` : null;
  const [fetched, setFetched] = useState({});

  useEffect(() => {
    if (!key || readCache(key)) return undefined;
    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${key}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data) return;
        const next = { pushedAt: data.pushed_at, stars: data.stargazers_count };
        writeCache(key, next);
        setFetched((prev) => ({ ...prev, [key]: next }));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [key]);

  if (!key) return null;
  return fetched[key] ?? readCache(key);
}
