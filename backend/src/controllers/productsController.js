import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/products
 * List products with optional filters: category_id, search, min_price, max_price, region, sort
 */
export async function getProducts(req, res, next) {
  try {
    const { category_id, search, min_price, max_price, region, sort, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('products')
      .select('*, categories(name, slug), profiles(full_name, location)', { count: 'exact' })
      .eq('is_active', true);

    // Sorting
    switch (sort) {
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'price_asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price', { ascending: false });
        break;
      case 'name_asc':
        query = query.order('name', { ascending: true });
        break;
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    query = query.range(offset, offset + limit - 1);

    if (category_id) query = query.eq('category_id', category_id);
    if (search) query = query.ilike('name', `%${search}%`);
    if (min_price) query = query.gte('price', min_price);
    if (max_price) query = query.lte('price', max_price);
    if (region) query = query.ilike('profiles.location', `%${region}%`);

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ error: error.message });

    // If region filter is active, filter out products where profiles.location doesn't match
    let filteredData = data;
    if (region && data) {
      filteredData = data.filter(p => p.profiles?.location?.toLowerCase().includes(region.toLowerCase()));
    }

    res.json({ data: filteredData, total: region ? filteredData.length : count, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/:id
 * Get a single product by ID.
 */
export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(name, slug), profiles(full_name, location, phone)')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products
 * Create a new product (seller only).
 */
export async function createProduct(req, res, next) {
  try {
    const { name, description, price, unit, stock_qty, category_id, image_url } = req.body;

    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'name, price, and category_id are required' });
    }

    const { data, error } = await supabaseAdmin.from('products').insert({
      seller_id: req.user.id,
      name,
      description,
      price: Number(price),
      unit: unit || 'unité',
      stock_qty: Number(stock_qty) || 0,
      category_id,
      image_url: image_url || null,
      is_active: true,
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });

    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/:id
 * Update a product (seller who owns it only).
 */
export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, price, unit, stock_qty, category_id, image_url, is_active } = req.body;

    // Verify ownership
    const { data: existing } = await supabaseAdmin
      .from('products').select('seller_id').eq('id', id).single();

    if (!existing) return res.status(404).json({ error: 'Product not found' });
    if (existing.seller_id !== req.user.id && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'You can only update your own products' });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (unit !== undefined) updates.unit = unit;
    if (stock_qty !== undefined) updates.stock_qty = Number(stock_qty);
    if (category_id !== undefined) updates.category_id = category_id;
    if (image_url !== undefined) updates.image_url = image_url;
    if (is_active !== undefined) updates.is_active = is_active;

    const { data, error } = await supabaseAdmin
      .from('products').update(updates).eq('id', id).select().single();

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/products/:id
 * Soft-delete a product (set is_active = false).
 */
export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    const { data: existing } = await supabaseAdmin
      .from('products').select('seller_id').eq('id', id).single();

    if (!existing) return res.status(404).json({ error: 'Product not found' });
    if (existing.seller_id !== req.user.id && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own products' });
    }

    await supabaseAdmin.from('products').update({ is_active: false }).eq('id', id);

    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/seller/mine
 * Get all products for the authenticated seller.
 */
export async function getMyProducts(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(name, slug)')
      .eq('seller_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}
