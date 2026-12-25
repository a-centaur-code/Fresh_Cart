import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import VendorDashboardPage from './pages/VendorDashboardPage';
import { useAuth } from './context/AuthContext';
import { connectSocket, disconnectSocket } from './socket';

export default function App() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [toasts, setToasts] = useState([]);

  const pushToast = (text, onClick) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, onClick }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  };

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return;
    }

    const socket = connectSocket(localStorage.getItem('fv_token'));

    socket.on('order:new', (payload) => {
      pushToast(
        `🔔 New order #${String(payload.orderId).slice(-6).toUpperCase()} · ₹${payload.total}`,
        () => navigate('/vendor')
      );
      // Vendor dashboard listens for this event and reloads its order list.
      window.dispatchEvent(new CustomEvent('order:new', { detail: payload }));
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection failed:', error.message);
    });

    socket.on('order:update', (payload) => {
      pushToast(
        `📦 Order #${String(payload.orderId).slice(-6).toUpperCase()} → ${payload.status.replace(/_/g, ' ')}`
      );
      // Pages can subscribe to this DOM event to refresh their own data
      window.dispatchEvent(new CustomEvent('order:update', { detail: payload }));
    });

    return () => disconnectSocket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />

          <Route
            path="/orders"
            element={<ProtectedRoute><OrdersPage /></ProtectedRoute>}
          />
          <Route
            path="/vendor"
            element={
              <ProtectedRoute role="vendor"><VendorDashboardPage /></ProtectedRoute>
            }
          />

          <Route path="*" element={<div className="page"><h2>404</h2></div>} />
        </Routes>
      </main>

      <div className="toasts">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast"
            onClick={() => {
              t.onClick?.();
              setToasts((x) => x.filter((y) => y.id !== t.id));
            }}
          >
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
