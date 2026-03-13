import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Truck, Star, Search } from 'lucide-react';
import { productsApi, categoriesApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import { ProductGridSkeleton, CategoryChipSkeleton } from '../components/Skeleton';
import useInView from '../hooks/useInView';
import './Home.css';

/* ── Reveal wrapper ─────────────────────────────────────── */
// eslint-disable-next-line no-unused-vars
function Reveal({ children, className = '', tag: Tag = 'div' }) {
  const [ref, inView] = useInView({ threshold: 0.12 });
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'in-view' : ''} ${className}`}>
      {children}
    </Tag>
  );
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      productsApi.getAll({ limit: 8 }),
      categoriesApi.getAll(),
    ]).then(([prodRes, catRes]) => {
      setFeaturedProducts(prodRes.data.data || []);
      setCategories(catRes.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/products?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const popularSearches = ['Semences de maïs', 'Poulets', 'Cacao', 'Plantain', 'Ananas'];

  return (
    <div className="home">
      {/* ── HERO (Marketplace Search-focused) ─────────────── */}
      <section className="hero grain-overlay">
        <div className="hero-bg-pattern" aria-hidden="true" />
        <div className="hero-img-overlay" aria-hidden="true" />

        {/* ── Seasonal weather effects ── */}
        <div className="weather-layer" aria-hidden="true">
          {/* Rain drops */}
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={`rain-${i}`}
              className="rain-drop"
              style={{
                left: `${(i * 2.5) % 100}%`,
                animationDelay: `${(i * 0.13) % 2}s`,
                animationDuration: `${0.6 + (i % 5) * 0.15}s`,
                opacity: 0.15 + (i % 4) * 0.08,
              }}
            />
          ))}
          {/* Rotating sun */}
          <div className="hero-weather-sun">
            <div className="hero-sun-core" />
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={`ray-${i}`}
                className="hero-sun-ray-line"
                style={{ transform: `rotate(${i * 45}deg)` }}
              />
            ))}
          </div>
        </div>

        <div className="container hero-content">
          <div className="hero-text animate-fade-in-up">
            <span className="hero-eyebrow">
              <Leaf size={14} /> Marché agricole du Cameroun
            </span>
            <h1 className="hero-title">
              La terre camerounaise,<br />
              <span className="hero-title-accent">directement chez vous</span>
            </h1>
            <p className="hero-desc">
              Achetez et vendez des produits agricoles frais — arbres fruitiers, semences,
              provende, bêtes à consommer — directement entre agriculteurs et acheteurs.
            </p>

            {/* ── HERO SEARCH BAR (Marketplace pattern CTA) ── */}
            <form className="hero-search" onSubmit={handleHeroSearch}>
              <Search size={20} className="hero-search-icon" />
              <input
                type="text"
                className="hero-search-input"
                placeholder="Que recherchez-vous ? Ex: semences, poulets, cacao..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-gold hero-search-btn">
                Rechercher
              </button>
            </form>

            <div className="hero-popular">
              <span className="hero-popular-label">Populaire :</span>
              {popularSearches.map((term) => (
                <Link
                  key={term}
                  to={`/products?search=${encodeURIComponent(term)}`}
                  className="hero-popular-tag"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>

          <div className="hero-stats animate-fade-in">
            <div className="hero-stat">
              <span className="hero-stat-num">500+</span>
              <span className="hero-stat-label">Produits</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-num">200+</span>
              <span className="hero-stat-label">Vendeurs</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-num">10</span>
              <span className="hero-stat-label">Régions</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES (SVG icons, scroll-reveal) ────────── */}
      <section className="section categories-section">
        <div className="container">
          <Reveal><h2 className="section-title">Catégories</h2></Reveal>
          {loading ? (
            <CategoryChipSkeleton count={8} />
          ) : (
            <div className="categories-grid reveal-stagger">
              {categories.map(cat => (
                <Reveal key={cat.id}>
                  <Link
                    to={`/products?category_id=${cat.id}`}
                    className="category-chip"
                  >
                    <span className="category-icon-wrap">
                      <CategoryIcon slug={cat.slug} size={20} />
                    </span>
                    <span>{cat.name}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS (skeleton loading) ─────────── */}
      <section className="section featured-section">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <h2 className="section-title">Produits récents</h2>
              <Link to="/products" className="btn btn-ghost btn-sm">
                Voir tout <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : featuredProducts.length === 0 ? (
            <div className="empty-state">
              <p>Aucun produit disponible pour le moment.</p>
              <Link to="/register?role=seller" className="btn btn-primary mt-4">
                Ajouter le premier produit
              </Link>
            </div>
          ) : (
            <div className="grid grid-4 reveal-stagger">
              {featuredProducts.map(p => (
                <Reveal key={p.id}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── WHY US (scroll-reveal) ───────────────────────── */}
      <section className="section why-section">
        <div className="container">
          <Reveal><h2 className="section-title text-center">Pourquoi AgriMarket ?</h2></Reveal>
          <div className="why-grid reveal-stagger">
            {[
              { icon: <Leaf size={28} />, title: 'Produits frais', desc: 'Directement des agriculteurs locaux, sans intermédiaires.' },
              { icon: <ShieldCheck size={28} />, title: 'Vendeurs vérifiés', desc: 'Chaque vendeur est enregistré et vérifié sur la plateforme.' },
              { icon: <Truck size={28} />, title: 'Livraison rapide', desc: 'Commandez en ligne, recevez vos produits à domicile.' },
              { icon: <Star size={28} />, title: 'Qualité garantie', desc: 'Évaluez vos achats et aidez la communauté à choisir.' },
            ].map((item, i) => (
              <Reveal key={i}>
                <div className="why-card">
                  <div className="why-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER (harvest gold accent) ─────────────── */}
      <Reveal tag="section" className="cta-banner grain-overlay">
        <div className="container cta-banner-inner">
          <div>
            <h2>Vous êtes agriculteur ?</h2>
            <p>Rejoignez des centaines de vendeurs et touchez des acheteurs dans tout le Cameroun.</p>
          </div>
          <Link to="/register?role=seller" className="btn btn-gold btn-lg">
            Commencer à vendre <ArrowRight size={18} />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
