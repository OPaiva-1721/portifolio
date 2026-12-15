import { Fragment } from 'react';
import { Lexer } from 'marked';
import FrameClock from './FrameClock.jsx';

// Transforma o Markdown em elementos React (nada de HTML solto na página).
// Um bloco de código com o nome de uma peça, como ```relogio, vira a peça.
const PIECES = { relogio: FrameClock };

const CODE = /(\/\/.*|#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|for|in|return|if|else|const|let|function|import|from|class|int|void|static|while)\b|\b(0x[\da-fA-F]+|\d+)\b/g;
const KINDS = ['', 'c-note', 'c-text', 'c-word', 'c-num'];

function colorize(code) {
  const out = [];
  let last = 0;
  for (const match of code.matchAll(CODE)) {
    const kind = KINDS[match.findIndex((group, i) => i > 0 && group !== undefined)];
    out.push(code.slice(last, match.index), <span key={match.index} className={kind}>{match[0]}</span>);
    last = match.index + match[0].length;
  }
  out.push(code.slice(last));
  return out;
}

// o marked devolve &amp; e afins já escapados em texto; o React escapa de novo
const plain = (text) =>
  text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function safeHref(href) {
  return /^(https?:|mailto:|\/|#)/.test(href) ? href : undefined;
}

function Inline({ tokens }) {
  return tokens.map((token, i) => {
    switch (token.type) {
      case 'strong':
        return <strong key={i}><Inline tokens={token.tokens} /></strong>;
      case 'em':
        return <em key={i}><Inline tokens={token.tokens} /></em>;
      case 'codespan':
        return <code key={i}>{plain(token.text)}</code>;
      case 'br':
        return <br key={i} />;
      case 'link':
        return <a key={i} className="u" href={safeHref(token.href)}><Inline tokens={token.tokens} /></a>;
      case 'image':
        return <img key={i} src={safeHref(token.href)} alt={token.text} loading="lazy" decoding="async" />;
      default:
        return token.tokens ? <Inline key={i} tokens={token.tokens} /> : <Fragment key={i}>{plain(token.text ?? token.raw)}</Fragment>;
    }
  });
}

function Block({ token, lang }) {
  switch (token.type) {
    case 'heading':
      return token.depth <= 2 ? <h2><Inline tokens={token.tokens} /></h2> : <h3><Inline tokens={token.tokens} /></h3>;
    case 'paragraph':
      return <p><Inline tokens={token.tokens} /></p>;
    case 'text':
      return <Inline tokens={token.tokens ?? [token]} />;
    case 'code': {
      const Piece = PIECES[token.lang];
      return Piece ? <Piece lang={lang} /> : <pre tabIndex={0}><code>{colorize(token.text)}</code></pre>;
    }
    case 'blockquote':
      return <blockquote><Blocks tokens={token.tokens} lang={lang} /></blockquote>;
    case 'list': {
      const List = token.ordered ? 'ol' : 'ul';
      return <List>{token.items.map((item, i) => <li key={i}><Blocks tokens={item.tokens} lang={lang} /></li>)}</List>;
    }
    case 'hr':
      return <hr />;
    default:
      return null;
  }
}

function Blocks({ tokens, lang }) {
  return tokens.map((token, i) => <Block key={i} token={token} lang={lang} />);
}

export default function Markdown({ source, lang }) {
  return <Blocks tokens={Lexer.lex(source)} lang={lang} />;
}
