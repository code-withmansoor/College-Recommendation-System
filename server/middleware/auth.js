const { supabaseAnon, supabaseAdmin } = require('../config/supabase');

/**
 * requireAuth
 * Verifies the Supabase access token sent as "Authorization: Bearer <token>".
 * Never trusts a role sent from the browser — the role is always re-fetched
 * from the `profiles` table on the server.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Missing or invalid Authorization header.' });
    }

    const { data: userData, error: userError } = await supabaseAnon.auth.getUser(token);
    if (userError || !userData?.user) {
      return res.status(401).json({ success: false, message: 'Session expired or invalid. Please log in again.' });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, name, email, role')
      .eq('id', userData.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({ success: false, message: 'User profile not found.' });
    }

    req.user = profile; // { id, name, email, role }
    next();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('requireAuth error:', err.message);
    res.status(500).json({ success: false, message: 'Authentication check failed.' });
  }
}

/**
 * requireAdmin
 * Must be used AFTER requireAuth. Rejects any non-admin role.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
