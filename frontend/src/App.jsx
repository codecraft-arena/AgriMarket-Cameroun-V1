import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AuthGuard } from './components/AuthGuard';
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'var(--font-body)', fontSize: '0.9rem' },
            duration: 3000,
          }}
        />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={
              <AuthGuard><Cart /></AuthGuard>
            } />
            <Route path="/checkout" element={
              <AuthGuard><Checkout /></AuthGuard>
            } />
            <Route path="/orders" element={
              <AuthGuard><Orders /></AuthGuard>
            } />
            <Route path="/seller" element={
              <AuthGuard roles={['seller', 'admin']}><SellerDashboard /></AuthGuard>
            } />
            <Route path="/admin" element={
              <AuthGuard roles={['admin']}><AdminDashboard /></AuthGuard>
            } />
          </Route>
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
