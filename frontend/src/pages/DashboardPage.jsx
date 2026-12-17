import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, LogOut, Package, Shield, UserCheck, PlusCircle } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const formatCountdown = (expiresAt) => {
  if (!expiresAt) return 'N/A';
  const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
};

export default function DashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dashboard, setDashboard] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin product creation state
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '15',
  });
  const [adminMessage, setAdminMessage] = useState('');

  const loadDashboard = async () => {
    try {
      const data = await apiRequest('/auth/dashboard');
      setDashboard(data);
      setCountdown(formatCountdown(data.tokenExpiresAt));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!dashboard?.tokenExpiresAt) return;
    const interval = setInterval(() => {
      setCountdown(formatCountdown(dashboard.tokenExpiresAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [dashboard?.tokenExpiresAt]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setAdminMessage('');
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock),
        }),
      });
      setNewProduct({ name: '', description: '', price: '', category: 'Electronics', stock: '15' });
      setAdminMessage('Product added to catalog!');
      loadDashboard();
    } catch (err) {
      setAdminMessage(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container dashboard">
        <p style={{ color: 'var(--muted)' }}>Loading protected dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container dashboard">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const { user, tokenExpiresAt, stats, recentOrders, adminSummary } = dashboard;

  return (
    <main className="container dashboard">
      <div className="dash-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
              <Shield size={12} /> {user.role}
            </span>
          </div>
          <h1>Welcome, {user.name}</h1>
          <p style={{ color: 'var(--muted)' }}>
            Protected account dashboard &amp; shopping activity
          </p>
        </div>

        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          <LogOut size={16} /> Log Out
        </button>
      </div>

      {location.state?.orderSuccess && (
        <div className="alert alert-success">
          Order placed successfully! Your order is now listed below.
        </div>
      )}

      <section className="dash-grid">
        <div className="card">
          <div className="card-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <UserCheck size={14} /> User Information
          </div>
          <div className="info-list">
            <div className="info-row">
              <span>Name</span>
              <strong>{user.name}</strong>
            </div>
            <div className="info-row">
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>
            <div className="info-row">
              <span>Role</span>
              <strong style={{ textTransform: 'capitalize' }}>{user.role}</strong>
            </div>
            <div className="info-row">
              <span>Member Since</span>
              <strong>{new Date(user.createdAt).toLocaleDateString()}</strong>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={14} /> JWT Session &amp; Expiration
          </div>
          <div className="card-value" style={{ marginBottom: 10 }}>{countdown}</div>
          <div className="info-list">
            <div className="info-row">
              <span>Status</span>
              <strong style={{ color: 'var(--success)' }}>Authenticated</strong>
            </div>
            <div className="info-row">
              <span>Expires At</span>
              <strong>
                {tokenExpiresAt ? new Date(tokenExpiresAt).toLocaleTimeString() : 'N/A'}
              </strong>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Package size={14} /> Shopping Summary
          </div>
          <div className="card-value" style={{ marginBottom: 10 }}>
            ₹{stats.totalSpent.toFixed(2)}
          </div>
          <div className="info-list">
            <div className="info-row">
              <span>Total Orders</span>
              <strong>{stats.orderCount}</strong>
            </div>
            <div className="info-row">
              <span>Authorization</span>
              <strong>{user.role === 'admin' ? 'Admin + Shopper' : 'Shopper'}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 28 }}>
        <div className="card-label">Recent Orders</div>
        {recentOrders.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            You haven&apos;t placed any orders yet. Visit the Shop tab to add items to your cart.
          </p>
        ) : (
          recentOrders.map((order) => (
            <div className="order-row" key={order._id}>
              <div>
                <div style={{ fontWeight: 600 }}>
                  Order #{order._id.slice(-6).toUpperCase()}
                </div>
                <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                  {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>₹{order.totalAmount.toFixed(2)}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--success)' }}>{order.status}</div>
              </div>
            </div>
          ))
        )}
      </section>

      {user.role === 'admin' && (
        <section className="card">
          <div className="card-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <PlusCircle size={14} /> Admin Authorization Panel — Add Store Product
          </div>
          {adminSummary && (
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 16 }}>
              Store Overview: {adminSummary.totalProducts} products · {adminSummary.totalOrders} orders ·{' '}
              {adminSummary.totalUsers} registered users
            </p>
          )}
          {adminMessage && <div className="alert alert-info">{adminMessage}</div>}
          <form
            onSubmit={handleCreateProduct}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}
          >
            <input
              className="form-control"
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              required
            />
            <input
              className="form-control"
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.01"
              className="form-control"
              placeholder="Price (₹)"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              required
            />
            <select
              className="form-control"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            >
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Home">Home</option>
              <option value="Accessories">Accessories</option>
            </select>
            <button type="submit" className="btn btn-accent">
              Add Product
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
