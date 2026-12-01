const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/colleges  — search & filter
router.get('/', async (req, res) => {
  try {
    const {
      q, state, city, branch, exam, max_fees, min_placement_salary,
      hostel, min_ranking, max_rank, page = 1, limit = 12,
    } = req.query;

    let query = supabaseAdmin.from('colleges').select('*', { count: 'exact' });

    if (q) query = query.ilike('name', `%${q}%`);
    if (state) query = query.eq('state', state);
    if (city) query = query.eq('city', city);
    if (hostel === 'true') query = query.eq('hostel_available', true);

    const offset = (Number(page) - 1) * Number(limit);
    query = query.range(offset, offset + Number(limit) - 1).order('name', { ascending: true });

    const { data: colleges, error, count } = await query;
    if (error) throw error;

    let filtered = colleges;

    // Branch filter (join table lookup, applied post-fetch for simplicity)
    if (branch) {
      const { data: cb } = await supabaseAdmin
        .from('college_branches')
        .select('college_id, branches!inner(name)')
        .eq('branches.name', branch);
      const idsWithBranch = new Set((cb || []).map((r) => r.college_id));
      filtered = filtered.filter((c) => idsWithBranch.has(c.id));
    }

    // Fee / placement / ranking filters applied post-fetch against latest records
    if (max_fees || min_placement_salary || min_ranking) {
      const ids = filtered.map((c) => c.id);
      if (ids.length > 0) {
        const [{ data: feeRows }, { data: placementRows }, { data: rankingRows }] = await Promise.all([
          max_fees ? supabaseAdmin.from('fees').select('*').in('college_id', ids) : { data: [] },
          min_placement_salary ? supabaseAdmin.from('placements').select('*').in('college_id', ids) : { data: [] },
          min_ranking ? supabaseAdmin.from('rankings').select('*').in('college_id', ids) : { data: [] },
        ]);

        if (max_fees) {
          const okIds = new Set(
            (feeRows || [])
              .filter((f) => Number(f.tuition_fee) + Number(f.hostel_fee || 0) + Number(f.other_fee || 0) <= Number(max_fees))
              .map((f) => f.college_id)
          );
          filtered = filtered.filter((c) => okIds.has(c.id));
        }
        if (min_placement_salary) {
          const okIds = new Set(
            (placementRows || []).filter((p) => Number(p.average_salary) >= Number(min_placement_salary)).map((p) => p.college_id)
          );
          filtered = filtered.filter((c) => okIds.has(c.id));
        }
        if (min_ranking) {
          const okIds = new Set(
            (rankingRows || []).filter((r) => Number(r.rank) <= Number(min_ranking)).map((r) => r.college_id)
          );
          filtered = filtered.filter((c) => okIds.has(c.id));
        }
      }
    }

    res.json({ success: true, data: filtered, meta: { total: count, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/colleges/:id — full detail
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data: college, error } = await supabaseAdmin.from('colleges').select('*').eq('id', id).single();
    if (error || !college) return res.status(404).json({ success: false, message: 'College not found.' });

    const [{ data: branches }, { data: cutoffs }, { data: rankings }, { data: placements }, { data: fees }, { data: infra }] =
      await Promise.all([
        supabaseAdmin.from('college_branches').select('branch_id, seats, branches(id, name)').eq('college_id', id),
        supabaseAdmin.from('cutoffs').select('*, branches(name)').eq('college_id', id).order('year', { ascending: false }),
        supabaseAdmin.from('rankings').select('*').eq('college_id', id).order('year', { ascending: false }),
        supabaseAdmin.from('placements').select('*').eq('college_id', id).order('year', { ascending: false }),
        supabaseAdmin.from('fees').select('*').eq('college_id', id).order('year', { ascending: false }),
        supabaseAdmin.from('infrastructure').select('*').eq('college_id', id).maybeSingle(),
      ]);

    res.json({ success: true, data: { college, branches, cutoffs, rankings, placements, fees, infrastructure: infra } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/colleges — admin only
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('colleges').insert(req.body).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/colleges/:id — admin only
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('colleges').update(req.body).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/colleges/:id — admin only
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('colleges').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
