import { useEffect } from 'react';

// Nos projetos em destaque, o diagrama fica parado ao lado do texto e se monta
// peça por peça (caixa, seta, caixa…) conforme a rolagem passa pelo projeto.
// Voltando a rolagem, ele se desfaz na mesma ordem. As peças são os filhos
// diretos do <svg>, na ordem do DOM, que já é a ordem de leitura do diagrama.
// Usa atributos data-* (o React não mexe neles) e não faz nada para quem pede
// menos movimento: aí o diagrama aparece inteiro, como sem script.
export default function useDiagramBuild(rootRef, lang) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const cases = [...root.querySelectorAll('.case')]
      .map((article) => {
        const media = article.querySelector('.case-media');
        const svg = media?.querySelector('svg.diagram');
        if (!svg) return null;
        const pieces = [...svg.children].filter((el) => el.tagName.toLowerCase() !== 'defs');
        svg.setAttribute('data-build', '');
        return { article, media, pieces };
      })
      .filter(Boolean);

    // leitura barata (4 projetos), então roda direto no evento de rolagem
    const update = () => {
      const vh = window.innerHeight;
      for (const { article, media, pieces } of cases) {
        let progress;
        if (getComputedStyle(media).position === 'sticky') {
          // tela larga: o diagrama gruda ao lado; monta enquanto o texto do projeto passa
          // começa quando o projeto entra na tela e termina já com o diagrama grudado,
          // lá pelo meio do texto
          const rect = article.getBoundingClientRect();
          const start = vh * 0.7;
          const end = -Math.max(rect.height - media.offsetHeight, 0) * 0.6;
          progress = (start - rect.top) / Math.max(start - end, 1);
        } else {
          // tela estreita: o diagrama vem antes do texto; monta enquanto ele sobe pela tela
          const rect = media.getBoundingClientRect();
          progress = (vh * 0.92 - rect.top) / (vh * 0.5);
        }
        const shown = Math.ceil(Math.min(Math.max(progress, 0), 1) * pieces.length);
        pieces.forEach((piece, i) => {
          if (i < shown) piece.setAttribute('data-on', '');
          else piece.removeAttribute('data-on');
        });
      }
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cases.forEach(({ pieces }) => pieces.forEach((piece) => piece.removeAttribute('data-on')));
    };
  }, [rootRef, lang]);
}
