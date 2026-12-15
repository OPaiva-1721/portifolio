import { useCallback, useEffect, useMemo, useState } from 'react';
import { changedSections } from './diff.js';

// rascunho separado por idioma (o do português mantém a chave antiga)
const storageKey = (lang) => (lang === 'en' ? 'portfolio-admin-draft-en' : 'portfolio-admin-draft');

function readStored(lang) {
  try {
    const raw = window.localStorage.getItem(storageKey(lang));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStored(lang, value) {
  try {
    window.localStorage.setItem(storageKey(lang), JSON.stringify(value));
  } catch {
    // Modo privado ou armazenamento cheio: o rascunho segue em memória.
  }
}

function clearStored(lang) {
  try {
    window.localStorage.removeItem(storageKey(lang));
  } catch {
    // Nada a fazer.
  }
}

// O rascunho guardado só é reaproveitado se corresponder ao mesmo sha que o
// servidor acabou de devolver. Se o conteúdo mudou no repositório, o rascunho
// antigo é descartado para não reescrever alterações que não estão à vista.
export default function useDraft(server, lang = 'pt') {
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    // Sincroniza o rascunho local com uma fonte externa (localStorage) sempre que o
    // `server` muda — mesmo padrão já usado em AdminApp.jsx para o fetch inicial.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!server) {
      setDraft(null);
      return;
    }
    const stored = readStored(lang);
    if (stored && stored.sha === server.sha) {
      setDraft(stored.content);
    } else {
      clearStored(lang);
      setDraft(structuredClone(server.content));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [server, lang]);

  useEffect(() => {
    if (server && draft) writeStored(lang, { sha: server.sha, content: draft });
  }, [server, draft, lang]);

  const setSection = useCallback((key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
  }, []);

  const changed = useMemo(
    () => (server && draft ? changedSections(server.content, draft) : []),
    [server, draft],
  );

  const discard = useCallback(() => {
    if (!server) return;
    clearStored(lang);
    setDraft(structuredClone(server.content));
  }, [server, lang]);

  return { draft, setSection, changed, discard };
}
