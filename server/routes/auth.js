const express = require('express');
const router = express.Router();
const { supabaseAdmin, supabaseAnon } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    // Create the Supabase Auth user (service role can skip email confirmation
    // in dev; in production configure email confirmation in Supabase Auth settings).
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return res.status(400).json({ success: false, message: authError.message });
    }

    const userId = authData.user.id;

    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      id: userId,
      name,
      email,
      role: 'student',
    });

    if (profileError) {
      // Roll back the auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return res.status(500).json({ success: false, message: 'Failed to create profile: ' + profileError.message });
    }

    res.status(201).json({ success: true, data: { id: userId, name, email, role: 'student' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const { data, error } = await supabaseAnon.auth.signInWithPassword({ email, password });
    if (error) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('id, name, email, role')
      .eq('id', data.user.id)
      .single();

    res.json({
      success: true,
      data: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
        user: profile,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  // Supabase sessions are stateless JWTs on the client; logout is
  // effectively discarding the token client-side. We still expose this
  // endpoint for a consistent REST surface / future server-side revocation.
  res.json({ success: true, data: { message: 'Logged out.' } });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;
