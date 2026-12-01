const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

// GET /api/favorites
router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('favorites')
      .select('*, colleges(*)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/favorites
router.post('/', requireAuth, async (req, res) => {
  try {
    const { college_id } = req.body;
    if (!college_id) return res.status(400).json({ success: false, message: 'college_id is required.' });

    const { data, error } = await supabaseAdmin
      .from('favorites')
      .insert({ user_id: req.user.id, college_id })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ success: false, message: 'This college is already in your favorites.' });
      }
      throw error;
    }
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/favorites/:collegeId
router.delete('/:collegeId', requireAuth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('favorites')
      .delete()
      .eq('user_id', req.user.id)
      .eq('college_id', req.params.collegeId);
    if (error) throw error;
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
