const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireAdmin } = require('../middleware/auth');

/**
 * Builds a simple public-read / admin-write REST router for a catalog
 * table (cutoffs, rankings, placements, fees, infrastructure). Keeps
 * the CRUD pattern for these near-identical tables in one place instead
 * of duplicating it five times.
 */
function buildCatalogRouter(tableName, { selectQuery = '*' } = {}) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      let query = supabaseAdmin.from(tableName).select(selectQuery);
      if (req.query.college_id) query = query.eq('college_id', req.query.college_id);
      const { data, error } = await query;
      if (error) throw error;
      res.json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  router.post('/', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin.from(tableName).insert(req.body).select().single();
      if (error) throw error;
      res.status(201).json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin.from(tableName).update(req.body).eq('id', req.params.id).select().single();
      if (error) throw error;
      res.json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { error } = await supabaseAdmin.from(tableName).delete().eq('id', req.params.id);
      if (error) throw error;
      res.json({ success: true, data: { deleted: true } });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  return router;
}

module.exports = { buildCatalogRouter };
