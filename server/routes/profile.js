const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

// GET /api/profile
router.get('/', requireAuth, async (req, res) => {
  try {
    const { data: studentProfile, error } = await supabaseAdmin
      .from('student_profiles')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (error) throw error;

    let branches = [];
    if (studentProfile) {
      const { data: sb } = await supabaseAdmin
        .from('student_branches')
        .select('branch_id, priority, branches(id, name)')
        .eq('student_id', studentProfile.id)
        .order('priority', { ascending: true });
      branches = sb || [];
    }

    res.json({ success: true, data: { account: req.user, studentProfile, branches } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/profile  — upsert student profile + preferred branches
router.put('/', requireAuth, async (req, res) => {
  try {
    const {
      exam, exam_year, rank, score, category, budget,
      preferred_state, preferred_city, hostel_required,
      placement_importance, fees_importance, ranking_importance,
      infrastructure_importance, location_importance, research_importance,
      branch_ids, // array of branch UUIDs, in priority order
    } = req.body;

    if (!exam || !exam_year || !category) {
      return res.status(400).json({ success: false, message: 'Exam, exam year, and category are required.' });
    }

    const payload = {
      user_id: req.user.id,
      exam, exam_year, rank: rank || null, score: score || null, category,
      budget: budget || null, preferred_state: preferred_state || null,
      preferred_city: preferred_city || null, hostel_required: !!hostel_required,
      placement_importance: placement_importance || 2,
      fees_importance: fees_importance || 2,
      ranking_importance: ranking_importance || 2,
      infrastructure_importance: infrastructure_importance || 2,
      location_importance: location_importance || 2,
      research_importance: research_importance || 2,
    };

    const { data: existing } = await supabaseAdmin
      .from('student_profiles')
      .select('id')
      .eq('user_id', req.user.id)
      .maybeSingle();

    let studentId;
    if (existing) {
      const { data, error } = await supabaseAdmin
        .from('student_profiles')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      studentId = data.id;
    } else {
      const { data, error } = await supabaseAdmin
        .from('student_profiles')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      studentId = data.id;
    }

    if (Array.isArray(branch_ids)) {
      await supabaseAdmin.from('student_branches').delete().eq('student_id', studentId);
      if (branch_ids.length > 0) {
        const rows = branch_ids.map((branch_id, idx) => ({
          student_id: studentId,
          branch_id,
          priority: idx + 1,
        }));
        const { error: branchError } = await supabaseAdmin.from('student_branches').insert(rows);
        if (branchError) throw branchError;
      }
    }

    res.json({ success: true, data: { studentId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
