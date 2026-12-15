import { useCallback, useEffect, useState } from 'react';
import { changePost, fetchPosts, login } from './api.js';
import Field from './fields/Field.jsx';
import ReauthDialog from './ReauthDialog.jsx';
import PostView from '../blog/PostView.jsx';
import { POST_SCENES, postPath, slugify, validatePost } from '../blog/post.js';
import '../blog/blog.css';

// Rascunhos ficam só neste navegador: o repositório é público, e um rascunho
// gravado lá poderia ser lido por qualquer pessoa.
const storageKey = (lang) => `portfolio-admin-posts-${lang}`;
const FIELDS = ['slug', 'title', 'summary', 'date', 'scene', 'body'];

function readDrafts(lang) {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey(lang))) ?? {};
  } catch {
    return {};
  }
}

function writeDrafts(lang, drafts) {
  try {
    window.localStorage.setItem(storageKey(lang), JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}

function today() {
  const now = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

const same = (a, b) => FIELDS.every((key) => a[key] === b[key]);

// O AdminApp monta um painel por idioma (key={lang}), então `lang` não muda aqui.
export default function PostsPanel({ lang, onAnonymous }) {
  const [posts, setPosts] = useState(null);
  const [drafts, setDrafts] = useState(() => readDrafts(lang));
  const [openId, setOpenId] = useState(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [conflict, setConflict] = useState(false);
  const [result, setResult] = useState(null);
  const [reauth, setReauth] = useState(null); // ação que espera a senha
  const [reauthError, setReauthError] = useState(null);
  const [stored, setStored] = useState(true);

  const load = useCallback(async () => {
    try {
      const body = await fetchPosts(lang);
      setPosts(body.posts);
      return true;
    } catch (failure) {
      if (failure.code === 'unauthenticated') onAnonymous();
      else setError(failure.message);
      return false;
    }
  }, [lang, onAnonymous]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca ao montar, como no AdminApp
    load();
  }, [load]);

  function updateDrafts(next) {
    setDrafts(next);
    setStored(writeDrafts(lang, next));
  }

  function dropDraft(id) {
    const next = { ...drafts };
    delete next[id];
    updateDrafts(next);
  }

  const published = openId ? posts?.find((post) => post.slug === openId) : undefined;
  const post = openId ? (drafts[openId] ?? published) : null;

  function edit(changes) {
    const next = { ...post, ...changes };
    setError(null);
    setResult(null);
    if (published && same(next, published)) dropDraft(openId);
    else updateDrafts({ ...drafts, [openId]: next });
  }

  function create() {
    const id = `novo-${Date.now()}`;
    updateDrafts({ ...drafts, [id]: { isNew: true, slug: '', title: '', summary: '', date: today(), scene: '', body: '' } });
    open(id);
  }

  function open(id) {
    setOpenId(id);
    setPreview(false);
    setError(null);
    setConflict(false);
    setResult(null);
  }

  async function send(action) {
    const errors = action === 'save' ? validatePost(post) : [];
    if (errors.length > 0) {
      setError(errors.join(' '));
      return;
    }
    setBusy(true);
    setError(null);
    setConflict(false);
    try {
      const payload = Object.fromEntries(FIELDS.map((key) => [key, post[key]]));
      const commit = await changePost({
        action,
        lang,
        sha: post.isNew ? undefined : post.sha,
        post: action === 'remove' ? Object.fromEntries(FIELDS.map((key) => [key, published[key]])) : payload,
      });
      dropDraft(openId);
      setPosts(null);
      setOpenId(null);
      setResult({ ...commit, action, slug: post.slug });
      await load();
    } catch (failure) {
      if (failure.code === 'unauthenticated') {
        setReauth(action);
      } else {
        setConflict(failure.code === 'conflict');
        setError(
          failure.code === 'conflict'
            ? 'Este post mudou no repositório depois que o painel carregou. Copie o que quiser guardar antes de buscar a versão atual.'
            : failure.message,
        );
      }
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    const ok = window.confirm(
      `Tirar "${published.title}" do ar? O arquivo é apagado do repositório, mas continua no histórico do GitHub.`,
    );
    if (ok) send('remove');
  }

  async function takeCurrent() {
    if (!window.confirm('Descartar o seu rascunho deste post e carregar a versão do repositório?')) return;
    if (!(await load())) return;
    dropDraft(openId);
    setError(null);
    setConflict(false);
  }

  function discard() {
    if (!window.confirm('Descartar este rascunho? Não dá para desfazer.')) return;
    dropDraft(openId);
    if (post.isNew) setOpenId(null);
    setError(null);
  }

  async function handleReauth(password) {
    const action = reauth;
    setBusy(true);
    setReauthError(null);
    try {
      await login(password);
    } catch (failure) {
      setReauthError(failure.message);
      setBusy(false);
      return;
    }
    setReauth(null);
    await send(action);
  }

  const alert = error ? (
    <div className="admin-error" role="alert">
      <p>{error}</p>
      {conflict ? (
        <button className="admin-button" type="button" onClick={takeCurrent}>
          buscar versão atual
        </button>
      ) : null}
      {posts === null && !openId ? (
        <button
          className="admin-button"
          type="button"
          onClick={() => {
            setError(null);
            load();
          }}
        >
          tentar de novo
        </button>
      ) : null}
    </div>
  ) : null;

  if (!post) {
    const fresh = Object.entries(drafts).filter(([, draft]) => draft.isNew);
    return (
      <div className="admin-section">
        {alert}
        {result ? (
          <p className="admin-post-result" role="status">
            {result.action === 'remove' ? 'Post removido.' : 'Post publicado.'} O site atualiza em cerca de 1 min.{' '}
            <a href={result.commitUrl} target="_blank" rel="noopener noreferrer">
              ver no GitHub
            </a>
          </p>
        ) : null}
        <div>
          <button className="admin-button-primary" type="button" onClick={create} disabled={posts === null}>
            novo post
          </button>
        </div>
        {posts === null && !error ? <p className="mono">carregando posts…</p> : null}
        {posts?.length === 0 && fresh.length === 0 ? <p>Nenhum post neste idioma ainda.</p> : null}
        <ul className="admin-posts">
          {fresh.map(([id, draft]) => (
            <li key={id}>
              <button type="button" onClick={() => open(id)}>
                <span>{draft.title || 'Post sem título'}</span>
                <span className="admin-post-note">rascunho, só neste navegador</span>
              </button>
            </li>
          ))}
          {(posts ?? []).map((item) => (
            <li key={item.slug}>
              <button type="button" onClick={() => open(item.slug)}>
                <span>{drafts[item.slug]?.title || item.title}</span>
                <span className="admin-post-note">
                  {drafts[item.slug] ? 'publicado, com mudanças no rascunho' : `publicado, ${item.date}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const changed = Boolean(drafts[openId]);
  return (
    <div className="admin-section">
      <div className="admin-post-actions">
        <button className="admin-button" type="button" onClick={() => open(null)}>
          voltar para a lista
        </button>
        <button className="admin-button" type="button" onClick={() => setPreview(true)}>
          ver prévia
        </button>
        {changed ? (
          <button className="admin-button" type="button" onClick={discard} disabled={busy}>
            descartar rascunho
          </button>
        ) : null}
        {published ? (
          <button className="admin-button" type="button" onClick={remove} disabled={busy}>
            tirar do ar
          </button>
        ) : null}
        <button className="admin-button-primary" type="button" onClick={() => send('save')} disabled={busy || !changed}>
          {busy ? 'publicando…' : 'publicar'}
        </button>
      </div>
      {alert}
      {stored ? null : (
        <p className="admin-error" role="alert">
          Este navegador não deixou salvar o rascunho. Não feche a página antes de publicar.
        </p>
      )}

      <Field
        label="título"
        value={post.title}
        onChange={(title) => edit(post.isNew && post.slug === slugify(post.title) ? { title, slug: slugify(title) } : { title })}
      />
      {post.isNew ? (
        <Field
          label="endereço"
          value={post.slug}
          onChange={(slug) => edit({ slug })}
          hint={`${postPath(lang, post.slug || '…')}. Não muda depois de publicado. Para ligar a tradução, use o mesmo endereço nos dois idiomas.`}
        />
      ) : (
        <p className="admin-field-hint">Endereço: {postPath(lang, post.slug)}</p>
      )}
      <Field
        label="resumo"
        value={post.summary}
        onChange={(summary) => edit({ summary })}
        hint="Aparece na lista e quando alguém compartilha o link."
      />
      <Field label="data" type="date" value={post.date} onChange={(date) => edit({ date })} />
      <div className="admin-field">
        <label className="admin-field-label" htmlFor="post-scene">
          desenho
        </label>
        <select id="post-scene" className="admin-input" value={post.scene} onChange={(event) => edit({ scene: event.target.value })}>
          <option value="">sem desenho</option>
          {POST_SCENES.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="admin-post-body">
        <Field
          label="texto"
          multiline
          value={post.body}
          onChange={(body) => edit({ body })}
          hint="Markdown: ## subtítulo, **negrito**, [texto](link), - lista, ``` para código. O rascunho salva sozinho neste navegador."
        />
      </div>

      {preview ? (
        <div className="admin-preview" role="dialog" aria-modal="true" aria-label="Prévia do post">
          <div className="admin-preview-bar">
            <button className="admin-button" type="button" autoFocus onClick={() => setPreview(false)}>
              fechar prévia
            </button>
          </div>
          <div className="site blog">
            <main>
              <PostView post={post} lang={lang} />
            </main>
          </div>
        </div>
      ) : null}

      {reauth ? (
        <ReauthDialog onSubmit={handleReauth} onCancel={() => setReauth(null)} busy={busy} error={reauthError} />
      ) : null}
    </div>
  );
}
