import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, MapPin, ArrowLeft, Minus, Plus, User, Phone, Play, Pause } from 'lucide-react';
import { productsApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './ProductDetail.css';

const GROWTH_SLUGS = ['arbres-fruitiers', 'semences', 'legumes', 'tubercules'];

/** Simulated growth time-lapse overlay */
function GrowthTimeLapse() {
  const [playing, setPlaying] = useState(false);
  const [stage, setStage] = useState(0); // 0–4
  const stages = ['Graine', '🌱 Pousse', '🌿 Jeune plant', '🌳 Croissance', '🌳 1 an'];

  useEffect(() => {
    if (!playing) return;
    if (stage >= 4) { setPlaying(false); return; }
    const t = setTimeout(() => setStage(s => s + 1), 1200);
    return () => clearTimeout(t);
  }, [playing, stage]);

  const handleToggle = () => {
    if (stage >= 4) setStage(0);
    setPlaying(p => !p);
  };

  return (
    <div className="growth-tl">
      <button className="growth-tl-btn" onClick={handleToggle}>
        {playing ? <Pause size={14} /> : <Play size={14} />}
        {stage >= 4 ? 'Rejouer' : playing ? 'Pause' : 'Croissance simulée'}
      </button>
      {(playing || stage > 0) && (
        <div className="growth-tl-overlay">
          <div className="growth-tl-bar">
            <div className="growth-tl-fill" style={{ width: `${(stage / 4) * 100}%` }} />
          </div>
          <div className="growth-tl-scene">
            {/* Soil */}
            <div className="growth-soil" />
            {/* Stem grows */}
            <div className="growth-stem" style={{ height: `${12 + stage * 18}%` }} />
            {/* Leaves appear at stage 2+ */}
            {stage >= 2 && (
              <>
                <div className="growth-leaf growth-leaf-l" style={{ bottom: `${28 + stage * 8}%`, opacity: Math.min(1, (stage - 1) * 0.5) }} />
                <div className="growth-leaf growth-leaf-r" style={{ bottom: `${34 + stage * 8}%`, opacity: Math.min(1, (stage - 1) * 0.5) }} />
              </>
            )}
            {/* Crown at stage 3+ */}
            {stage >= 3 && (
              <div className="growth-crown" style={{ transform: `scale(${0.5 + (stage - 2) * 0.35})` }} />
            )}
          </div>
          <span className="growth-tl-label">{stages[stage]}</span>
        </div>
      )}
    </div>
  );
}

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=600&fit=crop';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    productsApi.getById(id)
      .then(({ data }) => setProduct(data))
      .catch(() => toast.error('Produit introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Connectez-vous pour ajouter au panier');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(`"${product.name}" ajouté au panier !`);
    } catch {
      toast.error('Erreur lors de l\'ajout');
    } finally {
      setAdding(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Produit introuvable</h3>
          <p>Ce produit n'existe pas ou n'est plus disponible.</p>
          <Link to="/products" className="btn btn-primary mt-4">
            Voir tous les produits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <div className="container">
        <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Retour
        </button>

        <div className="product-detail-grid">
          {/* Image */}
          <div className="product-detail-image">
            <img
              src={product.image_url || PLACEHOLDER}
              alt={product.name}
              onError={(e) => { e.target.src = PLACEHOLDER; }}
            />
            {product.categories && (
              <span className="badge badge-lime product-detail-badge">
                {product.categories.icon} {product.categories.name}
              </span>
            )}
            {/* Growth time-lapse for plant categories */}
            {product.categories && GROWTH_SLUGS.includes(product.categories.slug) && (
              <GrowthTimeLapse />
            )}
          </div>

          {/* Info */}
          <div className="product-detail-info">
            <h1 className="product-detail-name">{product.name}</h1>

            {product.profiles?.location && (
              <p className="product-detail-location">
                <MapPin size={16} /> {product.profiles.location}
              </p>
            )}

            <div className="product-detail-price-row">
              <span className="product-detail-price">{formatPrice(product.price)}</span>
              <span className="product-detail-unit">/ {product.unit}</span>
            </div>

            {product.stock_qty > 0 ? (
              <span className="badge badge-primary">
                {product.stock_qty} en stock
              </span>
            ) : (
              <span className="badge badge-accent">Rupture de stock</span>
            )}

            {product.description && (
              <div className="product-detail-desc">
                <h3>Description</h3>
                <p>{product.description}</p>
              </div>
            )}

            {/* Quantity + Add to cart */}
            {product.stock_qty > 0 && (
              <div className="product-detail-actions">
                <div className="quantity-selector">
                  <button
                    className="quantity-btn"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="quantity-value">{quantity}</span>
                  <button
                    className="quantity-btn"
                    onClick={() => setQuantity(q => Math.min(product.stock_qty, q + 1))}
                    disabled={quantity >= product.stock_qty}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  disabled={adding}
                >
                  <ShoppingCart size={18} />
                  {adding ? 'Ajout...' : 'Ajouter au panier'}
                </button>
              </div>
            )}

            {/* Seller info */}
            {product.profiles && (
              <div className="seller-info-card">
                <h4>Vendeur</h4>
                <div className="seller-info-row">
                  <div className="seller-avatar">
                    <User size={20} />
                  </div>
                  <div>
                    <p className="font-semibold">{product.profiles.full_name}</p>
                    {product.profiles.location && (
                      <p className="text-sm text-muted"><MapPin size={12} /> {product.profiles.location}</p>
                    )}
                    {product.profiles.phone && (
                      <p className="text-sm text-muted"><Phone size={12} /> {product.profiles.phone}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
