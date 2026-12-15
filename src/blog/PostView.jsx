import Scene from '../site/Scene.jsx';
import Markdown from './Markdown.jsx';
import { formatDate, readingMinutes } from './post.js';
import { BLOG_TEXT } from './strings.js';

export function PostWhen({ post, lang }) {
  return (
    <p className="post-when">
      <time dateTime={post.date}>{formatDate(post.date, lang)}</time>, {readingMinutes(post.body)} {BLOG_TEXT[lang].minutes}
    </p>
  );
}

// O post como o leitor vê. O painel usa o mesmo componente na prévia.
export default function PostView({ post, lang }) {
  return (
    <article>
      <header className="post-head wrap">
        <div>
          <h1 className="post-title">{post.title}</h1>
          <p className="post-summary">{post.summary}</p>
          <PostWhen post={post} lang={lang} />
        </div>
        <Scene id={post.scene} />
      </header>
      <div className="prose">
        <Markdown source={post.body} lang={lang} />
      </div>
    </article>
  );
}
