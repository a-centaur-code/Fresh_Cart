import { useState } from 'react';
import { useCart } from '../context/CartContext';

const EMOJI = { fruit: '🍎', vegetable: '🥦', sprout: '🌱' };

export default function ProductCard({ product }) {
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    add(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="card">
      <div className="card-media">
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <span className="emoji">{EMOJI[product.category] || '🥕'}</span>
        )}
        {outOfStock && <span className="badge badge-danger">Out of stock</span>}
      </div>

      <div className="card-body">
        <span className="tag">{product.category}</span>
        <h3>{product.name}</h3>
        {product.description && <p className="muted">{product.description}</p>}
        <p className="vendor-line">
          by {product.vendor?.vendorName || product.vendor?.name || 'Fresh vendor'}
        </p>

        <div className="card-foot">
          <div>
            <strong className="price">₹{product.price}</strong>
            <span className="unit"> / {product.unit}</span>
            <div className="stock">{product.stock} {product.unit} available</div>
          </div>
          <button
            className="btn btn-primary"
            disabled={outOfStock}
            onClick={handleAdd}
          >
            {justAdded ? '✓ Added' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}
