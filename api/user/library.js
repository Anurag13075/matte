import { getSessionEmail, readBody, saveUserLibrary, sendJson } from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  const email = getSessionEmail(req);
  if (!email) {
    return sendJson(res, 401, { error: 'Not signed in.' });
  }
  try {
    const body = await readBody(req);
    const { user, persisted } = await saveUserLibrary(email, {
      favorites: body.favorites,
      myScreens: body.myScreens,
    });
    return sendJson(res, 200, {
      ok: true,
      persisted,
      favorites: user.favorites,
      myScreens: user.myScreens,
    });
  } catch (err) {
    console.error('[MATTE API /user/library]', err);
    return sendJson(res, 500, { error: 'Failed to save library.' });
  }
}
