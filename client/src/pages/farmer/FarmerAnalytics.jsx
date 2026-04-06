import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function FarmerAnalytics() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalEarnings: 0, totalOrders: 0, completedOrders: 0, pendingOrders: 0 });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch(`/api/analytics/farmer/${user.id}`).then(r => r.json()).then(setStats);
    fetch(`/api/orders?farmerId=${user.id}`).then(r => r.json()).then(setOrders);
  }, [user.id]);

  const paidOrders = orders.filter(o => o.paymentStatus === 'Paid');

  return (
    <div>
      <Navbar title="Earnings & Analytics" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Earnings Overview</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          <div className="stat-card">
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>💰</div>
            <div className="stat-value">₹{stats.totalEarnings}</div>
            <div className="stat-label">Total Earnings</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📦</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #3b82f6, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{stats.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{stats.completedOrders}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{stats.pendingOrders}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Payment History</h3>
          {paidOrders.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">💳</div><p>No payments received yet</p></div>
          ) : (
            <div className="table-container">
              <table>
                <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {paidOrders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: '600' }}>#{o.id}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>{o.items?.length || 0} items</td>
                      <td style={{ fontWeight: '700', color: '#22c55e' }}>₹{o.totalAmount}</td>
                      <td><span className="badge badge-success">Paid</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
