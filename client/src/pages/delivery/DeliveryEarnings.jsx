import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function DeliveryEarnings() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch(`/api/orders?deliveryPartnerId=${user.id}`).then(r => r.json()).then(setOrders);
  }, [user.id]);

  const completed = orders.filter(o => o.deliveryStatus === 'Delivered');
  const totalEarnings = completed.reduce((s, o) => s + Math.round(o.totalAmount * 0.15), 0);
  const todayEarnings = totalEarnings; // Demo: all earnings treated as today
  const weeklyEarnings = totalEarnings;

  const earningHistory = completed.map(o => ({
    id: o.id, amount: Math.round(o.totalAmount * 0.15),
    date: new Date(o.createdAt).toLocaleDateString(),
    time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    items: o.items?.map(i => i.name).join(', ') || 'Items',
  }));

  return (
    <div style={{ padding: '20px' }} className="fade-in">
      <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>💰 Earnings</h2>

      {/* Earnings Summary Cards */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(22,163,74,0.06))',
        border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px',
        padding: '28px', textAlign: 'center', marginBottom: '24px',
      }}>
        <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Earnings</div>
        <div style={{ fontSize: '42px', fontWeight: '900', background: 'linear-gradient(135deg, #22c55e, #16a34a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          ₹{totalEarnings}
        </div>
        <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{completed.length} deliveries completed</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>Today</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#fbbf24' }}>₹{todayEarnings}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>This Week</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#60a5fa' }}>₹{weeklyEarnings}</div>
        </div>
      </div>

      {/* Earnings Breakdown */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>📊 Breakdown</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>🚚 Delivery Fee (15%)</span>
            <span style={{ fontWeight: '700', color: '#22c55e' }}>₹{totalEarnings}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>💡 Tips</span>
            <span style={{ fontWeight: '700', color: '#fbbf24' }}>₹0</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>🎁 Bonuses</span>
            <span style={{ fontWeight: '700', color: '#a78bfa' }}>₹0</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: '800', fontSize: '16px' }}>
            <span>Net Payout</span>
            <span style={{ color: '#22c55e' }}>₹{totalEarnings}</span>
          </div>
        </div>
      </div>

      {/* Earning History */}
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '14px' }}>📜 Recent Transactions</h3>
        {earningHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>💸</div>
            <p>No earnings yet. Start delivering!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {earningHistory.map(e => (
              <div key={e.id} style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px' }}>Order #{e.id}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{e.items}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{e.date} · {e.time}</div>
                </div>
                <div style={{ fontWeight: '800', color: '#22c55e', fontSize: '16px' }}>+₹{e.amount}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
