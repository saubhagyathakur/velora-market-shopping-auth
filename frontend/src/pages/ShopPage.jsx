import { useEffect, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { apiRequest } from '../api';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Accessories'];

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (search.trim()) params.set('search', search.trim());
        const data = await apiRequest(`/products?${params.toString()}`);
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [category, search]);

  return (
    <main className="container">
      <section className="hero">
        <div>
          <h1 className="hero-title">Curated everyday objects, built to last.</h1>
          <p className="hero-sub">
            Browse our collection, add items to your cart, and sign in to track your orders from your protected dashboard.
          </p>
        </div>
      </section>

      <section className="toolbar">
        <div className="pill-group">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-box">
          <Search size={16} color="var(--muted)" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)', paddingBottom: 64 }}>Loading products...</p>
      ) : products.length === 0 ? (
        <p style={{ color: 'var(--muted)', paddingBottom: 64 }}>No products match your filter.</p>
      ) : (
        <section className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product._id}>
              <div className="product-img-wrap">
                <img src={product.image} alt={product.name} loading="lazy" />
                <span className="product-cat">{product.category}</span>
              </div>
              <div className="product-body">
                <h3 className="product-title">{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                <div className="product-footer">
                  <div>
                    <div className="price">₹{product.price.toFixed(2)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={product.stock <= 0}
                    onClick={() => addItem(product)}
                  >
                    <Plus size={15} /> Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
