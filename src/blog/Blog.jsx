import { useEffect } from 'react';
import { contentByLang } from '../data/content.js';
import Sea from '../site/Sea.jsx';
import Scene from '../site/Scene.jsx';
import { saveLang } from '../site/prefs.js';
import PostView, { PostWhen } from './PostView.jsx';
import { postPath } from './post.js';
import { POSTS } from './posts.js';
import { BLOG_TEXT } from './strings.js';
import '../site/site.css';
import './blog.css';

const NAME = 'Gabryel Paiva Neves';

// `slug` leva a troca de idioma para o mesmo post; sem tradução, o link não aparece.
function Shell({ lang, title, back, slug = '', children }) {
  const other = lang === 'pt' ? 'en' : 'pt';
  const translated = !slug || POSTS[other].some((post) => post.slug === slug);

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  }, [title, lang]);

  return (
    <div className="site blog">
      <Sea />
      <header className="blog-bar wrap">
        <a className="u" href={back.href}>
          {back.label}
        </a>
        {translated ? (
          <a
            className="u"
            href={postPath(other, slug)}
            hrefLang={other}
            lang={other === 'en' ? 'en' : 'pt-BR'}
            onClick={() => saveLang(other)}
          >
            {BLOG_TEXT[lang].other}
          </a>
        ) : null}
      </header>
      <main>{children}</main>
    </div>
  );
}

function PostList({ lang }) {
  const t = BLOG_TEXT[lang];
  return (
    <Shell lang={lang} title={`Blog, ${NAME}`} back={{ href: '/', label: NAME }}>
      <div className="wrap">
        <h1 className="block-title">Blog</h1>
        <p className="blog-lede">{POSTS[lang].length > 0 ? t.lede : t.empty}</p>
        {POSTS[lang].map((post) => (
          <article className="entry" key={post.slug}>
            <Scene id={post.scene} />
            <div>
              <h2 className="entry-title">
                <a href={postPath(lang, post.slug)}>{post.title}</a>
              </h2>
              <p className="entry-summary">{post.summary}</p>
              <PostWhen post={post} lang={lang} />
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

function Post({ post, lang }) {
  const t = BLOG_TEXT[lang];
  return (
    <Shell lang={lang} title={`${post.title}, ${NAME}`} back={{ href: postPath(lang), label: t.all }} slug={post.slug}>
      <PostView post={post} lang={lang} />
      <footer className="post-end">
        <p>{t.question}</p>
        <a className="u" href={contentByLang[lang].contact.whatsapp}>
          {t.talk}
        </a>
      </footer>
    </Shell>
  );
}

function NotFound({ lang }) {
  const t = BLOG_TEXT[lang];
  return (
    <Shell lang={lang} title={t.missing} back={{ href: postPath(lang), label: t.all }}>
      <div className="wrap">
        <h1 className="block-title">{t.missing}</h1>
        <p className="blog-lede">{t.missingText}</p>
      </div>
    </Shell>
  );
}

export default function Blog({ path }) {
  const lang = path.startsWith('/en/') ? 'en' : 'pt';
  const slug = path.replace(/^(\/en)?\/blog\/?/, '').replace(/\/$/, '');
  if (!slug) return <PostList lang={lang} />;
  const post = POSTS[lang].find((item) => item.slug === slug);
  return post ? <Post post={post} lang={lang} /> : <NotFound lang={lang} />;
}
