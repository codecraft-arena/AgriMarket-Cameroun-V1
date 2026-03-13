import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/categories
 */
export async function getCategories(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .order('name');

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}
