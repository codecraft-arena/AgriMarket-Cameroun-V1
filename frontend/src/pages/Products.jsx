import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, XCircle, ChevronDown } from 'lucide-react';
import { productsApi, categoriesApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import { ProductGridSkeleton } from '../components/Skeleton';
import './Products.css';

const REGIONS = [
  'Adamaoua', 'Centre', 'Est', 'Extrême-Nord', 'Littoral',
  'Nord', 'Nord-Ouest', 'Ouest', 'Sud', 'Sud-Ouest',
];

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Plus récents' },
  { value: 'oldest',     label: 'Plus anciens' },
  { value: 'price_asc',  label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'name_asc',   label: 'Nom A–Z' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const LIMIT = 12;

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category_id: searchParams.get('category_id') || '',
    region: searchParams.get('region') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  useEffect(() => {
    categoriesApi.getAll().then(r => setCategories(r.data));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filters.search)      params.search      = filters.search;
      if (filters.category_id) params.category_id  = filters.category_id;
      if (filters.region)      params.region       = filters.region;
      if (filters.min_price)   params.min_price    = filters.min_price;
      if (filters.max_price)   params.max_price    = filters.max_price;
      if (filters.sort)        params.sort         = filters.sort;

      const { data } = await productsApi.getAll(params);
      setProducts(data.data || []);
      setTotal(data.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Sync filters → URL
  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category_id) params.category_id = filters.category_id;
    if (filters.region) params.region = filters.region;
    if (filters.min_price) params.min_price = filters.min_price;
    if (filters.max_price) params.max_price = filters.max_price;
    if (filters.sort && filters.sort !== 'newest') params.sort = filters.sort;
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  const handleCategoryClick = (id) => {
    setFilters(f => ({ ...f, category_id: f.category_id === id ? '' : id }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', category_id: '', region: '', min_price: '', max_price: '', sort: 'newest' });
    setPage(1);
  };

  const totalPages = Math.ceil(total / LIMIT);
  const hasActiveFilters = filters.search || filters.category_id || filters.region || filters.min_price || filters.max_price;

  return (
    <div className="products-page">
      <div className="container">
        {/* ── Category tabs ── */}
        <nav className="cat-tabs">
          <button
            className={`cat-tab ${!filters.category_id ? 'cat-tab--active' : ''}`}
            onClick={() => handleCategoryClick('')}
          >
            Tout le catalogue
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`cat-tab ${filters.category_id === cat.id ? 'cat-tab--active' : ''}`}
              onClick={() => handleCategoryClick(cat.id)}
            >
              <CategoryIcon slug={cat.slug} size={14} />
              {cat.name}
            </button>
          ))}
        </nav>

        {/* ── Page header ── */}
        <div className="catalog-header">
          <div>
            <h1 className="catalog-title">Catalogue</h1>
            <p className="catalog-count">{total} produit{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}</p>
          </div>

          {/* Sort select */}
          <div className="sort-wrap">
            <select
              className="sort-select"
              value={filters.sort}
              onChange={e => { setFilters(f => ({ ...f, sort: e.target.value })); setPage(1); }}
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="sort-chevron" />
          </div>
        </div>

        {/* ── Layout: sidebar + grid ── */}
        <div className="catalog-layout">
          {/* Sidebar filters */}
          <aside className="catalog-sidebar">
            {/* Search */}
            <div className="sidebar-section">
              <h4 className="sidebar-label">Recherche</h4>
              <div className="sidebar-search-wrap">
                <Search size={16} className="sidebar-search-icon" />
                <input
                  type="text"
                  className="sidebar-input"
                  placeholder="Mot-clé"
                  value={filters.search}
                  onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1); }}
                />
              </div>
            </div>

            {/* Category dropdown */}
            <div className="sidebar-section">
              <h4 className="sidebar-label">Catégorie</h4>
              <select
                className="sidebar-select"
                value={filters.category_id}
                onChange={e => { setFilters(f => ({ ...f, category_id: e.target.value })); setPage(1); }}
              >
                <option value="">Toutes les catégories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Region dropdown */}
            <div className="sidebar-section">
              <h4 className="sidebar-label">Région</h4>
              <select
                className="sidebar-select"
                value={filters.region}
                onChange={e => { setFilters(f => ({ ...f, region: e.target.value })); setPage(1); }}
              >
                <option value="">Toutes les régions</option>
                {REGIONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Price range */}
            <div className="sidebar-section">
              <h4 className="sidebar-label">Prix (FCFA)</h4>
              <div className="sidebar-price-row">
                <input
                  type="number"
                  className="sidebar-input sidebar-price-input"
                  placeholder="Min"
                  value={filters.min_price}
                  onChange={e => { setFilters(f => ({ ...f, min_price: e.target.value })); setPage(1); }}
                />
                <input
                  type="number"
                  className="sidebar-input sidebar-price-input"
                  placeholder="Max"
                  value={filters.max_price}
                  onChange={e => { setFilters(f => ({ ...f, max_price: e.target.value })); setPage(1); }}
                />
              </div>
            </div>

            {/* Reset */}
            {hasActiveFilters && (
              <button className="sidebar-reset-btn" onClick={clearFilters}>
                Réinitialiser les filtres
              </button>
            )}
          </aside>

          {/* Main content area */}
          <section className="catalog-main">
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : products.length === 0 ? (
              <div className="empty-state">
                <XCircle size={52} className="empty-state-icon" />
                <h3 className="empty-state-title">Aucun produit trouvé</h3>
                <p className="empty-state-text">Essayez de modifier vos critères de recherche.</p>
                {hasActiveFilters && (
                  <button className="btn-reset-empty" onClick={clearFilters}>
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-3 stagger-children products-grid">
                  {products.map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                    >
                      ← Précédent
                    </button>
                    <span className="pagination-info">
                      Page {page} / {totalPages}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={page === totalPages}
                      onClick={() => setPage(p => p + 1)}
                    >
                      Suivant →
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
