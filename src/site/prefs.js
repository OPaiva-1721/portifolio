import { useCallback, useEffect, useState } from 'react';

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* sem storage: a escolha vale só nesta visita */
  }
}

export function saveLang(lang) {
  write('lang', lang);
}

// Idioma: escolha salva > idioma do navegador (pt-* fica em português, resto em inglês).
export function useLang() {
  const [lang, setLang] = useState(() => {
    const saved = read('lang');
    if (saved === 'pt' || saved === 'en') return saved;
    return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  const toggle = useCallback(() => {
    setLang((current) => {
      const next = current === 'pt' ? 'en' : 'pt';
      saveLang(next);
      return next;
    });
  }, []);

  return [lang, toggle];
}
