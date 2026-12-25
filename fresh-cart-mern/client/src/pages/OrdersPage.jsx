import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';

const STEPS = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered'];
const STATUS_LABEL = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/orders/mine');
      setOrders(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // Listen for socket-pushed updates from App.jsx
    const handler = () => loadOrders();
    window.addEventListener('order:update', handler);
    return () => window.removeEventListener('order:update', handler);
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: 'cancelled' });
      loadOrders();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <div className="page"><p>Loading orders…</p></div>;
  if (error) return <div className="page"><div className="alert">{error}</div></div>;

  if (orders.length === 0) {
    return (
      <div className="page narrow">
        <div className="empty">
          <h2>No orders yet</h2>
          <Link className="btn btn-primary" to="/">Start shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>My orders</h2>
      {orders.map((o) => {
        const stepIndex = STEPS.indexOf(o.status);
        return (
          <article key={o._id} className="panel order">
            <header className="order-head">
              <div>
                <strong>#{o._id.slice(-6).toUpperCase()}</strong>
                <span className="muted">
                  {' '}· {new Date(o.createdAt).toLocaleString()}
                </span>
              </div>
              <span
                className={`badge ${
                  o.status === 'cancelled' ? 'badge-danger' : 'badge-ok'
                }`}
              >
                {STATUS_LABEL[o.status]}
              </span>
            </header>

            {o.status !== 'cancelled' && (
              <div className="tracker">
                {STEPS.map((s, i) => (
                  <div key={s} className={`step ${i <= stepIndex ? 'done' : ''}`}>
                    <span className="dot" />
                    <span className="step-label">{STATUS_LABEL[s]}</span>
                  </div>
                ))}
              </div>
            )}

            <ul className="order-items">
              {o.items.map((i) => (
                <li key={i.product?._id || i.name}>
                  <span>{i.name} × {i.qty} {i.unit}</span>
                  <span>₹{(i.price * i.qty).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <footer className="order-foot">
              <span className="muted">Deliver to: {o.address}</span>
              <strong>Total ₹{o.total.toFixed(2)}</strong>
            </footer>

            {['placed', 'confirmed'].includes(o.status) && (
              <button
                className="btn btn-ghost"
                onClick={() => handleCancel(o._id)}
              >Cancel order</button>
            )}
          </article>
        );
      })}
    </div>
  );
}
