import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, MapPin, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CategoryIcon from './CategoryIcon';
import toast from 'react-hot-toast';
import './ProductCard.css';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [heartBeat, setHeartBeat] = useState(false);
  const [flyAnim, setFlyAnim] = useState(false);
  const cardRef = useRef(null);

  /* ── Fly-to-cart animation ── */
  const spawnFlyClone = useCallback((e) => {
    const btn = e.currentTarget;
    const btnRect = btn.getBoundingClientRect();
    const cartEl = document.querySelector('.navbar-cart');
    if (!cartEl) return;
    const cartRect = cartEl.getBoundingClientRect();

    const clone = document.createElement('div');
    clone.className = 'fly-to-cart-clone';
    clone.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`;
    clone.style.cssText = `
      position: fixed;
      left: ${btnRect.left + btnRect.width / 2 - 16}px;
      top: ${btnRect.top + btnRect.height / 2 - 16}px;
      width: 32px; height: 32px;
      background: var(--color-primary);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      z-index: 9999;
      pointer-events: none;
      transition: all 0.7s cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: 0 4px 20px rgba(56,102,65,0.4);
    `;
    document.body.appendChild(clone);

    requestAnimationFrame(() => {
      clone.style.left = `${cartRect.left + cartRect.width / 2 - 16}px`;
      clone.style.top = `${cartRect.top + cartRect.height / 2 - 16}px`;
      clone.style.transform = 'scale(0.3) rotate(360deg)';
      clone.style.opacity = '0.2';
    });

    setTimeout(() => {
      clone.remove();
      cartEl.classList.add('cart-bounce');
      setTimeout(() => cartEl.classList.remove('cart-bounce'), 500);
    }, 700);
  }, []);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Connectez-vous pour ajouter au panier');
      return;
    }
    setFlyAnim(true);
    spawnFlyClone(e);
    setTimeout(() => setFlyAnim(false), 500);
    try {
      await addToCart(product.id, 1);
      toast.success(`"${product.name}" ajouté au panier !`);
    } catch {
      toast.error('Erreur lors de l\'ajout au panier');
    }
  };

  /* ── Heart favorite toggle ── */
  const handleFavorite = (e) => {
    e.preventDefault();
    setLiked(l => !l);
    setHeartBeat(true);
    setTimeout(() => setHeartBeat(false), 600);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  return (
    <Link to={`/products/${product.id}`} className="product-card card" ref={cardRef}>
      <div className="product-card-image">
        <img
          src={product.image_url || PLACEHOLDER}
          alt={product.name}
          loading="lazy"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
        />
        {product.categories && (
          <span className="product-card-category badge badge-lime">
            <CategoryIcon slug={product.categories.slug} size={13} />
            {product.categories.name}
          </span>
        )}

        {/* Heart favorite button */}
        <button
          className={`product-card-fav ${liked ? 'fav-active' : ''} ${heartBeat ? 'fav-beat' : ''}`}
          onClick={handleFavorite}
          title="Ajouter aux favoris"
        >
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
        </button>

        {product.stock_qty === 0 && (
          <div className="product-card-out-of-stock">Rupture de stock</div>
        )}
      </div>

      <div className="product-card-body">
        <h3 className="product-card-name">{product.name}</h3>

        {product.profiles?.location && (
          <p className="product-card-location">
            <MapPin size={12} />
            {product.profiles.location}
          </p>
        )}

        <div className="product-card-footer">
          <div>
            <span className="product-card-price">{formatPrice(product.price)}</span>
            <span className="product-card-unit"> / {product.unit}</span>
          </div>
          <button
            className={`btn btn-primary btn-sm product-card-btn ${flyAnim ? 'cart-btn-pop' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock_qty === 0}
            title="Ajouter au panier"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </Link>
  );
}
