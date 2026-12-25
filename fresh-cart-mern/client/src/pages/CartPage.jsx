import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../api';

const EMOJI = { fruit: '🍎', vegetable: '🥦', sprout: '🌱' };

export default function CartPage() {
  const { items, setQty, remove, total, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ address: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login', { state: { from: '/cart' } });

    setBusy(true);
    setError('');
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ product: i._id, qty: i.qty })),
        address: form.address,
        phone: form.phone,
      });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="page narrow">
        <div className="empty">
          <h2>Your cart is empty 🧺</h2>
          <p>Add some fresh produce to get started.</p>
          <Link className="btn btn-primary" to="/">Browse produce</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page two-col">
      <section>
        <h2>Your basket</h2>
        <ul className="cart-list">
          {items.map((i) => (
            <li key={i._id} className="cart-item">
              <div className="cart-thumb">
                {i.image
                  ? <img src={i.image} alt={i.name} />
                  : <span>{EMOJI[i.category] || '🥕'}</span>}
              </div>

              <div className="cart-info">
                <strong>{i.name}</strong>
                <span className="muted">₹{i.price} / {i.unit}</span>
              </div>

              <div className="qty">
                <button
                  onClick={() => setQty(i._id, i.qty - 1)}
                  disabled={i.qty <= 1}
                >−</button>
                <span>{i.qty}</span>
                <button
                  onClick={() => setQty(i._id, i.qty + 1)}
                  disabled={i.qty >= i.stock}
                >+</button>
              </div>

              <strong className="line-total">
                ₹{(i.price * i.qty).toFixed(2)}
              </strong>

              <button
                className="link-danger"
                onClick={() => remove(i._id)}
              >Remove</button>
            </li>
          ))}
        </ul>
      </section>

      <aside className="panel sticky">
        <h3>Order summary</h3>
        <div className="summary-row">
          <span>Items</span>
          <span>{items.reduce((s, i) => s + i.qty, 0)}</span>
        </div>
        <div className="summary-row total-row">
          <span>Total</span>
          <span>₹{total.toFixed(2)}</span>
        </div>

        <form onSubmit={handleCheckout}>
          {error && <div className="alert">{error}</div>}

          <label className="field">
            <span>Delivery address</span>
            <textarea
              className="input" rows="3" required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Phone</span>
            <input
              className="input" required pattern="[0-9+\-\s]{7,15}"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>

          <button className="btn btn-primary full" disabled={busy}>
            {busy ? 'Placing order…' : `Place order · ₹${total.toFixed(2)}`}
          </button>

          {!user && (
            <p className="muted center">You'll be asked to log in first.</p>
          )}
        </form>
      </aside>
    </div>
  );
}
