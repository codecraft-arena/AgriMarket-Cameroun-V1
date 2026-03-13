import { useState, useEffect, useMemo } from 'react';
import {
  Users, Package, ShoppingBag, BarChart3, Download, FileText,
  FileJson, Shield, Ban, Snowflake, CheckCircle, Trash2,
  UserCheck, AlertTriangle, Eye, TrendingUp, CreditCard, X
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { adminApi, ordersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { exportData, filterByPeriod } from '../utils/exportData';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const COLORS = ['#227043', '#2e9461', '#f59e0b', '#ef4444', '#6366f1', '#8b5cf6', '#ec4899'];
const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', shipped: '#6366f1',
  delivered: '#22c55e', cancelled: '#ef4444',
};
const ACCOUNT_STATUS_MAP = {
  active:    { label: 'Actif',     color: '#22c55e', icon: CheckCircle },
  approved:  { label: 'Approuvé',  color: '#3b82f6', icon: UserCheck },
  suspended: { label: 'Suspendu',  color: '#f59e0b', icon: AlertTriangle },
  banned:    { label: 'Banni',     color: '#ef4444', icon: Ban },
  frozen:    { label: 'Gelé',      color: '#6366f1', icon: Snowflake },
};

const PERIODS = [
  { value: 'all', label: 'Tout' },
  { value: 'monthly', label: 'Mensuel' },
  { value: 'quarterly', label: 'Trimestriel' },
  { value: 'semi-annual', label: 'Semestriel' },
  { value: 'annual', label: 'Annuel' },
];

const formatPrice = (p) =>
  new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userFilter, setUserFilter] = useState({ role: '', status: '' });
  const [exportPeriod, setExportPeriod] = useState('all');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportTarget, setExportTarget] = useState('orders');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, ordersRes, productsRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(),
        adminApi.getAllOrders(),
        adminApi.getAllProducts(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data?.data || []);
      setOrders(ordersRes.data || []);
      setProducts(productsRes.data?.data || []);
    } catch (err) {
      toast.error('Erreur de chargement des données admin');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ── Charts data ────────────────────────────────────────── */
  const revenueChartData = useMemo(() => {
    if (!stats?.revenueByMonth) return [];
    return Object.entries(stats.revenueByMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, revenue]) => ({
        month: new Date(month + '-01').toLocaleDateString('fr-CM', { month: 'short', year: '2-digit' }),
        revenue,
        commandes: stats.ordersByMonth?.[month] || 0,
      }));
  }, [stats]);

  const orderStatusData = useMemo(() => {
    if (!stats?.ordersByStatus) return [];
    return Object.entries(stats.ordersByStatus).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      fill: STATUS_COLORS[name] || COLORS[0],
    }));
  }, [stats]);

  const paymentData = useMemo(() => {
    if (!stats?.paymentMethods) return [];
    return Object.entries(stats.paymentMethods).map(([name, value], i) => ({
      name: name || 'Non spécifié',
      value,
      fill: COLORS[i % COLORS.length],
    }));
  }, [stats]);

  /* ── User actions ───────────────────────────────────────── */
  const handleStatusChange = async (userId, newStatus) => {
    if (!window.confirm(`Confirmer le changement de statut vers "${ACCOUNT_STATUS_MAP[newStatus]?.label}" ?`)) return;
    setActionLoading(userId);
    try {
      await adminApi.updateUserStatus(userId, newStatus);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, account_status: newStatus } : u));
      toast.success(`Statut mis à jour : ${ACCOUNT_STATUS_MAP[newStatus]?.label}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`⚠️ Supprimer définitivement "${name}" ? Cette action est irréversible.`)) return;
    setActionLoading(userId);
    try {
      await adminApi.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('Utilisateur supprimé');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOrderStatusUpdate = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success('Statut commande mis à jour');
    } catch { toast.error('Erreur'); }
  };

  /* ── Export ─────────────────────────────────────────────── */
  const handleExport = (format) => {
    let data, title, columns, keys, statsInfo, filename;

    if (exportTarget === 'orders') {
      data = filterByPeriod(orders, exportPeriod);
      title = 'Rapport des Commandes — AgriMarket Cameroun';
      columns = ['ID', 'Client', 'Date', 'Total (FCFA)', 'Statut', 'Paiement'];
      keys = ['id', 'profiles.full_name', 'created_at', 'total_amount', 'status', 'payment_method'];
      filename = `commandes_${exportPeriod}`;
      statsInfo = [
        { label: 'Total commandes', value: data.length },
        { label: 'Revenu total', value: formatPrice(data.reduce((s, o) => s + Number(o.total_amount || 0), 0)) },
      ];
    } else if (exportTarget === 'users') {
      data = users;
      title = 'Rapport des Utilisateurs — AgriMarket Cameroun';
      columns = ['Nom', 'Email', 'Rôle', 'Statut', 'Localisation', 'Inscrit le'];
      keys = ['full_name', 'email', 'role', 'account_status', 'location', 'created_at'];
      filename = 'utilisateurs';
      statsInfo = [
        { label: 'Total utilisateurs', value: data.length },
        { label: 'Vendeurs', value: data.filter(u => u.role === 'seller').length },
      ];
    } else if (exportTarget === 'products') {
      data = products;
      title = 'Rapport des Produits — AgriMarket Cameroun';
      columns = ['Nom', 'Catégorie', 'Prix (FCFA)', 'Stock', 'Vendeur', 'Statut'];
      keys = ['name', 'categories.name', 'price', 'stock_qty', 'profiles.full_name', 'is_active'];
      filename = 'produits';
      statsInfo = [
        { label: 'Total produits', value: data.length },
        { label: 'Produits actifs', value: data.filter(p => p.is_active).length },
      ];
    }

    if (format === 'json') {
      data = data.map(item => {
        const clean = { ...item };
        if (clean.profiles) { clean.seller_name = clean.profiles.full_name; delete clean.profiles; }
        if (clean.categories) { clean.category_name = clean.categories.name; delete clean.categories; }
        return clean;
      });
    }

    exportData(format, { title, columns, keys, data, filename, period: exportPeriod, stats: statsInfo });
    setShowExportModal(false);
    toast.success(`Export ${format.toUpperCase()} téléchargé`);
  };

  /* ── Filtered users ────────────────────────────────────── */
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (userFilter.role && u.role !== userFilter.role) return false;
      if (userFilter.status && u.account_status !== userFilter.status) return false;
      return true;
    });
  }, [users, userFilter]);

  if (loading) {
    return <div className="loading-center" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  const tabsList = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
    { id: 'users', label: `Utilisateurs (${users.length})`, icon: Users },
    { id: 'orders', label: `Commandes (${orders.length})`, icon: ShoppingBag },
    { id: 'products', label: `Produits (${products.length})`, icon: Package },
  ];

  return (
    <div className="admin-page">
      <div className="container">
        {/* Header */}
        <div className="admin-header">
          <div>
            <h1><Shield size={28} /> Administration</h1>
            <p className="text-muted">Bienvenue, {user?.full_name}</p>
          </div>
          <button className="btn btn-primary btn-export-main" onClick={() => setShowExportModal(true)}>
            <Download size={18} /> Exporter
          </button>
        </div>

        {/* Stats cards */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card stat-green">
            <div className="admin-stat-icon"><TrendingUp size={22} /></div>
            <div>
              <p className="admin-stat-num">{formatPrice(stats?.totalRevenue || 0)}</p>
              <p className="admin-stat-label">Revenus totaux</p>
            </div>
          </div>
          <div className="admin-stat-card stat-blue">
            <div className="admin-stat-icon"><ShoppingBag size={22} /></div>
            <div>
              <p className="admin-stat-num">{stats?.totalOrders || 0}</p>
              <p className="admin-stat-label">Commandes</p>
            </div>
          </div>
          <div className="admin-stat-card stat-purple">
            <div className="admin-stat-icon"><Package size={22} /></div>
            <div>
              <p className="admin-stat-num">{stats?.totalProducts || 0}</p>
              <p className="admin-stat-label">Produits</p>
            </div>
          </div>
          <div className="admin-stat-card stat-orange">
            <div className="admin-stat-icon"><Users size={22} /></div>
            <div>
              <p className="admin-stat-num">{stats?.totalUsers || 0}</p>
              <p className="admin-stat-label">Utilisateurs</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {tabsList.map(t => (
            <button
              key={t.id}
              className={`admin-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {/* ═══════ OVERVIEW TAB ═══════ */}
        {tab === 'overview' && (
          <div className="admin-overview-grid">
            {/* Revenue chart */}
            <div className="admin-chart-card chart-wide">
              <h3><TrendingUp size={18} /> Revenus mensuels (FCFA)</h3>
              {revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueChartData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#227043" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#227043" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v) => formatPrice(v)} />
                    <Area type="monotone" dataKey="revenue" stroke="#227043" fill="url(#revGrad)" strokeWidth={2} name="Revenus" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune donnée de revenus disponible</p>}
            </div>

            {/* Orders by month */}
            <div className="admin-chart-card">
              <h3><ShoppingBag size={18} /> Commandes par mois</h3>
              {revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="commandes" fill="#2e9461" radius={[4, 4, 0, 0]} name="Commandes" />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune donnée</p>}
            </div>

            {/* Orders by status pie */}
            <div className="admin-chart-card">
              <h3><Eye size={18} /> Commandes par statut</h3>
              {orderStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={orderStatusData}
                      cx="50%" cy="50%"
                      outerRadius={90} innerRadius={40}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {orderStatusData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune donnée</p>}
            </div>

            {/* Payment methods pie */}
            <div className="admin-chart-card">
              <h3><CreditCard size={18} /> Moyens de paiement</h3>
              {paymentData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={paymentData}
                      cx="50%" cy="50%"
                      outerRadius={90} innerRadius={40}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {paymentData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune donnée</p>}
            </div>

            {/* Recent orders */}
            <div className="admin-chart-card chart-wide">
              <h3><Eye size={18} /> Commandes récentes</h3>
              <div className="admin-recent-list">
                {orders.slice(0, 6).map(order => (
                  <div key={order.id} className="admin-recent-item">
                    <div>
                      <p className="font-semibold">#{order.id?.slice(0, 8)}</p>
                      <p className="text-xs text-muted">{order.profiles?.full_name}</p>
                    </div>
                    <div className="admin-recent-right">
                      <p className="font-semibold">{formatPrice(order.total_amount)}</p>
                      <span className={`badge badge-${order.status}`}>{order.status}</span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-muted">Aucune commande</p>}
              </div>
            </div>
          </div>
        )}

        {/* ═══════ USERS TAB ═══════ */}
        {tab === 'users' && (
          <div className="admin-users-section">
            <div className="admin-users-filters">
              <select className="form-select" value={userFilter.role} onChange={e => setUserFilter(f => ({ ...f, role: e.target.value }))}>
                <option value="">Tous les rôles</option>
                <option value="buyer">Acheteurs</option>
                <option value="seller">Vendeurs</option>
                <option value="admin">Admins</option>
              </select>
              <select className="form-select" value={userFilter.status} onChange={e => setUserFilter(f => ({ ...f, status: e.target.value }))}>
                <option value="">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="approved">Approuvé</option>
                <option value="suspended">Suspendu</option>
                <option value="banned">Banni</option>
                <option value="frozen">Gelé</option>
              </select>
              <span className="users-count">{filteredUsers.length} utilisateur(s)</span>
            </div>

            <div className="admin-users-grid">
              {filteredUsers.map(u => {
                const st = ACCOUNT_STATUS_MAP[u.account_status] || ACCOUNT_STATUS_MAP.active;
                const StIcon = st.icon;
                const isCurrentUser = u.id === user?.id;
                return (
                  <div key={u.id} className="admin-user-card">
                    <div className="admin-user-top">
                      <div className="admin-user-avatar">
                        {u.full_name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="admin-user-info">
                        <p className="admin-user-name">{u.full_name || '—'}</p>
                        <p className="admin-user-email">{u.email}</p>
                        <div className="admin-user-meta">
                          <span className={`badge badge-role badge-${u.role}`}>{u.role}</span>
                          <span className="badge badge-status" style={{ background: st.color + '18', color: st.color }}>
                            <StIcon size={12} /> {st.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="admin-user-details">
                      <p><strong>Localisation :</strong> {u.location || '—'}</p>
                      <p><strong>Inscrit le :</strong> {new Date(u.created_at).toLocaleDateString('fr-CM')}</p>
                    </div>
                    {!isCurrentUser && (
                      <div className="admin-user-actions">
                        {u.account_status !== 'approved' && (
                          <button className="btn-action btn-approve" onClick={() => handleStatusChange(u.id, 'approved')} disabled={actionLoading === u.id} title="Approuver">
                            <CheckCircle size={14} /> Approuver
                          </button>
                        )}
                        {u.account_status !== 'suspended' && (
                          <button className="btn-action btn-suspend" onClick={() => handleStatusChange(u.id, 'suspended')} disabled={actionLoading === u.id} title="Suspendre">
                            <AlertTriangle size={14} /> Suspendre
                          </button>
                        )}
                        {u.account_status !== 'banned' && (
                          <button className="btn-action btn-ban" onClick={() => handleStatusChange(u.id, 'banned')} disabled={actionLoading === u.id} title="Bannir">
                            <Ban size={14} /> Bannir
                          </button>
                        )}
                        {u.account_status !== 'frozen' && (
                          <button className="btn-action btn-freeze" onClick={() => handleStatusChange(u.id, 'frozen')} disabled={actionLoading === u.id} title="Geler">
                            <Snowflake size={14} /> Geler
                          </button>
                        )}
                        {u.account_status !== 'active' && (
                          <button className="btn-action btn-activate" onClick={() => handleStatusChange(u.id, 'active')} disabled={actionLoading === u.id} title="Réactiver">
                            <UserCheck size={14} /> Réactiver
                          </button>
                        )}
                        <button className="btn-action btn-delete" onClick={() => handleDeleteUser(u.id, u.full_name)} disabled={actionLoading === u.id} title="Supprimer">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                    {isCurrentUser && <p className="admin-user-self">C'est votre compte</p>}
                  </div>
                );
              })}
              {filteredUsers.length === 0 && (
                <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                  <Users size={48} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
                  <h3>Aucun utilisateur trouvé</h3>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════ ORDERS TAB ═══════ */}
        {tab === 'orders' && (
          <div className="admin-orders-section">
            {orders.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={48} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
                <h3>Aucune commande</h3>
              </div>
            ) : (
              <div className="seller-products-table-wrap">
                <table className="seller-products-table">
                  <thead>
                    <tr>
                      <th>Commande</th>
                      <th>Client</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Paiement</th>
                      <th>Statut</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td><span className="font-semibold" style={{ fontFamily: 'monospace' }}>#{order.id?.slice(0, 8)}</span></td>
                        <td>{order.profiles?.full_name || '—'}</td>
                        <td className="text-sm text-muted">{new Date(order.created_at).toLocaleDateString('fr-CM')}</td>
                        <td className="font-semibold">{formatPrice(order.total_amount)}</td>
                        <td>{order.payment_method || '—'}</td>
                        <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                        <td>
                          <select className="form-select" value={order.status} onChange={e => handleOrderStatusUpdate(order.id, e.target.value)} style={{ width: '140px', padding: '6px 8px', fontSize: '0.8rem' }}>
                            <option value="pending">En attente</option>
                            <option value="confirmed">Confirmée</option>
                            <option value="shipped">Expédiée</option>
                            <option value="delivered">Livrée</option>
                            <option value="cancelled">Annulée</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ═══════ PRODUCTS TAB ═══════ */}
        {tab === 'products' && (
          <div className="admin-products-section">
            {products.length === 0 ? (
              <div className="empty-state">
                <Package size={48} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
                <h3>Aucun produit</h3>
              </div>
            ) : (
              <div className="seller-products-table-wrap">
                <table className="seller-products-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Catégorie</th>
                      <th>Prix</th>
                      <th>Stock</th>
                      <th>Vendeur</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className={!p.is_active ? 'row-inactive' : ''}>
                        <td>
                          <div className="seller-product-cell">
                            <img src={p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=150&fit=crop'} alt={p.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=150&fit=crop'; }} />
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td>{p.categories?.name || '—'}</td>
                        <td>{formatPrice(p.price)}/{p.unit}</td>
                        <td>{p.stock_qty}</td>
                        <td>{p.profiles?.full_name || '—'}</td>
                        <td><span className={`badge ${p.is_active ? 'badge-primary' : 'badge-gray'}`}>{p.is_active ? 'Actif' : 'Masqué'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ═══════ EXPORT MODAL ═══════ */}
        {showExportModal && (
          <div className="modal-overlay" onClick={() => setShowExportModal(false)}>
            <div className="modal-content export-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2><Download size={20} /> Exporter les données</h2>
                <button className="modal-close" onClick={() => setShowExportModal(false)}><X size={20} /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Données à exporter</label>
                  <select className="form-select" value={exportTarget} onChange={e => setExportTarget(e.target.value)}>
                    <option value="orders">Commandes</option>
                    <option value="users">Utilisateurs</option>
                    <option value="products">Produits</option>
                  </select>
                </div>
                {exportTarget === 'orders' && (
                  <div className="form-group">
                    <label className="form-label">Période</label>
                    <select className="form-select" value={exportPeriod} onChange={e => setExportPeriod(e.target.value)}>
                      {PERIODS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Format</label>
                  <div className="export-formats">
                    <button className="export-format-btn" onClick={() => handleExport('pdf')}>
                      <FileText size={28} />
                      <span>PDF</span>
                    </button>
                    <button className="export-format-btn" onClick={() => handleExport('word')}>
                      <FileText size={28} />
                      <span>Word</span>
                    </button>
                    <button className="export-format-btn" onClick={() => handleExport('json')}>
                      <FileJson size={28} />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
