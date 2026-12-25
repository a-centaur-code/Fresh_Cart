import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_LABEL = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const BLANK_PRODUCT = {
  name: '', category: 'fruit', price: '', unit: 'kg',
  stock: '', image: '', description: '',
};

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('orders');

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(BLANK_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const loadProducts = async () => {
    try {
      const { data } = await api.get('/products/mine');
      setProducts(data);
    } catch (err) { setError(getErrorMessage(err)); }
  };

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/orders/vendor');
      setOrders(data);
    } catch (err) { setError(getErrorMessage(err)); }
  };

  useEffect(() => {
    loadProducts();
    loadOrders();
    const handler = () => loadOrders();
    window.addEventListener('order:update', handler);
    window.addEventListener('order:new', handler);
    return () => {
      window.removeEventListener('order:update', handler);
      window.removeEventListener('order:new', handler);
    };
  }, []);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        flash('Product updated');
      } else {
        await api.post('/products', payload);
        flash('Product added');
      }
      setForm(BLANK_PRODUCT);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const editProduct = (p) => {
    setEditingId(p._id);
    setTab('products');
    setForm({
      name: p.name, category: p.category, price: p.price, unit: p.unit,
      stock: p.stock, image: p.image || '', description: p.description || '',
    });
  };

  const removeProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      loadProducts();
      flash('Product removed');
    } catch (err) { setError(getErrorMessage(err)); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      loadOrders();
      flash(`Order marked ${STATUS_LABEL[status]}`);
    } catch (err) { setError(getErrorMessage(err)); }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>{user?.vendorName || 'Vendor'} dashboard</h2>
          <p className="muted">Manage your catalogue and fulfil orders.</p>
        </div>
        <div className="tabs">
          <button
            className={tab === 'orders' ? 'active' : ''}
            onClick={() => setTab('orders')}
          >
            Orders ({orders.filter((o) =>
              !['delivered', 'cancelled'].includes(o.status)
            ).length})
          </button>
          <button
            className={tab === 'products' ? 'active' : ''}
            onClick={() => setTab('products')}
          >
            Products ({products.length})
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {notice && <div className="notice">{notice}</div>}

      {tab === 'orders' && (
        <section className="stack">
          {orders.length === 0 && (
            <div className="empty"><h3>No orders yet</h3></div>
          )}

          {orders.map((o) => {
            const mine = o.items.filter(
              (i) => String(i.vendor) === String(user._id)
            );
            const mineTotal = mine.reduce((s, i) => s + i.price * i.qty, 0);

            return (
              <article key={o._id} className="panel">
                <header className="order-head">
                  <div>
                    <strong>#{o._id.slice(-6).toUpperCase()}</strong>
                    <span className="muted">
                      {' '}· {o.customer?.name} · {o.phone}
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

                <ul className="order-items">
                  {mine.map((i) => (
                    <li key={i.product}>
                      <span>{i.name} × {i.qty} {i.unit}</span>
                      <span>₹{(i.price * i.qty).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <p className="muted">Deliver to: {o.address}</p>

                <footer className="order-foot">
                  <strong>Your share ₹{mineTotal.toFixed(2)}</strong>
                  {!['delivered', 'cancelled'].includes(o.status) && (
                    <select
                      className="input"
                      value=""
                      onChange={(e) =>
                        e.target.value && updateOrderStatus(o._id, e.target.value)
                      }
                    >
                      <option value="">Update status…</option>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {tab === 'products' && (
        <div className="two-col">
          <section>
            <h3>Your products</h3>
            <ul className="cart-list">
              {products.map((p) => (
                <li key={p._id} className="cart-item">
                  <div className="cart-info">
                    <strong>{p.name}</strong>
                    <span className="muted">
                      {p.category} · ₹{p.price}/{p.unit} · stock {p.stock}
                    </span>
                  </div>
                  <button className="btn btn-ghost" onClick={() => editProduct(p)}>
                    Edit
                  </button>
                  <button
                    className="link-danger"
                    onClick={() => removeProduct(p._id)}
                  >Delete</button>
                </li>
              ))}
              {products.length === 0 && (
                <p className="muted">No products yet — add your first below.</p>
              )}
            </ul>
          </section>

          <aside className="panel">
            <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
            <form onSubmit={handleProductSubmit}>
              <label className="field">
                <span>Name</span>
                <input
                  className="input" required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>

              <div className="field-row">
                <label className="field">
                  <span>Category</span>
                  <select
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="fruit">Fruit</option>
                    <option value="vegetable">Vegetable</option>
                    <option value="sprout">Sprout</option>
                  </select>
                </label>

                <label className="field">
                  <span>Unit</span>
                  <select
                    className="input"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  >
                    {['kg', '500g', '250g', '300g', 'dozen', 'bunch', 'piece'].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="field-row">
                <label className="field">
                  <span>Price (₹)</span>
                  <input
                    className="input" type="number" min="0" step="0.01" required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Stock</span>
                  <input
                    className="input" type="number" min="0" required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </label>
              </div>

              <label className="field">
                <span>Image URL (optional)</span>
                <input
                  className="input"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </label>

              <label className="field">
                <span>Description</span>
                <textarea
                  className="input" rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <button className="btn btn-primary full">
                {editingId ? 'Save changes' : 'Add product'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-ghost full"
                  onClick={() => { setEditingId(null); setForm(BLANK_PRODUCT); }}
                >Cancel edit</button>
              )}
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
