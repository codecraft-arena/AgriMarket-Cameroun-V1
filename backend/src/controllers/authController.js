import { supabaseAdmin } from '../config/supabase.js';

/**
 * POST /api/auth/register
 * Creates a new user with Supabase Auth and inserts a profile row.
 */
export async function register(req, res, next) {
  try {
    const { email, password, full_name, role = 'buyer', phone, location } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'email, password, and full_name are required' });
    }

    const validRoles = ['buyer', 'seller'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'role must be buyer or seller' });
    }

    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) return res.status(400).json({ error: authError.message });

    // Insert profile
    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      id: authData.user.id,
      full_name,
      role,
      phone: phone || null,
      location: location || null,
    });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return res.status(500).json({ error: 'Failed to create profile' });
    }

    res.status(201).json({ message: 'Registration successful. You can now log in.' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 * Signs in user and returns session tokens.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });

    if (error) return res.status(401).json({ error: error.message });

    // Fetch profile to include role
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('full_name, role, phone, location, avatar_url, account_status')
      .eq('id', data.user.id)
      .single();

    // Block suspended/banned/frozen accounts
    if (profile && ['suspended', 'banned', 'frozen'].includes(profile.account_status)) {
      const messages = {
        suspended: 'Votre compte est suspendu. Contactez l\'administration.',
        banned: 'Votre compte a été banni de la plateforme.',
        frozen: 'Votre compte est gelé. Contactez l\'administration.',
      };
      return res.status(403).json({ error: messages[profile.account_status] });
    }

    res.json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: { id: data.user.id, email: data.user.email, ...profile },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 * Signs out the current user.
 */
export async function logout(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      await supabaseAdmin.auth.admin.signOut(token);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the current authenticated user's profile.
 */
export async function getMe(req, res, next) {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error) return res.status(404).json({ error: 'Profile not found' });

    res.json({ id: req.user.id, email: req.user.email, ...profile });
  } catch (err) {
    next(err);
  }
}
