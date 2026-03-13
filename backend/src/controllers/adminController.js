import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/admin/stats
 * Returns platform-wide statistics for the admin dashboard.
 */
export async function getAdminStats(req, res, next) {
  try {
    const [
      { count: totalUsers },
      { count: totalProducts },
      { count: totalOrders },
      { data: sellers },
      { data: orders },
    ] = await Promise.all([
      supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('products').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('profiles').select('id').eq('role', 'seller'),
      supabaseAdmin.from('orders').select('total_amount, status, created_at, payment_method'),
    ]);

    const totalRevenue = (orders || []).reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const ordersByStatus = {};
    const revenueByMonth = {};
    const ordersByMonth = {};
    const paymentMethods = {};

    (orders || []).forEach(o => {
      // By status
      ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
      // By month
      const month = o.created_at?.slice(0, 7); // YYYY-MM
      if (month) {
        revenueByMonth[month] = (revenueByMonth[month] || 0) + Number(o.total_amount || 0);
        ordersByMonth[month] = (ordersByMonth[month] || 0) + 1;
      }
      // Payment methods
      paymentMethods[o.payment_method] = (paymentMethods[o.payment_method] || 0) + 1;
    });

    res.json({
      totalUsers: totalUsers || 0,
      totalSellers: sellers?.length || 0,
      totalProducts: totalProducts || 0,
      totalOrders: totalOrders || 0,
      totalRevenue,
      ordersByStatus,
      revenueByMonth,
      ordersByMonth,
      paymentMethods,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/users
 * Returns all users with their profiles.
 */
export async function getUsers(req, res, next) {
  try {
    const { role, status, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (role) query = query.eq('role', role);
    if (status) query = query.eq('account_status', status);

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ error: error.message });

    res.json({ data, total: count, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/users/:id/status
 * Update a user's account status: active, suspended, banned, frozen, approved
 */
export async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { account_status } = req.body;

    const validStatuses = ['active', 'suspended', 'banned', 'frozen', 'approved'];
    if (!validStatuses.includes(account_status)) {
      return res.status(400).json({ error: `account_status must be one of: ${validStatuses.join(', ')}` });
    }

    // Don't allow admin to change their own status
    if (id === req.user.id) {
      return res.status(400).json({ error: 'You cannot change your own account status' });
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ account_status })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'User not found' });

    // If banned or suspended, sign out the user
    if (['banned', 'suspended', 'frozen'].includes(account_status)) {
      try {
        await supabaseAdmin.auth.admin.signOut(id);
      } catch {
        // Ignore sign-out errors
      }
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/users/:id
 * Permanently delete a user account.
 */
export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ error: 'You cannot delete your own account' });
    }

    // Check user exists
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', id)
      .single();

    if (!profile) return res.status(404).json({ error: 'User not found' });
    if (profile.role === 'admin') {
      return res.status(403).json({ error: 'Cannot delete another admin' });
    }

    // Delete from auth (cascade will remove profile)
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) return res.status(500).json({ error: error.message });

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/products
 * Returns all products (active + inactive) with seller info.
 */
export async function getAllProducts(req, res, next) {
  try {
    const { data, error, count } = await supabaseAdmin
      .from('products')
      .select('*, categories(name, slug), profiles(full_name, location)', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ data, total: count });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/orders
 * Returns all orders platform-wide.
 */
export async function getAllOrders(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, profiles(full_name, location)')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
}
