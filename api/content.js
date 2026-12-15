import { LANGS, readContentFile } from './_lib/github.js';
import { methodNotAllowed, requireSession, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!requireSession(req, res)) return undefined;

  const lang = req.query?.lang ?? 'pt';
  if (!LANGS.includes(lang)) {
    return sendJson(res, 400, { error: 'invalid_request', message: 'Idioma inválido.' });
  }

  try {
    const { content, sha } = await readContentFile({ lang });
    return sendJson(res, 200, { content, sha });
  } catch (error) {
    console.error('content:', error.code, error.message);
    const status = error.code === 'unauthorized' ? 502 : 502;
    return sendJson(res, status, {
      error: error.code || 'unavailable',
      message: error.message || 'Não foi possível ler o conteúdo',
    });
  }
}
