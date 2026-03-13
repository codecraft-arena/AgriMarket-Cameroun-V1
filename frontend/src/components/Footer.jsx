import { Link } from 'react-router-dom';
import { Leaf, Phone, Mail, MapPin } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <Leaf size={22} />
              <span>AgriMarket Cameroun</span>
            </Link>
            <p className="footer-desc">
              La première plateforme de vente de produits agricoles au Cameroun.
              Connectons les agriculteurs aux acheteurs.
            </p>
          </div>

          <div className="footer-col">
            <h4>Navigation</h4>
            <Link to="/">Accueil</Link>
            <Link to="/products">Produits</Link>
            <Link to="/register?role=seller">Devenir vendeur</Link>
          </div>

          <div className="footer-col">
            <h4>Catégories</h4>
            <Link to="/products">Arbres fruitiers</Link>
            <Link to="/products">Semences</Link>
            <Link to="/products">Provende</Link>
            <Link to="/products">Bêtes à consommer</Link>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <p><Phone size={14} /> +237 6XX XXX XXX</p>
            <p><Mail size={14} /> contact@agrimarket.cm</p>
            <p><MapPin size={14} /> Yaoundé, Cameroun</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} AgriMarket Cameroun. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
