import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Edit3, Trash2, Package, ShoppingBag, Eye, EyeOff, X,
  Download, FileText, FileJson, TrendingUp, BarChart3, Archive
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { productsApi, categoriesApi, ordersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { exportData, filterByPeriod } from '../utils/exportData';
import toast from 'react-hot-toast';
import './SellerDashboard.css';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=150&fit=crop';
const COLORS = ['#227043', '#2e9461', '#f59e0b', '#ef4444', '#6366f1', '#8b5cf6', '#ec4899'];
const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', shipped: '#6366f1',
  delivered: '#22c55e', cancelled: '#ef4444',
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

export default function SellerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [exportPeriod, setExportPeriod] = useState('all');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportTarget, setExportTarget] = useState('orders');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, ordRes] = await Promise.all([
        productsApi.getMine(),
        categoriesApi.getAll(),
        ordersApi.getSellerOrders().catch(() => ({ data: [] })),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
      setOrders(ordRes.data || []);
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer "${name}" ?`)) return;
    try {
      await productsApi.delete(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success('Produit supprimé');
    } catch { toast.error('Erreur lors de la suppression'); }
  };

  const handleToggleActive = async (product) => {
    try {
      await productsApi.update(product.id, { is_active: !product.is_active });
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_active: !p.is_active } : p));
      toast.success(product.is_active ? 'Produit masqué' : 'Produit activé');
    } catch { toast.error('Erreur'); }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProduct(null);
    loadData();
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success('Statut mis à jour');
    } catch { toast.error('Erreur'); }
  };

  /* ── Charts data ────────────────────────────────────────── */
  const revenueByMonth = useMemo(() => {
    const map = {};
    orders.forEach(o => {
      const month = o.created_at?.slice(0, 7);
      if (month) {
        map[month] = (map[month] || 0) + Number(o.total_amount || 0);
      }
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, revenue]) => ({
        month: new Date(month + '-01').toLocaleDateString('fr-CM', { month: 'short', year: '2-digit' }),
        revenue,
      }));
  }, [orders]);

  const ordersByStatus = useMemo(() => {
    const map = {};
    orders.forEach(o => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      fill: STATUS_COLORS[name] || COLORS[0],
    }));
  }, [orders]);

  const stockByProduct = useMemo(() => {
    return products
      .filter(p => p.is_active)
      .sort((a, b) => (a.stock_qty || 0) - (b.stock_qty || 0))
      .slice(0, 10)
      .map(p => ({
        name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
        stock: p.stock_qty || 0,
        fill: (p.stock_qty || 0) < 10 ? '#ef4444' : (p.stock_qty || 0) < 50 ? '#f59e0b' : '#22c55e',
      }));
  }, [products]);

  /* ── Export ─────────────────────────────────────────────── */
  const handleExport = (format) => {
    let data, title, columns, keys, statsInfo, filename;

    if (exportTarget === 'orders') {
      data = filterByPeriod(orders, exportPeriod);
      title = 'Mes Commandes — AgriMarket Cameroun';
      columns = ['ID', 'Client', 'Date', 'Total (FCFA)', 'Statut'];
      keys = ['id', 'profiles.full_name', 'created_at', 'total_amount', 'status'];
      filename = `mes_commandes_${exportPeriod}`;
      statsInfo = [
        { label: 'Total commandes', value: data.length },
        { label: 'Revenu', value: formatPrice(data.reduce((s, o) => s + Number(o.total_amount || 0), 0)) },
      ];
    } else if (exportTarget === 'products') {
      data = products;
      title = 'Mes Produits — AgriMarket Cameroun';
      columns = ['Nom', 'Catégorie', 'Prix (FCFA)', 'Unité', 'Stock', 'Statut'];
      keys = ['name', 'categories.name', 'price', 'unit', 'stock_qty', 'is_active'];
      filename = 'mes_produits';
      statsInfo = [
        { label: 'Total produits', value: data.length },
        { label: 'Produits actifs', value: data.filter(p => p.is_active).length },
      ];
    }

    if (format === 'json') {
      data = data.map(item => {
        const clean = { ...item };
        if (clean.profiles) { clean.client_name = clean.profiles.full_name; delete clean.profiles; }
        if (clean.categories) { clean.category_name = clean.categories.name; delete clean.categories; }
        return clean;
      });
    }

    exportData(format, { title, columns, keys, data, filename, period: exportPeriod, stats: statsInfo });
    setShowExportModal(false);
    toast.success(`Export ${format.toUpperCase()} téléchargé`);
  };

  if (loading) {
    return <div className="loading-center" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  const activeProducts = products.filter(p => p.is_active);
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const tabsList = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
    { id: 'products', label: `Produits (${products.length})`, icon: Package },
    { id: 'orders', label: `Commandes (${orders.length})`, icon: ShoppingBag },
  ];

  return (
    <div className="seller-page">
      <div className="container">
        {/* Header */}
        <div className="seller-header">
          <div>
            <h1>Tableau de bord vendeur</h1>
            <p className="text-muted">Bienvenue, {user?.full_name}</p>
          </div>
          <div className="seller-header-actions">
            <button className="btn btn-ghost btn-export-seller" onClick={() => setShowExportModal(true)}>
              <Download size={18} /> Exporter
            </button>
            <button className="btn btn-primary" onClick={() => { setEditingProduct(null); setShowForm(true); }}>
              <Plus size={18} /> Ajouter un produit
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="seller-stats">
          <div className="seller-stat-card stat-card-green">
            <div className="seller-stat-icon-wrap"><Package size={22} /></div>
            <div>
              <p className="seller-stat-num">{products.length}</p>
              <p className="seller-stat-label">Produits</p>
            </div>
          </div>
          <div className="seller-stat-card stat-card-blue">
            <div className="seller-stat-icon-wrap"><Eye size={22} /></div>
            <div>
              <p className="seller-stat-num">{activeProducts.length}</p>
              <p className="seller-stat-label">Actifs</p>
            </div>
          </div>
          <div className="seller-stat-card stat-card-purple">
            <div className="seller-stat-icon-wrap"><ShoppingBag size={22} /></div>
            <div>
              <p className="seller-stat-num">{orders.length}</p>
              <p className="seller-stat-label">Commandes</p>
            </div>
          </div>
          <div className="seller-stat-card stat-card-orange">
            <div className="seller-stat-icon-wrap"><TrendingUp size={22} /></div>
            <div>
              <p className="seller-stat-num">{formatPrice(totalRevenue)}</p>
              <p className="seller-stat-label">Revenus</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="seller-tabs">
          {tabsList.map(t => (
            <button
              key={t.id}
              className={`seller-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {/* ═══════ OVERVIEW TAB ═══════ */}
        {tab === 'overview' && (
          <div className="seller-overview-grid">
            {/* Revenue area chart */}
            <div className="seller-chart-card chart-wide">
              <h3><TrendingUp size={18} /> Revenus mensuels (FCFA)</h3>
              {revenueByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={revenueByMonth}>
                    <defs>
                      <linearGradient id="sellerRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#227043" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#227043" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v) => formatPrice(v)} />
                    <Area type="monotone" dataKey="revenue" stroke="#227043" fill="url(#sellerRevGrad)" strokeWidth={2} name="Revenus" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune donnée de revenus disponible</p>}
            </div>

            {/* Orders by status pie */}
            <div className="seller-chart-card">
              <h3><ShoppingBag size={18} /> Commandes par statut</h3>
              {ordersByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={ordersByStatus}
                      cx="50%" cy="50%"
                      outerRadius={85} innerRadius={35}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {ordersByStatus.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucune commande</p>}
            </div>

            {/* Stock levels bar */}
            <div className="seller-chart-card">
              <h3><Archive size={18} /> Niveaux de stock</h3>
              {stockByProduct.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stockByProduct} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                    <Tooltip />
                    <Bar dataKey="stock" name="Stock" radius={[0, 4, 4, 0]}>
                      {stockByProduct.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="chart-empty">Aucun produit</p>}
            </div>

            {/* Recent orders */}
            <div className="seller-chart-card chart-wide">
              <h3><Eye size={18} /> Commandes récentes</h3>
              <div className="seller-recent-list">
                {orders.slice(0, 5).map(order => (
                  <div key={order.id} className="seller-recent-item">
                    <div>
                      <p className="font-semibold">#{order.id?.slice(0, 8)}</p>
                      <p className="text-xs text-muted">{order.profiles?.full_name}</p>
                    </div>
                    <div className="seller-recent-right">
                      <p className="font-semibold">{formatPrice(order.total_amount)}</p>
                      <span className={`badge badge-${order.status}`}>{order.status}</span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-muted">Aucune commande.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ═══════ PRODUCTS TAB ═══════ */}
        {tab === 'products' && (
          <div className="seller-products">
            {products.length === 0 ? (
              <div className="empty-state">
                <Package size={48} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
                <h3>Aucun produit</h3>
                <p>Ajoutez votre premier produit à vendre.</p>
                <button className="btn btn-primary mt-4" onClick={() => setShowForm(true)}>
                  <Plus size={16} /> Ajouter un produit
                </button>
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
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className={!p.is_active ? 'row-inactive' : ''}>
                        <td>
                          <div className="seller-product-cell">
                            <img src={p.image_url || PLACEHOLDER} alt={p.name} onError={e => { e.target.src = PLACEHOLDER; }} />
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td>{p.categories?.name || '—'}</td>
                        <td>{formatPrice(p.price)}/{p.unit}</td>
                        <td>
                          <span className={`stock-badge ${(p.stock_qty || 0) < 10 ? 'stock-low' : (p.stock_qty || 0) < 50 ? 'stock-medium' : 'stock-ok'}`}>
                            {p.stock_qty}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${p.is_active ? 'badge-primary' : 'badge-gray'}`}>
                            {p.is_active ? 'Actif' : 'Masqué'}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)} title="Modifier">
                              <Edit3 size={15} />
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleToggleActive(p)} title={p.is_active ? 'Masquer' : 'Activer'}>
                              {p.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(p.id, p.name)} title="Supprimer" style={{ color: 'var(--color-accent)' }}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ═══════ ORDERS TAB ═══════ */}
        {tab === 'orders' && (
          <div className="seller-orders">
            {orders.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={48} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
                <h3>Aucune commande</h3>
                <p>Les commandes contenant vos produits apparaîtront ici.</p>
              </div>
            ) : (
              <div className="seller-products-table-wrap">
                <table className="seller-products-table">
                  <thead>
                    <tr>
                      <th>Commande</th>
                      <th>Client</th>
                      <th>Total</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td>
                          <p className="font-semibold">#{order.id?.slice(0, 8)}</p>
                          <p className="text-xs text-muted">{new Date(order.created_at).toLocaleDateString('fr-CM')}</p>
                        </td>
                        <td>{order.profiles?.full_name || '—'}</td>
                        <td className="font-semibold">{formatPrice(order.total_amount)}</td>
                        <td>
                          <span className={`badge badge-${order.status}`}>{order.status}</span>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={order.status}
                            onChange={e => handleStatusUpdate(order.id, e.target.value)}
                            style={{ width: '140px', padding: '6px 8px', fontSize: '0.8rem' }}
                          >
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

        {/* ═══════ EXPORT MODAL ═══════ */}
        {showExportModal && (
          <div className="modal-overlay" onClick={() => setShowExportModal(false)}>
            <div className="modal-content export-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2><Download size={20} /> Exporter mes données</h2>
                <button className="modal-close" onClick={() => setShowExportModal(false)}><X size={20} /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Données à exporter</label>
                  <select className="form-select" value={exportTarget} onChange={e => setExportTarget(e.target.value)}>
                    <option value="orders">Mes commandes</option>
                    <option value="products">Mes produits</option>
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

        {/* Product Form Modal */}
        {showForm && (
          <ProductFormModal
            categories={categories}
            product={editingProduct}
            onClose={() => { setShowForm(false); setEditingProduct(null); }}
            onSuccess={handleFormSuccess}
          />
        )}
      </div>
    </div>
  );
}

/* ── Product Form Modal ──────────────────────────────────── */
function ProductFormModal({ categories, product, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    unit: product?.unit || 'unité',
    stock_qty: product?.stock_qty ?? '',
    category_id: product?.category_id || '',
    image_url: product?.image_url || '',
  });
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category_id) {
      toast.error('Nom, prix et catégorie sont obligatoires');
      return;
    }
    setLoading(true);
    try {
      if (product) {
        await productsApi.update(product.id, form);
        toast.success('Produit modifié');
      } else {
        await productsApi.create(form);
        toast.success('Produit créé');
      }
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nom du produit *</label>
            <input type="text" className="form-input" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Ex: Mangues Kent" />
          </div>

          <div className="form-group">
            <label className="form-label">Catégorie *</label>
            <select className="form-select" value={form.category_id} onChange={e => update('category_id', e.target.value)}>
              <option value="">Choisir une catégorie</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Prix (FCFA) *</label>
              <input type="number" className="form-input" value={form.price} onChange={e => update('price', e.target.value)} placeholder="5000" min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Unité</label>
              <select className="form-select" value={form.unit} onChange={e => update('unit', e.target.value)}>
                <option value="unité">Unité</option>
                <option value="kg">Kilogramme (kg)</option>
                <option value="sac">Sac</option>
                <option value="panier">Panier</option>
                <option value="régime">Régime</option>
                <option value="tas">Tas</option>
                <option value="litre">Litre</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Quantité en stock</label>
            <input type="number" className="form-input" value={form.stock_qty} onChange={e => update('stock_qty', e.target.value)} placeholder="100" min="0" />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description} onChange={e => update('description', e.target.value)} placeholder="Décrivez votre produit..." rows={3} />
          </div>

          <div className="form-group">
            <label className="form-label">URL de l'image</label>
            <input type="url" className="form-input" value={form.image_url} onChange={e => update('image_url', e.target.value)} placeholder="https://..." />
            {form.image_url && (
              <img src={form.image_url} alt="Preview" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} onError={e => { e.target.style.display = 'none'; }} />
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Enregistrement...' : product ? 'Mettre à jour' : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
