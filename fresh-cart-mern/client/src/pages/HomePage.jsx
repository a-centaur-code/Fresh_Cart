import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';

const EMPTY_FILTERS = {
  search: '', category: 'all',
  minPrice: '', maxPrice: '',
  sort: 'newest',
};

export default function HomePage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce so typing doesn't hammer the API
  useEffect(() => {
    const handle = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/products', {
          params: { ...filters, page, limit: 9 },
        });
        setData(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(handle);
  }, [filters, page]);

  const updateFilters = (next) => {
    setFilters(next);
    setPage(1);           // any filter change resets to page 1
  };

  return (
    <div className="page">
      <section className="hero">
        <h1>Fresh fruits, vegetables &amp; sprouts</h1>
        <p>Hand-picked from local farms, delivered same-day.</p>
      </section>

      <FilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() => updateFilters(EMPTY_FILTERS)}
      />

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card skeleton" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <div className="empty">
          <h3>No produce matched your filters</h3>
          <p>Try widening the price range or clearing the search.</p>
        </div>
      ) : (
        <>
          <p className="result-count">{data.total} item(s) found</p>
          <div className="grid">
            {data.items.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </>
      )}

      {data.pages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Prev
          </button>
          <span>Page {page} of {data.pages}</span>
          <button
            className="btn btn-ghost"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
