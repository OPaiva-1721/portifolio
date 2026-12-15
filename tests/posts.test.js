import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import handler from '../api/posts.js';
import { COOKIE_NAME, createSessionToken } from '../api/_lib/session.js';
import { parsePost, readFileName, serializePost, slugify, validatePost } from '../src/blog/post.js';
import { pageHtml, readPosts } from '../scripts/blog-pages.js';

const post = {
  slug: 'meu-post',
  title: 'Meu post: a volta',
  summary: 'Um resumo.',
  date: '2026-12-15',
  scene: 'visao',
  body: 'Texto com acentuação.\n\n---\n\nFim.',
};

describe('formato do post', () => {
  it('lê de volta o que gravou, com dois-pontos no título e --- no texto', () => {
    expect(parsePost('meu-post', serializePost(post))).toEqual(post);
  });

  it('não deixa quebra de linha no título criar campo novo', () => {
    const raw = serializePost({ ...post, title: 'Oi\nscene: dwload' });
    expect(parsePost('meu-post', raw)).toMatchObject({ title: 'Oi scene: dwload', scene: 'visao' });
  });

  it('tira acento e pontuação do endereço', () => {
    expect(slugify('Como é que é? Ação & reação!')).toBe('como-e-que-e-acao-reacao');
  });

  it('separa os idiomas pelo nome do arquivo', () => {
    expect(readFileName('a-b.md')).toEqual({ slug: 'a-b', lang: 'pt' });
    expect(readFileName('a-b.en.md')).toEqual({ slug: 'a-b', lang: 'en' });
    expect(readFileName('LEIA-ME.txt')).toBeNull();
  });

  it.each([
    ['slug', '../../api/login'],
    ['slug', 'a/b'],
    ['title', '  '],
    ['date', '2026-02-31'],
    ['scene', 'inventada'],
    ['body', undefined],
  ])('recusa %s inválido', (key, value) => {
    expect(validatePost({ ...post, [key]: value })).toHaveLength(1);
  });

  it('todos os posts do repositório são válidos', () => {
    expect(readPosts(process.cwd()).length).toBeGreaterThan(0);
  });
});

describe('página do post', () => {
  const shell = readFileSync('index.html', 'utf8');
  const page = {
    title: 'A "volta" $& <b>',
    description: 'Resumo',
    url: 'https://x.test/blog/a',
    image: 'https://x.test/a.jpg',
    lang: 'en',
  };

  it('troca título, imagem e endereço, com o texto escapado', () => {
    const html = pageHtml(shell, page);
    expect(html).toContain('<title>A &quot;volta&quot; $&amp; &lt;b&gt;</title>');
    expect(html).toContain('<meta property="og:image" content="https://x.test/a.jpg">');
    expect(html).toContain('<link rel="canonical" href="https://x.test/blog/a">');
    expect(html).toContain('<html lang="en">');
  });

  it('avisa se o index.html mudar de forma', () => {
    expect(() => pageHtml('<html></html>', page)).toThrow('index.html mudou');
  });
});

describe('/api/posts', () => {
  const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
  const commit = { commit: { sha: 'c1', html_url: 'https://github.com/c1' } };

  async function call({ method = 'POST', body, query = {}, session = true, type = 'application/json' }) {
    const headers = { 'content-type': type };
    if (session) headers.cookie = `${COOKIE_NAME}=${createSessionToken('segredo')}`;
    const out = { headers: {} };
    const res = {
      setHeader: (key, value) => (out.headers[key] = value),
      status: (code) => {
        out.status = code;
        return res;
      },
      json: (data) => (out.body = data),
    };
    await handler({ method, headers, query, body }, res);
    return out;
  }

  beforeEach(() => {
    vi.stubEnv('GITHUB_TOKEN', 'token-de-teste');
    vi.stubEnv('GITHUB_REPO', 'dono/repo');
    vi.stubEnv('GITHUB_BRANCH', 'main');
    vi.stubEnv('SESSION_SECRET', 'segredo');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function stubFetch(...replies) {
    const mock = vi.fn();
    replies.forEach((item) => mock.mockResolvedValueOnce(item));
    vi.stubGlobal('fetch', mock);
    return mock;
  }

  it('sem sessão não lê nem grava', async () => {
    const mock = stubFetch();
    expect((await call({ method: 'GET', session: false })).status).toBe(401);
    expect((await call({ body: { action: 'save', post }, session: false })).status).toBe(401);
    expect(mock).not.toHaveBeenCalled();
  });

  it('recusa formulário de fora (não JSON)', async () => {
    expect((await call({ body: {}, type: 'text/plain' })).status).toBe(415);
  });

  it('lista só os posts do idioma pedido', async () => {
    stubFetch(
      reply(200, [
        { name: 'meu-post.md', path: 'src/blog/posts/meu-post.md' },
        { name: 'meu-post.en.md', path: 'src/blog/posts/meu-post.en.md' },
      ]),
      reply(200, { sha: 's1', content: Buffer.from(serializePost(post)).toString('base64') }),
    );
    const { status, body } = await call({ method: 'GET' });
    expect(status).toBe(200);
    expect(body.posts).toEqual([{ ...post, sha: 's1' }]);
  });

  it('pasta que ainda não existe vira lista vazia', async () => {
    stubFetch(reply(404, {}));
    expect((await call({ method: 'GET' })).body).toEqual({ posts: [] });
  });

  it('publica post novo no arquivo certo', async () => {
    const mock = stubFetch(reply(201, commit));
    const { status, body } = await call({ body: { action: 'save', lang: 'en', post } });
    expect(status).toBe(200);
    expect(body.commitSha).toBe('c1');
    const [url, options] = mock.mock.calls[0];
    expect(url).toBe('https://api.github.com/repos/dono/repo/contents/src/blog/posts/meu-post.en.md');
    const sent = JSON.parse(options.body);
    expect(sent).not.toHaveProperty('sha');
    expect(sent.message).toBe('content: publica post meu-post (en)');
    expect(parsePost('meu-post', Buffer.from(sent.content, 'base64').toString('utf8'))).toEqual(post);
  });

  it('endereço repetido avisa em vez de sobrescrever', async () => {
    stubFetch(reply(422, {}));
    expect(await call({ body: { action: 'save', post } })).toMatchObject({ status: 409, body: { error: 'slug_taken' } });
  });

  it('versão antiga dá conflito', async () => {
    stubFetch(reply(409, {}));
    expect(await call({ body: { action: 'save', sha: 'velho', post } })).toMatchObject({
      status: 409,
      body: { error: 'conflict' },
    });
  });

  it('remove só com a referência do arquivo', async () => {
    const mock = stubFetch(reply(200, commit));
    expect((await call({ body: { action: 'remove', post } })).status).toBe(400);
    expect((await call({ body: { action: 'remove', sha: 's1', post } })).status).toBe(200);
    expect(mock).toHaveBeenCalledTimes(1);
    expect(mock.mock.calls[0][1].method).toBe('DELETE');
  });

  it('endereço que sai da pasta não chega no GitHub', async () => {
    const mock = stubFetch();
    const { status } = await call({ body: { action: 'save', post: { ...post, slug: '../../api/login' } } });
    expect(status).toBe(422);
    expect(mock).not.toHaveBeenCalled();
  });
});
