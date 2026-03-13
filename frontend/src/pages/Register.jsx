import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Leaf, Eye, EyeOff, ShoppingBag, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: defaultRole,
    phone: '',
    location: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.full_name || !form.email || !form.password) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone || undefined,
        location: form.location || undefined,
      });
      toast.success('Inscription réussie ! Vous pouvez vous connecter.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Échec de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card auth-card-wide">
          <div className="auth-header">
            <div className="auth-logo">
              <Leaf size={28} />
            </div>
            <h1>Créer un compte</h1>
            <p>Rejoignez le marché agricole du Cameroun</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Role selection */}
            <div className="form-group">
              <label className="form-label">Je suis un...</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${form.role === 'buyer' ? 'active' : ''}`}
                  onClick={() => update('role', 'buyer')}
                >
                  <ShoppingBag size={28} />
                  <span className="role-option-title">Acheteur</span>
                  <span className="role-option-desc">Je veux acheter des produits</span>
                </button>
                <button
                  type="button"
                  className={`role-option ${form.role === 'seller' ? 'active' : ''}`}
                  onClick={() => update('role', 'seller')}
                >
                  <Store size={28} />
                  <span className="role-option-title">Vendeur</span>
                  <span className="role-option-desc">Je veux vendre mes produits</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nom complet *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Jean Ngono"
                value={form.full_name}
                onChange={e => update('full_name', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-input"
                placeholder="votre@email.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Mot de passe *</label>
                <div className="password-input-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Min. 6 caractères"
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(p => !p)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirmer *</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Répétez le mot de passe"
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="+237 6XX XXX XXX"
                  value={form.phone}
                  onChange={e => update('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Localisation</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Douala, Littoral"
                  value={form.location}
                  onChange={e => update('location', e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
              style={{ justifyContent: 'center', marginTop: '8px' }}
            >
              {loading ? 'Inscription...' : 'Créer mon compte'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
