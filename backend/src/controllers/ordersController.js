import { supabaseAdmin } from '../config/supabase.js';

const VALID_PAYMENT_METHODS = ['mtn_momo', 'orange_money', 'cash_on_delivery'];

/**
 * GET /api/orders/payment-methods
 * Returns available payment methods.
 */
export async function getPaymentMethods(req, res) {
  res.json([
    {
      id: 'mtn_momo',
      name: 'MTN Mobile Money',
      icon: '📱',
      description: 'Payez avec votre compte MTN MoMo',
      requiresPhone: true,
      phonePlaceholder: '6XX XXX XXX',
      phonePrefix: '+237',
      color: '#FFCC00',
    },
    {
      id: 'orange_money',
      name: 'Orange Money',
      icon: '🍊',
      description: 'Payez avec votre compte Orange Money',
      requiresPhone: true,
      phonePlaceholder: '6XX XXX XXX',
      phonePrefix: '+237',
      color: '#FF6600',
    },
    {
      id: 'cash_on_delivery',
      name: 'Paiement à la livraison',
      icon: '💵',
      description: 'Payez en espèces à la réception de votre commande',
      requiresPhone: false,
      color: '#386641',
    },
  ]);
}

/**
 * POST /api/orders
 * Place an order from the current cart.
 */
export async function placeOrder(req, res, next) {
  try {
    const { delivery_address, payment_method = 'cash_on_delivery', payment_phone } = req.body;

    if (!delivery_address) {
      return res.status(400).json({ error: 'delivery_address is required' });
    }

    if (!VALID_PAYMENT_METHODS.includes(payment_method)) {
      return res.status(400).json({ error: `payment_method must be one of: ${VALID_PAYMENT_METHODS.join(', ')}` });
    }

    // Mobile money methods require a phone number
    if (['mtn_momo', 'orange_money'].includes(payment_method) && !payment_phone) {
      return res.status(400).json({ error: 'payment_phone is required for mobile money payments' });
    }

    // Fetch cart items
    const { data: cartItems, error: cartError } = await supabaseAdmin
      .from('cart_items')
      .select('*, products(id, name, price, stock_qty, is_active)')
      .eq('user_id', req.user.id);

    if (cartError || !cartItems.length) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // Validate stock
    for (const item of cartItems) {
      if (!item.products.is_active) {
        return res.status(400).json({ error: `Product "${item.products.name}" is no longer available` });
      }
      if (item.quantity > item.products.stock_qty) {
        return res.status(400).json({
          error: `Insufficient stock for "${item.products.name}". Available: ${item.products.stock_qty}`,
        });
      }
    }

    const total_amount = cartItems.reduce(
      (sum, item) => sum + item.products.price * item.quantity, 0
    );

    // Simulate payment processing for mobile money
    let payment_status = 'pending';
    if (payment_method === 'cash_on_delivery') {
      payment_status = 'pending'; // Will be collected on delivery
    } else {
      // Simulate mobile money payment (in production, call MTN/Orange API here)
      payment_status = 'completed'; // Simulated success
    }

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        buyer_id: req.user.id,
        total_amount,
        delivery_address,
        status: 'pending',
        payment_method,
        payment_phone: payment_phone || null,
        payment_status,
      })
      .select()
      .single();

    if (orderError) return res.status(500).json({ error: orderError.message });

    // Insert order items
    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.products.price,
    }));

    await supabaseAdmin.from('order_items').insert(orderItems);

    // Decrement stock
    for (const item of cartItems) {
      await supabaseAdmin
        .from('products')
        .update({ stock_qty: item.products.stock_qty - item.quantity })
        .eq('id', item.product_id);
    }

    // Clear cart
    await supabaseAdmin.from('cart_items').delete().eq('user_id', req.user.id);

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders
 * Get orders for the current buyer.
 */
export async function getMyOrders(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*, products(name, image_url, unit))')
      .eq('buyer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders/:id
 * Get a single order detail.
 */
export async function getOrderById(req, res, next) {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*, products(name, image_url, unit, price))')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found' });

    // Only allow buyer or admin to view
    if (data.buyer_id !== req.user.id && req.userRole !== 'admin' && req.userRole !== 'seller') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/orders/:id/status
 * Update order status (seller or admin only).
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
    }

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found' });

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders/seller/incoming
 * Get orders containing the seller's products.
 */
export async function getSellerOrders(req, res, next) {
  try {
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('id')
      .eq('seller_id', req.user.id);

    const productIds = products.map(p => p.id);

    const { data: orderItems } = await supabaseAdmin
      .from('order_items')
      .select('order_id')
      .in('product_id', productIds);

    const orderIds = [...new Set(orderItems.map(oi => oi.order_id))];

    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*, products(name, image_url)), profiles!buyer_id(full_name, phone)')
      .in('id', orderIds)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    next(err);
  }
}
