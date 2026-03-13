import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Eye, Clock, CheckCircle, Truck, XCircle, Smartphone, Banknote, CreditCard, ShieldCheck } from 'lucide-react';
import { ordersApi } from '../services/api';
import toast from 'react-hot-toast';
import './Orders.css';

const statusConfig = {
  pending:   { label: 'En attente', icon: Clock, cls: 'badge-pending' },
  confirmed: { label: 'Confirmée', icon: CheckCircle, cls: 'badge-confirmed' },
  shipped:   { label: 'Expédiée', icon: Truck, cls: 'badge-shipped' },
  delivered: { label: 'Livrée', icon: CheckCircle, cls: 'badge-delivered' },
  cancelled: { label: 'Annulée', icon: XCircle, cls: 'badge-cancelled' },
};

const paymentMethodConfig = {
  mtn_momo:         { label: 'MTN Mobile Money', icon: Smartphone, color: '#FFCC00' },
  orange_money:     { label: 'Orange Money', icon: Smartphone, color: '#FF6600' },
  cash_on_delivery: { label: 'Paiement à la livraison', icon: Banknote, color: '#6A994E' },
};

const paymentStatusConfig = {
  pending:    { label: 'En attente', cls: 'pay-badge-pending' },
  processing: { label: 'En cours', cls: 'pay-badge-processing' },
  completed:  { label: 'Payé', cls: 'pay-badge-completed' },
  failed:     { label: 'Échoué', cls: 'pay-badge-failed' },
  refunded:   { label: 'Remboursé', cls: 'pay-badge-refunded' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    ordersApi.getMine()
      .then(({ data }) => setOrders(data || []))
      .catch(() => toast.error('Erreur lors du chargement'))
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('fr-CM', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return <div className="loading-center" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="orders-title">Mes Commandes</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <Package size={56} style={{ color: 'var(--color-gray-400)', margin: '0 auto 16px' }} />
            <h3>Aucune commande</h3>
            <p>Vous n'avez pas encore passé de commande.</p>
            <Link to="/products" className="btn btn-primary mt-4">Explorer les produits</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const status = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = status.icon;
              const isExpanded = expandedId === order.id;
              const pm = paymentMethodConfig[order.payment_method];
              const ps = paymentStatusConfig[order.payment_status];
              const PayIcon = pm?.icon || CreditCard;

              return (
                <div key={order.id} className="order-card">
                  <div className="order-card-header" onClick={() => setExpandedId(isExpanded ? null : order.id)}>
                    <div className="order-card-left">
                      <p className="order-id">#{order.id?.slice(0, 8)}</p>
                      <p className="order-date text-sm text-muted">{formatDate(order.created_at)}</p>
                    </div>
                    <div className="order-card-right">
                      {pm && (
                        <span className="order-pay-method" title={pm.label}>
                          <PayIcon size={14} /> {pm.label}
                        </span>
                      )}
                      <span className={`badge ${status.cls}`}>
                        <StatusIcon size={12} /> {status.label}
                      </span>
                      <span className="order-total">{formatPrice(order.total_amount)}</span>
                      <Eye size={18} className="order-expand-icon" />
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="order-card-details animate-fade-in-up">
                      <div className="order-address">
                        <strong>Livraison :</strong> {order.delivery_address}
                      </div>

                      {/* Payment info row */}
                      {(pm || ps) && (
                        <div className="order-payment-row">
                          {pm && (
                            <div className="order-payment-method-badge" style={{ borderColor: pm.color }}>
                              <span className="order-pm-icon" style={{ background: pm.color }}>
                                <PayIcon size={14} color="#fff" />
                              </span>
                              <span>{pm.label}</span>
                              {order.payment_phone && (
                                <span className="order-pm-phone">{order.payment_phone}</span>
                              )}
                            </div>
                          )}
                          {ps && (
                            <span className={`badge order-pay-status ${ps.cls}`}>
                              <ShieldCheck size={12} /> {ps.label}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="order-items-list">
                        {order.order_items?.map(item => (
                          <div key={item.id} className="order-detail-item">
                            <span>{item.products?.name || 'Produit'} × {item.quantity}</span>
                            <span>{formatPrice(item.unit_price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
