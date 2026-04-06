import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const roles = [
  { role: 'farmer', icon: '🧑‍🌾', label: 'Farmer', desc: 'Sell your produce directly', users: [
    { id: 'farmer1', name: 'Ravi Kumar (Tirupati)' },
    { id: 'farmer2', name: 'Lakshmi Devi (Nellore)' },
    { id: 'farmer3', name: 'Suresh Reddy (Guntur)' },
  ]},
  { role: 'consumer', icon: '🛒', label: 'Consumer', desc: 'Buy fresh from farms', users: [
    { id: 'consumer1', name: 'Priya Sharma' },
    { id: 'consumer2', name: 'Anil Verma' },
  ]},
  { role: 'admin', icon: '👨‍💼', label: 'Admin', desc: 'Manage the platform', users: [
    { id: 'admin1', name: 'Admin User' },
  ]},
  { role: 'delivery', icon: '🚚', label: 'Delivery Partner', desc: 'Deliver orders', users: [
    { id: 'delivery1', name: 'Venkat (Bike)' },
    { id: 'delivery2', name: 'Ramesh (Auto)' },
    { id: 'delivery3', name: 'Krishna (Tractor)' },
    { id: 'delivery4', name: 'Sai (Lorry)' },
  ]},
];

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!selectedUser) return toast.error('Please select a user');
    setLoading(true);
    try {
      const user = await login(selectedUser);
      toast.success(`Welcome, ${user.name}!`);
      navigate(`/${user.role}`);
    } catch {
      toast.error('Login failed');
    }
    setLoading(false);
  };

  const roleData = roles.find(r => r.role === selectedRole);

  return (
    <div className="login-container">
      <div className="login-card fade-in">
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🌿</div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', background: 'linear-gradient(135deg, #22c55e, #16a34a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FarmConnect
          </h1>
          <p style={{ color: '#94a3b8', marginTop: '8px', fontSize: '15px' }}>
            Farm-to-Home Marketplace
          </p>
        </div>

        {!selectedRole ? (
          <>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px', textAlign: 'center' }}>
              Select your role to continue
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {roles.map(r => (
                <div key={r.role} className="role-card" onClick={() => setSelectedRole(r.role)}>
                  <div className="role-icon">{r.icon}</div>
                  <div style={{ fontWeight: '700', fontSize: '15px' }}>{r.label}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <button
              onClick={() => { setSelectedRole(null); setSelectedUser(''); }}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              ← Back to roles
            </button>

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ fontSize: '48px', marginBottom: '8px' }}>{roleData.icon}</div>
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Login as {roleData.label}</h2>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label className="label">Select Demo User</label>
              <select
                className="input"
                value={selectedUser}
                onChange={e => setSelectedUser(e.target.value)}
              >
                <option value="">Choose a user...</option>
                {roleData.users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '16px', justifyContent: 'center' }}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? '⏳ Logging in...' : '🚀 Enter Dashboard'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: '#64748b' }}>
              Demo mode — no password required
            </div>
          </>
        )}
      </div>
    </div>
  );
}
