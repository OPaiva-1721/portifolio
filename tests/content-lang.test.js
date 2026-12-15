import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readContentFile, writeContentFile, CONTENT_PATH, CONTENT_PATH_EN } from '../api/_lib/github.js';
import { commitMessage } from '../src/admin/diff.js';

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  process.env.GITHUB_TOKEN = 'token-de-teste';
  process.env.GITHUB_REPO = 'dono/repo';
  process.env.GITHUB_BRANCH = 'main';
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_REPO;
  delete process.env.GITHUB_BRANCH;
});

describe('conteúdo por idioma', () => {
  it('lê o arquivo em inglês quando pedido', async () => {
    const encoded = Buffer.from('{}').toString('base64');
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { content: encoded, sha: 's' }));
    vi.stubGlobal('fetch', fetchMock);

    await readContentFile({ lang: 'en' });

    expect(fetchMock.mock.calls[0][0]).toBe(`https://api.github.com/repos/dono/repo/contents/${CONTENT_PATH_EN}?ref=main`);
  });

  it('continua lendo o português por padrão', async () => {
    const encoded = Buffer.from('{}').toString('base64');
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { content: encoded, sha: 's' }));
    vi.stubGlobal('fetch', fetchMock);

    await readContentFile();

    expect(fetchMock.mock.calls[0][0]).toContain(CONTENT_PATH);
  });

  it('grava o arquivo em inglês quando pedido', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(200, { commit: { sha: 'c', html_url: 'https://github.com/x' } }));
    vi.stubGlobal('fetch', fetchMock);

    await writeContentFile({ content: {}, sha: 'v', message: 'm', lang: 'en' });

    expect(fetchMock.mock.calls[0][0]).toBe(`https://api.github.com/repos/dono/repo/contents/${CONTENT_PATH_EN}`);
  });

  it('marca o commit do inglês', () => {
    expect(commitMessage(['bio'], 'en')).toBe('content(en): atualiza bio');
    expect(commitMessage(['bio'])).toBe('content: atualiza bio');
  });
});
