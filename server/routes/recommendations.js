const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');
const { scoreCollegeForStudent } = require('../services/recommendationEngine');

// POST /api/recommendations — generate & store fresh recommendations
router.post('/', requireAuth, async (req, res) => {
  try {
    const { data: studentProfile, error: spError } = await supabaseAdmin
      .from('student_profiles')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (spError) throw spError;
    if (!studentProfile) {
      return res.status(400).json({ success: false, message: 'Complete your profile before requesting recommendations.' });
    }

    const { data: sb } = await supabaseAdmin
      .from('student_branches')
      .select('branch_id')
      .eq('student_id', studentProfile.id)
      .order('priority', { ascending: true });
    const preferredBranchIds = (sb || []).map((r) => r.branch_id);
    const student = { ...studentProfile, preferredBranchIds };

    const { data: colleges, error: cError } = await supabaseAdmin.from('colleges').select('*');
    if (cError) throw cError;

    const collegeIds = colleges.map((c) => c.id);
    const [{ data: allCollegeBranches }, { data: allCutoffs }, { data: allRankings }, { data: allPlacements }, { data: allFees }, { data: allInfra }] =
      await Promise.all([
        supabaseAdmin.from('college_branches').select('college_id, branch_id').in('college_id', collegeIds),
        supabaseAdmin.from('cutoffs').select('*').in('college_id', collegeIds),
        supabaseAdmin.from('rankings').select('*').in('college_id', collegeIds),
        supabaseAdmin.from('placements').select('*').in('college_id', collegeIds),
        supabaseAdmin.from('fees').select('*').in('college_id', collegeIds),
        supabaseAdmin.from('infrastructure').select('*').in('college_id', collegeIds),
      ]);

    const byCollege = (arr) => {
      const map = {};
      (arr || []).forEach((row) => {
        if (!map[row.college_id]) map[row.college_id] = [];
        map[row.college_id].push(row);
      });
      return map;
    };
    const latestByYear = (rows) => (rows && rows.length ? rows.reduce((a, b) => (a.year > b.year ? a : b)) : null);

    const branchesByCollege = byCollege(allCollegeBranches);
    const cutoffsByCollege = byCollege(allCutoffs);
    const rankingsByCollege = byCollege(allRankings);
    const placementsByCollege = byCollege(allPlacements);
    const feesByCollege = byCollege(allFees);
    const infraByCollege = byCollege(allInfra);

    const results = colleges.map((college) => {
      const scoreResult = scoreCollegeForStudent({
        student,
        college,
        collegeBranchIds: (branchesByCollege[college.id] || []).map((r) => r.branch_id),
        cutoffs: cutoffsByCollege[college.id] || [],
        latestRanking: latestByYear(rankingsByCollege[college.id]),
        latestPlacement: latestByYear(placementsByCollege[college.id]),
        latestFee: latestByYear(feesByCollege[college.id]),
        infra: (infraByCollege[college.id] || [])[0] || null,
      });
      return { college, ...scoreResult };
    });

    results.sort((a, b) => b.matchScore - a.matchScore);

    // Persist top 30 recommendations
    const toStore = results.slice(0, 30).map((r) => ({
      user_id: req.user.id,
      college_id: r.college.id,
      match_score: r.matchScore,
      category: r.category,
      score_breakdown: r.breakdown,
      reasons: r.reasons,
    }));

    await supabaseAdmin.from('recommendations').delete().eq('user_id', req.user.id);
    if (toStore.length > 0) {
      await supabaseAdmin.from('recommendations').insert(toStore);
    }

    res.json({ success: true, data: results.slice(0, 30) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/recommendations — fetch previously generated recommendations
router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('recommendations')
      .select('*, colleges(*)')
      .eq('user_id', req.user.id)
      .order('match_score', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
