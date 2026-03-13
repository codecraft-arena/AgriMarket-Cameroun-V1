import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/cart
 * Get current user's cart items.
 */
export async function getCart(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .select('*, products(id, name, price, unit, image_url, stock_qty, is_active)')
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/cart
 * Add a product to cart or increment quantity if already present.
 */
export async function addToCart(req, res, next) {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) return res.status(400).json({ error: 'product_id is required' });

    // Check product exists and is active
    const { data: product } = await supabaseAdmin
      .from('products').select('id, stock_qty, is_active').eq('id', product_id).single();

    if (!product || !product.is_active) {
      return res.status(404).json({ error: 'Product not available' });
    }

    // Check if already in cart
    const { data: existing } = await supabaseAdmin
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', req.user.id)
      .eq('product_id', product_id)
      .single();

    if (existing) {
      const newQty = existing.quantity + Number(quantity);
      const { data, error } = await supabaseAdmin
        .from('cart_items')
        .update({ quantity: newQty })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.json(data);
    }

    const { data, error } = await supabaseAdmin.from('cart_items').insert({
      user_id: req.user.id,
      product_id,
      quantity: Number(quantity),
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });

    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/cart/:id
 * Update cart item quantity.
 */
export async function updateCartItem(req, res, next) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'quantity must be at least 1' });
    }

    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity: Number(quantity) })
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error || !data) return res.status(404).json({ error: 'Cart item not found' });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/cart/:id
 * Remove an item from cart.
 */
export async function removeFromCart(req, res, next) {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/cart
 * Clear entire cart.
 */
export async function clearCart(req, res, next) {
  try {
    await supabaseAdmin.from('cart_items').delete().eq('user_id', req.user.id);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    next(err);
  }
}
