import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function ConsumerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`/api/orders?consumerId=${user.id}`).then(r => r.json()).then(setOrders);
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }, [user.id]);

  const activeOrders = orders.filter(o => o.status !== 'Completed' && o.status !== 'Rejected');
  const totalSpent = orders.filter(o => o.paymentStatus === 'Paid').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div>
      <Navbar title="Consumer Dashboard" />
      <div className="fade-in">
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>
            Hello, {user.name}! 👋
          </h2>
          <p style={{ color: '#94a3b8' }}>Fresh produce, straight from the farm</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Total Spent', value: `₹${totalSpent}`, icon: '💰', color: '#22c55e' },
            { label: 'Total Orders', value: orders.length, icon: '📦', color: '#3b82f6' },
            { label: 'Active Orders', value: activeOrders.length, icon: '🚚', color: '#f59e0b' },
            { label: 'Products Available', value: products.length, icon: '🥬', color: '#8b5cf6' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-value" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}dd)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <span style={{ fontSize: '32px' }}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>🔥 Fresh Products</h3>
              <Link to="/consumer/products" style={{ color: '#22c55e', fontSize: '13px', textDecoration: 'none' }}>Browse All →</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {products.slice(0, 4).map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '32px' }}>{p.image}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{p.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>📍 {p.location}</div>
                  </div>
                  <div style={{ fontWeight: '700', color: '#22c55e' }}>₹{p.price}/{p.unit}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Recent Orders</h3>
              <Link to="/consumer/orders" style={{ color: '#22c55e', fontSize: '13px', textDecoration: 'none' }}>View All →</Link>
            </div>
            {orders.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📦</div><p>No orders yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {orders.slice(0, 4).map(o => (
                  <div key={o.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px' }}>Order #{o.id}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>₹{o.totalAmount} · {o.items?.length} items</div>
                    </div>
                    <span className={`badge ${o.status === 'Completed' ? 'badge-success' : o.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
