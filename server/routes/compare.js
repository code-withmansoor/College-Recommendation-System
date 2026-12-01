const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');

// POST /api/compare  { college_ids: [id1, id2, ...] }  (2-4 ids)
router.post('/', async (req, res) => {
  try {
    const { college_ids } = req.body;
    if (!Array.isArray(college_ids) || college_ids.length < 2 || college_ids.length > 4) {
      return res.status(400).json({ success: false, message: 'Provide between 2 and 4 college_ids to compare.' });
    }

    const results = await Promise.all(
      college_ids.map(async (id) => {
        const [{ data: college }, { data: rankings }, { data: placements }, { data: fees }, { data: infra }, { data: branches }, { data: cutoffs }] =
          await Promise.all([
            supabaseAdmin.from('colleges').select('*').eq('id', id).single(),
            supabaseAdmin.from('rankings').select('*').eq('college_id', id).order('year', { ascending: false }).limit(1),
            supabaseAdmin.from('placements').select('*').eq('college_id', id).order('year', { ascending: false }).limit(1),
            supabaseAdmin.from('fees').select('*').eq('college_id', id).order('year', { ascending: false }).limit(1),
            supabaseAdmin.from('infrastructure').select('*').eq('college_id', id).maybeSingle(),
            supabaseAdmin.from('college_branches').select('branches(name)').eq('college_id', id),
            supabaseAdmin.from('cutoffs').select('*, branches(name)').eq('college_id', id).order('year', { ascending: false }).limit(3),
          ]);

        return {
          college,
          ranking: rankings?.[0] || null,
          placement: placements?.[0] || null,
          fee: fees?.[0] || null,
          infrastructure: infra || null,
          branches: (branches || []).map((b) => b.branches?.name).filter(Boolean),
          recentCutoffs: cutoffs || [],
        };
      })
    );

    res.json({
      success: true,
      data: results,
      note: 'This comparison does not declare a universal "best college". Use it alongside your personalized recommendations, which reflect your own preferences.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
