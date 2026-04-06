import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function DeliveryDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);
  const [orders, setOrders] = useState([]);
  const [todayStats, setTodayStats] = useState({ loginHours: 0, ordersCompleted: 0, earnings: 0 });
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState('0h 0m');

  const loadOrders = useCallback(() => {
    fetch(`/api/orders?deliveryPartnerId=${user.id}`).then(r => r.json()).then(data => {
      setOrders(data);
      const completed = data.filter(o => o.deliveryStatus === 'Delivered');
      const earnings = completed.reduce((s, o) => s + Math.round(o.totalAmount * 0.15), 0); // 15% commission
      setTodayStats(prev => ({ ...prev, ordersCompleted: completed.length, earnings }));
    });
  }, [user.id]);

  useEffect(() => { loadOrders(); const iv = setInterval(loadOrders, 5000); return () => clearInterval(iv); }, [loadOrders]);

  // Timer for login hours
  useEffect(() => {
    if (!isOnline || !startTime) return;
    const iv = setInterval(() => {
      const diff = Date.now() - startTime;
      const hours = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      setElapsed(`${hours}h ${mins}m`);
      setTodayStats(prev => ({ ...prev, loginHours: +(diff / 3600000).toFixed(1) }));
    }, 1000);
    return () => clearInterval(iv);
  }, [isOnline, startTime]);

  const toggleOnline = () => {
    if (!isOnline) {
      setIsOnline(true);
      setStartTime(Date.now());
      toast.success('You are now online! 🟢');
    } else {
      setIsOnline(false);
      setStartTime(null);
      toast('You are now offline', { icon: '🔴' });
    }
  };

  const activeOrders = orders.filter(o => o.deliveryStatus !== 'Delivered');
  const pendingCount = activeOrders.length;

  return (
    <div style={{ padding: '20px' }} className="fade-in">

      {/* Go Online/Offline Section */}
      <div style={{
        background: isOnline
          ? 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(22,163,74,0.06))'
          : 'linear-gradient(135deg, rgba(239,68,68,0.08), rgba(220,38,38,0.04))',
        border: `1px solid ${isOnline ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.15)'}`,
        borderRadius: '20px', padding: '28px', textAlign: 'center', marginBottom: '24px',
        transition: 'all 0.5s ease',
      }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>{isOnline ? '🟢' : '🔴'}</div>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '4px' }}>
          {isOnline ? 'You\'re Online' : 'You\'re Offline'}
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
          {isOnline ? `Active for ${elapsed}` : 'Go online to start receiving orders'}
        </p>
        <button onClick={toggleOnline} style={{
          padding: '14px 48px', borderRadius: '50px', border: 'none', cursor: 'pointer',
          fontSize: '16px', fontWeight: '800', transition: 'all 0.3s',
          background: isOnline ? 'linear-gradient(135deg, #dc2626, #ef4444)' : 'linear-gradient(135deg, #16a34a, #22c55e)',
          color: 'white', boxShadow: isOnline ? '0 8px 30px rgba(239,68,68,0.3)' : '0 8px 30px rgba(22,163,74,0.3)',
        }}>
          {isOnline ? '⏹ Go Offline' : '▶️ Go Online'}
        </button>

        {isOnline && (
          <button onClick={() => navigate('/delivery/online')} style={{
            display: 'block', margin: '12px auto 0', padding: '10px 32px',
            borderRadius: '12px', border: '1px solid rgba(34,197,94,0.3)',
            background: 'rgba(34,197,94,0.08)', color: '#4ade80',
            cursor: 'pointer', fontSize: '14px', fontWeight: '600',
          }}>
            📍 Open Map View
          </button>
        )}
      </div>

      {/* Today's Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Login Hours', value: isOnline ? elapsed : '0h', icon: '⏱️', color: '#3b82f6' },
          { label: 'Orders Today', value: todayStats.ordersCompleted, icon: '📦', color: '#8b5cf6' },
          { label: 'Earnings', value: `₹${todayStats.earnings}`, icon: '💰', color: '#22c55e' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px',
            padding: '18px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Active Deliveries */}
      {pendingCount > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>🔥 Active Deliveries</h3>
            <span className="badge badge-warning">{pendingCount} pending</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activeOrders.map(order => (
              <div key={order.id} onClick={() => navigate('/delivery/orders')}
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(245,158,11,0.2)',
                  borderRadius: '16px', padding: '18px', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ fontWeight: '700', fontSize: '15px' }}>Order #{order.id}</div>
                  <span className={`badge ${order.deliveryStatus === 'Assigned' ? 'badge-info' : 'badge-warning'}`}>
                    {order.deliveryStatus}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#94a3b8' }}>
                  <span>📍 {order.location}</span>
                  <span>⚖️ {order.totalWeight}kg</span>
                  <span style={{ color: '#22c55e', fontWeight: '700' }}>₹{order.totalAmount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats Card */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '16px', padding: '20px',
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📊 Your Profile</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { label: 'Vehicle Type', value: user.vehicleType || '—', icon: user.avatar || '🚚' },
            { label: 'Total Deliveries', value: orders.length, icon: '📦' },
            { label: 'Rating', value: '4.8 ⭐', icon: '⭐' },
            { label: 'Member Since', value: 'April 2026', icon: '📅' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                <span>{item.icon}</span> {item.label}
              </span>
              <span style={{ fontWeight: '600', fontSize: '14px', textTransform: 'capitalize' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
