import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import StatusTimeline from '../../components/StatusTimeline';
import toast from 'react-hot-toast';

export default function ConsumerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const loadOrders = () => {
    fetch(`/api/orders?consumerId=${user.id}`).then(r => r.json()).then(setOrders);
  };

  useEffect(() => { loadOrders(); const iv = setInterval(loadOrders, 5000); return () => clearInterval(iv); }, [user.id]);

  const submitReview = async () => {
    if (!reviewModal) return;
    for (const item of reviewModal.items) {
      await fetch(`/api/products/${item.productId}/review`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consumerId: user.id, name: user.name, ...reviewForm }),
      });
    }
    toast.success('Review submitted! ⭐');
    setReviewModal(null);
    setReviewForm({ rating: 5, comment: '' });
  };

  return (
    <div>
      <Navbar title="My Orders" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Order History</h2>

        {orders.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">📦</div>
            <h3>No orders yet</h3>
            <p style={{ color: '#64748b', marginTop: '8px' }}>Start shopping to place your first order!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map(order => (
              <div key={order.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontWeight: '700', fontSize: '16px' }}>Order #{order.id}</h3>
                    <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                      {new Date(order.createdAt).toLocaleDateString()} · {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      💳 {order.paymentStatus}
                    </span>
                    <span className={`badge ${order.status === 'Completed' ? 'badge-success' : order.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  {order.items?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '24px' }}>{item.image}</span>
                      <span style={{ flex: 1, fontWeight: '600', fontSize: '14px' }}>{item.name} x{item.quantity}</span>
                      <span style={{ fontWeight: '700', color: '#22c55e' }}>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '16px' }}>
                  <span style={{ color: '#94a3b8' }}>Total: <strong style={{ color: '#f8fafc' }}>₹{order.totalAmount}</strong></span>
                  {order.vehicleType && <span style={{ color: '#94a3b8' }}>🚚 {order.vehicleType}</span>}
                </div>

                <StatusTimeline status={order.deliveryStatus || order.status} />

                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  {(order.deliveryStatus === 'Picked Up' || order.deliveryStatus === 'Out for Delivery') && (
                    <Link to={`/consumer/tracking/${order.id}`} className="btn btn-primary btn-sm">📍 Track Live</Link>
                  )}
                  {order.status === 'Completed' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => setReviewModal(order)}>⭐ Write Review</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {reviewModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
            onClick={() => setReviewModal(null)}>
            <div className="glass-card" style={{ padding: '32px', maxWidth: '400px', width: '100%' }} onClick={e => e.stopPropagation()}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>⭐ Write a Review</h3>
              <div style={{ marginBottom: '16px' }}>
                <label className="label">Rating</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[1,2,3,4,5].map(s => (
                    <button key={s} onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                      style={{ background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', color: s <= reviewForm.rating ? '#fbbf24' : '#334155' }}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label className="label">Comment</label>
                <textarea className="input" rows={3} placeholder="Share your experience..." value={reviewForm.comment}
                  onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-primary" onClick={submitReview}>Submit Review</button>
                <button className="btn btn-secondary" onClick={() => setReviewModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
