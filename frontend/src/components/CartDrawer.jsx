import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    clearCart,
    totalAmount,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCheckout = async () => {
    setError('');
    if (!isAuthenticated) {
      setIsOpen(false);
      navigate('/login', { state: { message: 'Please log in to complete your order.' } });
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
        }),
      });
      clearCart();
      setIsOpen(false);
      navigate('/dashboard', { state: { orderSuccess: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={() => setIsOpen(false)}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Your Cart</h2>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '6px 10px' }}
            onClick={() => setIsOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer-items">
          {items.length === 0 ? (
            <p style={{ color: 'var(--muted)', marginTop: 24 }}>
              Your shopping cart is empty. Add items from the catalog to get started.
            </p>
          ) : (
            items.map((item) => (
              <div className="cart-item" key={item._id}>
                <img src={item.image} alt={item.name} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{item.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 6 }}>
                    ₹{item.price.toFixed(2)}
                  </div>
                  <div className="qty-controls">
                    <button type="button" onClick={() => updateQuantity(item._id, -1)}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item._id, 1)}>
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item._id)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--muted)' }}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem' }}>
              <span>Total</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%' }}
              disabled={submitting}
              onClick={handleCheckout}
            >
              {submitting ? 'Placing Order...' : isAuthenticated ? 'Checkout Now' : 'Login to Checkout'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
