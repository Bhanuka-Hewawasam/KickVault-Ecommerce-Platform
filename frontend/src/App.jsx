import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import AdminPanel from './pages/AdminPanel';
import ProductDetail from './pages/ProductDetail';
import MyOrders from './pages/MyOrders';
import ForgotPassword from './pages/ForgotPassword'; // ✅ ForgotPassword import එක එකතු කරන ලදී
import OAuthRedirect from './pages/OAuthRedirect';
import NotFound from './pages/NotFound'; // ✅ OAuthRedirect import එක එකතු කරන ලදී

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  if (!token) return <Navigate to="/login" />;
  if (role !== 'ADMIN') return <Navigate to="/shop" />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/my-orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} /> {/* ✅ ForgotPassword රවුට් එක එකතු කරන ලදී */}
        <Route path="/oauth2/redirect" element={<OAuthRedirect />} /> {/* ✅ OAuthRedirect රවුට් එක එකතු කරන ලදී */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;