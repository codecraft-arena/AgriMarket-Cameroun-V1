import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, CheckCircle, CreditCard, Phone, Shield, Loader } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ordersApi } from '../services/api';
import toast from 'react-hot-toast';
import './Checkout.css';

export default function Checkout() {
  const { items, totalPrice, fetchCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    ordersApi.getPaymentMethods()
      .then(({ data }) => {
        setPaymentMethods(data);
        if (data.length) setPaymentMethod(data[0].id);
      })
      .catch(() => {
        // Fallback payment methods if API fails
        const fallback = [
          { id: 'mtn_momo', name: 'MTN Mobile Money', icon: '📱', description: 'Payez avec MTN MoMo', requiresPhone: true, phonePlaceholder: '6XX XXX XXX', phonePrefix: '+237', color: '#FFCC00' },
          { id: 'orange_money', name: 'Orange Money', icon: '🍊', description: 'Payez avec Orange Money', requiresPhone: true, phonePlaceholder: '6XX XXX XXX', phonePrefix: '+237', color: '#FF6600' },
          { id: 'cash_on_delivery', name: 'Paiement à la livraison', icon: '💵', description: 'Payez en espèces à la réception', requiresPhone: false, color: '#386641' },
        ];
        setPaymentMethods(fallback);
        setPaymentMethod(fallback[0].id);
      })
      .finally(() => setLoadingMethods(false));
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  const selectedMethod = paymentMethods.find(m => m.id === paymentMethod);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error('Veuillez entrer une adresse de livraison');
      return;
    }
    if (!paymentMethod) {
      toast.error('Veuillez choisir un mode de paiement');
      return;
    }
    if (selectedMethod?.requiresPhone && !paymentPhone.trim()) {
      toast.error('Veuillez entrer votre numéro de téléphone Mobile Money');
      return;
    }
    if (!items.length) {
      toast.error('Votre panier est vide');
      return;
    }

    setLoading(true);

    // If mobile money, show processing animation
    if (selectedMethod?.requiresPhone) {
      setProcessing(true);
      // Simulate payment processing delay (1.5-3s)
      await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));
      setProcessing(false);
    }

    try {
      const { data } = await ordersApi.place({
        delivery_address: address,
        payment_method: paymentMethod,
        payment_phone: paymentPhone || undefined,
      });
      setOrder(data);
      setSuccess(true);
      await fetchCart();
      toast.success('Commande passée avec succès !');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la commande');
    } finally {
      setLoading(false);
    }
  };

  // ── Payment processing overlay ──
  if (processing) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="payment-processing animate-fade-in">
            <div className="payment-processing-card">
              <Loader size={48} className="payment-spinner" />
              <h2>Traitement du paiement...</h2>
              <p className="text-muted">
                {paymentMethod === 'mtn_momo'
                  ? 'Envoi de la demande de paiement à MTN Mobile Money...'
                  : 'Envoi de la demande de paiement à Orange Money...'}
              </p>
              <p className="text-sm text-muted">Veuillez confirmer sur votre téléphone</p>
              <div className="payment-processing-phone">
                <Phone size={16} /> {paymentPhone}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Success page ──
  if (success && order) {
    const paymentLabel = paymentMethods.find(m => m.id === order.payment_method);
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="checkout-success animate-fade-in-up">
            <CheckCircle size={64} className="checkout-success-icon" />
            <h1>Commande confirmée !</h1>
            <p className="text-muted">
              Votre commande <strong>#{order.id?.slice(0, 8)}</strong> a été enregistrée avec succès.
            </p>
            <p className="checkout-success-total">
              Total : {formatPrice(order.total_amount)}
            </p>

            <div className="payment-success-info">
              <div className="payment-success-badge">
                <span>{paymentLabel?.icon || '💳'}</span>
                <span>{paymentLabel?.name || order.payment_method}</span>
              </div>
              {order.payment_status === 'completed' && (
                <span className="badge badge-delivered">✓ Paiement effectué</span>
              )}
              {order.payment_status === 'pending' && (
                <span className="badge badge-pending">En attente — paiement à la livraison</span>
              )}
            </div>

            <div className="checkout-success-actions">
              <Link to="/orders" className="btn btn-primary">
                Voir mes commandes
              </Link>
              <Link to="/products" className="btn btn-secondary">
                Continuer les achats
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Empty cart ──
  if (!items.length) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Panier vide</h3>
          <p>Ajoutez des produits avant de passer commande.</p>
          <Link to="/products" className="btn btn-primary mt-4">Explorer les produits</Link>
        </div>
      </div>
    );
  }

  // ── Main checkout ──
  return (
    <div className="checkout-page">
      <div className="container">
        <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate('/cart')}>
          <ArrowLeft size={16} /> Retour au panier
        </button>

        <h1 className="checkout-title">Finaliser la commande</h1>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit}>
            {/* Delivery address */}
            <div className="checkout-section">
              <h2><MapPin size={20} /> Adresse de livraison</h2>
              <div className="form-group">
                <label className="form-label">Adresse complète *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Ex: Quartier Bastos, Yaoundé, derrière le lycée..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            {/* Payment method selection */}
            <div className="checkout-section">
              <h2><CreditCard size={20} /> Mode de paiement</h2>

              {loadingMethods ? (
                <div className="loading-center" style={{ minHeight: 80 }}>
                  <div className="spinner" />
                </div>
              ) : (
                <>
                  <div className="payment-methods">
                    {paymentMethods.map(method => (
                      <button
                        key={method.id}
                        type="button"
                        className={`payment-method-card ${paymentMethod === method.id ? 'active' : ''}`}
                        onClick={() => {
                          setPaymentMethod(method.id);
                          if (!method.requiresPhone) setPaymentPhone('');
                        }}
                      >
                        <div
                          className="payment-method-icon"
                          style={{ backgroundColor: `${method.color}20`, borderColor: method.color }}
                        >
                          <span>{method.icon}</span>
                        </div>
                        <div className="payment-method-info">
                          <span className="payment-method-name">{method.name}</span>
                          <span className="payment-method-desc">{method.description}</span>
                        </div>
                        <div className={`payment-method-radio ${paymentMethod === method.id ? 'checked' : ''}`} />
                      </button>
                    ))}
                  </div>

                  {/* Phone number for mobile money */}
                  {selectedMethod?.requiresPhone && (
                    <div className="payment-phone-section animate-fade-in-up">
                      <div className="form-group">
                        <label className="form-label">
                          <Phone size={14} /> Numéro {selectedMethod.name} *
                        </label>
                        <div className="payment-phone-input">
                          <span className="payment-phone-prefix">{selectedMethod.phonePrefix}</span>
                          <input
                            type="tel"
                            className="form-input"
                            placeholder={selectedMethod.phonePlaceholder}
                            value={paymentPhone}
                            onChange={e => setPaymentPhone(e.target.value)}
                            maxLength={12}
                          />
                        </div>
                        <p className="text-xs text-muted" style={{ marginTop: 4 }}>
                          Un SMS de confirmation sera envoyé à ce numéro
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="payment-secure">
                    <Shield size={14} />
                    <span>Paiement sécurisé — Vos données sont protégées</span>
                  </div>
                </>
              )}
            </div>

            {/* Order items */}
            <div className="checkout-section">
              <h2>Articles ({items.length})</h2>
              <div className="checkout-items">
                {items.map(item => (
                  <div key={item.id} className="checkout-item">
                    <span className="checkout-item-name">
                      {item.products?.name} × {item.quantity}
                    </span>
                    <span className="checkout-item-price">
                      {formatPrice((item.products?.price || 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
              style={{ justifyContent: 'center' }}
            >
              {loading ? 'Envoi en cours...' : `Confirmer — ${formatPrice(totalPrice)}`}
            </button>
          </form>

          {/* Summary sidebar */}
          <div className="checkout-summary">
            <div className="cart-summary-card">
              <h3>Résumé</h3>
              <div className="cart-summary-row">
                <span>{items.length} article{items.length > 1 ? 's' : ''}</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Livraison</span>
                <span className="badge badge-primary">Gratuite</span>
              </div>
              <div className="cart-summary-divider" />
              <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>

              {selectedMethod && (
                <div className="summary-payment-method">
                  <span>{selectedMethod.icon}</span>
                  <span className="text-sm">{selectedMethod.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
