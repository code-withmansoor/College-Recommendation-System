const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth, requireAdmin);

// GET /api/admin/statistics
router.get('/statistics', async (req, res) => {
  try {
    const [{ count: totalStudents }, { count: totalColleges }, { count: totalBranches }, { count: totalRecommendations }, { count: totalSearches }] =
      await Promise.all([
        supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabaseAdmin.from('colleges').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('branches').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('recommendations').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('searches').select('*', { count: 'exact', head: true }),
      ]);

    const { data: recentStudents } = await supabaseAdmin
      .from('profiles')
      .select('id, name, email, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false })
      .limit(10);

    const { data: recentRecommendations } = await supabaseAdmin
      .from('recommendations')
      .select('id, match_score, category, created_at, colleges(name), profiles!recommendations_user_id_fkey(name)')
      .order('created_at', { ascending: false })
      .limit(10);

    res.json({
      success: true,
      data: {
        totals: { totalStudents, totalColleges, totalBranches, totalRecommendations, totalSearches },
        recentStudents,
        recentRecommendations,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/students
router.get('/students', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, name, email, created_at, student_profiles(exam, rank, category, budget)')
      .eq('role', 'student')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
