import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Cart.css';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=150&fit=crop';

export default function Cart() {
  const { items, loading, totalItems, totalPrice, updateItem, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  const handleRemove = async (id, name) => {
    try {
      await removeItem(id);
      toast.success(`"${name}" retiré du panier`);
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Vider tout le panier ?')) return;
    try {
      await clearCart();
      toast.success('Panier vidé');
    } catch {
      toast.error('Erreur');
    }
  };

  if (loading) {
    return <div className="loading-center" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  if (!items.length) {
    return (
      <div className="container section">
        <div className="empty-state">
          <ShoppingBag size={56} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
          <h3>Votre panier est vide</h3>
          <p>Parcourez nos produits et ajoutez-en à votre panier.</p>
          <Link to="/products" className="btn btn-primary mt-4">
            Explorer les produits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>Mon Panier</h1>
          <p className="text-muted">{totalItems} article{totalItems > 1 ? 's' : ''}</p>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {items.map(item => (
              <div key={item.id} className="cart-item">
                <Link to={`/products/${item.product_id}`} className="cart-item-image">
                  <img
                    src={item.products?.image_url || PLACEHOLDER}
                    alt={item.products?.name}
                    onError={e => { e.target.src = PLACEHOLDER; }}
                  />
                </Link>
                <div className="cart-item-info">
                  <Link to={`/products/${item.product_id}`} className="cart-item-name">
                    {item.products?.name}
                  </Link>
                  <p className="cart-item-unit-price">
                    {formatPrice(item.products?.price)} / {item.products?.unit || 'unité'}
                  </p>
                  <div className="cart-item-controls">
                    <div className="quantity-selector">
                      <button
                        className="quantity-btn"
                        onClick={() => updateItem(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                        disabled={item.quantity >= (item.products?.stock_qty || 99)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm cart-item-remove"
                      onClick={() => handleRemove(item.id, item.products?.name)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="cart-item-subtotal">
                  {formatPrice((item.products?.price || 0) * item.quantity)}
                </div>
              </div>
            ))}

            <button className="btn btn-ghost btn-sm mt-4" onClick={handleClear}>
              <Trash2 size={14} /> Vider le panier
            </button>
          </div>

          <div className="cart-summary">
            <div className="cart-summary-card">
              <h3>Résumé</h3>
              <div className="cart-summary-row">
                <span>Sous-total ({totalItems} articles)</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Livraison</span>
                <span className="text-muted">Calculée au checkout</span>
              </div>
              <div className="cart-summary-divider" />
              <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <button
                className="btn btn-primary btn-lg w-full"
                onClick={() => navigate('/checkout')}
                style={{ justifyContent: 'center' }}
              >
                Commander <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
