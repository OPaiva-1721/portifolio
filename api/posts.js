import { LANGS, listPosts, removePost, writePost } from './_lib/github.js';
import { isJsonRequest, methodNotAllowed, requireSession, sendJson } from './_lib/http.js';
import { serializePost, validatePost } from '../src/blog/post.js';

function fail(res, error, fallback) {
  console.error('posts:', error.code, error.message);
  return sendJson(res, error.code === 'conflict' ? 409 : 502, {
    error: error.code || 'unavailable',
    message: error.code ? error.message : fallback,
  });
}

async function list(req, res) {
  const lang = req.query?.lang ?? 'pt';
  if (!LANGS.includes(lang)) {
    return sendJson(res, 400, { error: 'invalid_request', message: 'Idioma inválido.' });
  }
  try {
    return sendJson(res, 200, { posts: await listPosts({ lang }) });
  } catch (error) {
    return fail(res, error, 'Não foi possível ler os posts');
  }
}

// { action: 'save' | 'remove', lang, sha, post }. Sem sha, o post é novo.
async function change(req, res) {
  const { action, lang = 'pt', sha, post } = req.body ?? {};
  if (!LANGS.includes(lang) || !['save', 'remove'].includes(action)) {
    return sendJson(res, 400, { error: 'invalid_request', message: 'Pedido inválido.' });
  }
  if ((sha !== undefined && (typeof sha !== 'string' || sha === '')) || (action === 'remove' && !sha)) {
    return sendJson(res, 400, {
      error: 'invalid_request',
      message: 'Requisição sem a referência do arquivo. Recarregue o painel.',
    });
  }

  const errors = validatePost(post);
  if (errors.length > 0) {
    return sendJson(res, 422, { error: 'invalid_post', message: errors[0], details: errors });
  }

  const slug = post.slug.trim();
  const suffix = lang === 'en' ? ' (en)' : '';
  try {
    if (action === 'remove') {
      return sendJson(res, 200, await removePost({ slug, lang, sha, message: `content: remove post ${slug}${suffix}` }));
    }
    const verb = sha ? 'atualiza' : 'publica';
    const message = `content: ${verb} post ${slug}${suffix}`;
    return sendJson(res, 200, await writePost({ slug, lang, sha, raw: serializePost(post), message }));
  } catch (error) {
    if (error.code === 'conflict' && !sha) {
      return sendJson(res, 409, {
        error: 'slug_taken',
        message: 'Já existe um post com esse endereço. Escolha outro.',
      });
    }
    return fail(res, error, 'Não foi possível publicar o post');
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return methodNotAllowed(res, ['GET', 'POST']);
  if (req.method === 'POST' && !isJsonRequest(req)) {
    return sendJson(res, 415, { error: 'unsupported_media_type', message: 'Envie JSON' });
  }
  if (!requireSession(req, res)) return undefined;
  return req.method === 'GET' ? list(req, res) : change(req, res);
}
