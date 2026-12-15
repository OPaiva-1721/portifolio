// Único ponto do sistema que fala com o GitHub. O token vive aqui e não sai daqui.

import { POSTS_DIR, parsePost, postFileName, readFileName, sortPosts } from '../../src/blog/post.js';

const API_BASE = 'https://api.github.com';
export const CONTENT_PATH = 'src/data/content.json';
export const CONTENT_PATH_EN = 'src/data/content.en.json';
export const LANGS = ['pt', 'en'];

export function contentPath(lang = 'pt') {
  return lang === 'en' ? CONTENT_PATH_EN : CONTENT_PATH;
}

export class GitHubError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = 'GitHubError';
    this.code = code;
    this.status = status;
  }
}

function config() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GitHubError('not_configured', 'GITHUB_TOKEN não está configurado no servidor');
  }
  return {
    token,
    repo: process.env.GITHUB_REPO || 'OPaiva-1721/portifolio',
    branch: process.env.GITHUB_BRANCH || 'main',
  };
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
    'User-Agent': 'portifolio-admin',
  };
}

function classify(status, path = CONTENT_PATH) {
  if (status === 401 || status === 403) {
    return new GitHubError(
      'unauthorized',
      'O token do GitHub expirou ou perdeu a permissão de escrita neste repositório',
      status,
    );
  }
  if (status === 409 || status === 422) {
    return new GitHubError(
      'conflict',
      'O conteúdo no repositório mudou desde que o painel carregou',
      status,
    );
  }
  if (status === 404) {
    return new GitHubError('not_configured', `Arquivo ${path} não encontrado no repositório`, status);
  }
  return new GitHubError('unavailable', 'O GitHub respondeu com erro. Tente de novo em instantes', status);
}

async function request(url, options, token, path) {
  let response;
  try {
    response = await fetch(url, { ...options, headers: headers(token) });
  } catch {
    throw new GitHubError('unavailable', 'Não foi possível falar com o GitHub');
  }
  if (!response.ok) throw classify(response.status, path);
  return response.json();
}

export async function readContentFile({ lang = 'pt' } = {}) {
  const { token, repo, branch } = config();
  const path = contentPath(lang);
  const url = `${API_BASE}/repos/${repo}/contents/${path}?ref=${branch}`;
  const body = await request(url, { method: 'GET' }, token, path);

  let content;
  try {
    content = JSON.parse(Buffer.from(body.content, 'base64').toString('utf8'));
  } catch {
    throw new GitHubError('invalid_json', `${path} no repositório não é JSON válido`);
  }

  return { content, sha: body.sha };
}

export async function writeContentFile({ content, sha, message, lang = 'pt' }) {
  const { token, repo, branch } = config();
  const path = contentPath(lang);
  const url = `${API_BASE}/repos/${repo}/contents/${path}`;
  const encoded = Buffer.from(`${JSON.stringify(content, null, 2)}\n`, 'utf8').toString('base64');

  const body = await request(
    url,
    { method: 'PUT', body: JSON.stringify({ message, content: encoded, sha, branch }) },
    token,
    path,
  );

  return { commitSha: body.commit.sha, commitUrl: body.commit.html_url };
}

// ---------- posts do blog ----------

export async function listPosts({ lang = 'pt' } = {}) {
  const { token, repo, branch } = config();
  const url = (path) => `${API_BASE}/repos/${repo}/contents/${path}?ref=${branch}`;

  let files;
  try {
    files = await request(url(POSTS_DIR), { method: 'GET' }, token, POSTS_DIR);
  } catch (error) {
    if (error.status === 404) return []; // ainda não há nenhum post
    throw error;
  }

  const wanted = files
    .map((file) => ({ path: file.path, info: readFileName(file.name) }))
    .filter(({ info }) => info?.lang === lang);

  const posts = await Promise.all(
    wanted.map(async ({ path, info }) => {
      const body = await request(url(path), { method: 'GET' }, token, path);
      try {
        return { ...parsePost(info.slug, Buffer.from(body.content, 'base64').toString('utf8')), sha: body.sha };
      } catch (error) {
        throw new GitHubError('invalid_post', error.message);
      }
    }),
  );
  return sortPosts(posts);
}

async function changePost(method, { slug, lang, sha, message, raw }) {
  const { token, repo, branch } = config();
  const path = `${POSTS_DIR}/${postFileName(slug, lang)}`;
  const payload = { message, sha, branch };
  if (raw !== undefined) payload.content = Buffer.from(raw, 'utf8').toString('base64');
  const body = await request(
    `${API_BASE}/repos/${repo}/contents/${path}`,
    { method, body: JSON.stringify(payload) },
    token,
    path,
  );
  return { commitSha: body.commit.sha, commitUrl: body.commit.html_url };
}

export function writePost(args) {
  return changePost('PUT', args);
}

export function removePost({ slug, lang, sha, message }) {
  return changePost('DELETE', { slug, lang, sha, message });
}
