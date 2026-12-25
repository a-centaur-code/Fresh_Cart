const CATEGORIES = [
  { value: 'all',       label: 'All' },
  { value: 'fruit',     label: '🍎 Fruits' },
  { value: 'vegetable', label: '🥦 Vegetables' },
  { value: 'sprout',    label: '🌱 Sprouts' },
];

export default function FilterBar({ filters, onChange, onReset }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <section className="filters">
      <input
        className="input search"
        placeholder="Search mango, spinach, sprouts…"
        value={filters.search}
        onChange={(e) => set({ search: e.target.value })}
      />

      <div className="chips">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            className={`chip ${filters.category === c.value ? 'active' : ''}`}
            onClick={() => set({ category: c.value })}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="filter-row">
        <input
          className="input" type="number" min="0" placeholder="Min ₹"
          value={filters.minPrice}
          onChange={(e) => set({ minPrice: e.target.value })}
        />
        <input
          className="input" type="number" min="0" placeholder="Max ₹"
          value={filters.maxPrice}
          onChange={(e) => set({ maxPrice: e.target.value })}
        />
        <select
          className="input"
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value })}
        >
          <option value="newest">Newest first</option>
          <option value="priceAsc">Price: low → high</option>
          <option value="priceDesc">Price: high → low</option>
          <option value="nameAsc">Name: A → Z</option>
        </select>
        <button className="btn btn-ghost" onClick={onReset}>Reset</button>
      </div>
    </section>
  );
}
