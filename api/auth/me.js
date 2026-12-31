import {
  getSessionEmail,
  getStats,
  getStorageMode,
  getUser,
  RESEND_API_KEY,
  sendJson,
} from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  try {
    const email = getSessionEmail(req);
    const stats = await getStats();
    if (!email) {
      return sendJson(res, 200, {
        authenticated: false,
        emailConfigured: Boolean(RESEND_API_KEY),
        storageMode: getStorageMode(),
        user: null,
        stats,
      });
    }
    const user = await getUser(email);
    return sendJson(res, 200, {
      authenticated: true,
      emailConfigured: Boolean(RESEND_API_KEY),
      storageMode: getStorageMode(),
      user: {
        email: user.email,
        createdAt: user.createdAt,
        favorites: user.favorites || [],
        myScreens: user.myScreens || [],
        downloadCount: user.downloadCount || 0,
      },
      stats,
    });
  } catch (err) {
    console.error('[MATTE API /auth/me]', err);
    return sendJson(res, 500, { error: 'Failed to load session.' });
  }
}
