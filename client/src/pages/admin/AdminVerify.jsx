import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function AdminVerify() {
  const [farmers, setFarmers] = useState([]);

  const loadFarmers = () => fetch('/api/users?role=farmer').then(r => r.json()).then(setFarmers);
  useEffect(() => { loadFarmers(); }, []);

  const verifyFarmer = async (id) => {
    await fetch(`/api/users/${id}/verify`, { method: 'PUT' });
    toast.success('Farmer verified! ✅');
    loadFarmers();
  };

  const unverified = farmers.filter(f => !f.verified);
  const verified = farmers.filter(f => f.verified);

  return (
    <div>
      <Navbar title="Verify Farmers" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Farmer Verification</h2>

        {unverified.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f59e0b', marginBottom: '16px' }}>⏳ Pending Verification ({unverified.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {unverified.map(f => (
                <div key={f.id} className="glass-card" style={{ padding: '24px', border: '1px solid rgba(245,158,11,0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <span style={{ fontSize: '48px' }}>{f.avatar}</span>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '16px' }}>{f.name}</div>
                      <div style={{ fontSize: '13px', color: '#94a3b8' }}>📞 {f.phone}</div>
                      <div style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'capitalize' }}>📍 {f.location}</div>
                    </div>
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => verifyFarmer(f.id)}>
                    ✅ Verify Farmer
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#22c55e', marginBottom: '16px' }}>✅ Verified Farmers ({verified.length})</h3>
          {verified.length === 0 ? (
            <div className="glass-card empty-state"><div className="empty-state-icon">🧑‍🌾</div><p>No verified farmers yet</p></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {verified.map(f => (
                <div key={f.id} className="glass-card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '36px' }}>{f.avatar}</span>
                    <div>
                      <div style={{ fontWeight: '700' }}>{f.name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize' }}>📍 {f.location}</div>
                    </div>
                    <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Verified</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
