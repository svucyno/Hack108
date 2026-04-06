import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const vehicleTypes = [
  { type: 'bike', icon: '🏍️', label: 'Bike', desc: '0-50 kg deliveries', capacity: '50 kg' },
  { type: 'auto', icon: '🛺', label: 'Auto', desc: '50-200 kg deliveries', capacity: '200 kg' },
  { type: 'tractor', icon: '🚜', label: 'Tractor', desc: '200-1000 kg deliveries', capacity: '1000 kg' },
  { type: 'lorry', icon: '🚛', label: 'Lorry', desc: '1000+ kg deliveries', capacity: '2000 kg' },
];

export default function DeliveryRegister() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: personal, 2: vehicle, 3: documents
  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: '',
    vehicleType: '', vehicleNumber: '', licenseNumber: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.vehicleType || !form.vehicleNumber) {
      return toast.error('Please fill all required fields');
    }
    setLoading(true);
    // Demo mode: login as delivery1
    try {
      const user = await login('delivery1');
      toast.success(`Welcome aboard, ${user.name}! 🎉`);
      navigate('/delivery');
    } catch {
      toast.error('Registration failed');
    }
    setLoading(false);
  };

  const handleDemoLogin = async (userId) => {
    setLoading(true);
    try {
      const user = await login(userId);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/delivery');
    } catch {
      toast.error('Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div style={{ width: '100%', maxWidth: '520px', position: 'relative', zIndex: 1 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🚚</div>
          <h1 style={{ fontSize: '28px', fontWeight: '900', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FarmConnect Partner
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>Deliver fresh produce, earn more</p>
        </div>

        {/* Quick Demo Login */}
        <div className="glass-card" style={{ padding: '20px', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#94a3b8', marginBottom: '12px' }}>QUICK DEMO LOGIN</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {[
              { id: 'delivery1', name: 'Venkat', vehicle: '🏍️ Bike' },
              { id: 'delivery2', name: 'Ramesh', vehicle: '🛺 Auto' },
              { id: 'delivery3', name: 'Krishna', vehicle: '🚜 Tractor' },
              { id: 'delivery4', name: 'Sai', vehicle: '🚛 Lorry' },
            ].map(d => (
              <button key={d.id} onClick={() => handleDemoLogin(d.id)}
                style={{
                  padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'left',
                  color: '#f8fafc', transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.target.style.background = 'rgba(245,158,11,0.1)'}
                onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div style={{ fontWeight: '600', fontSize: '14px' }}>{d.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{d.vehicle}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Registration Form */}
        <div className="glass-card" style={{ padding: '28px' }}>
          {/* Progress Steps */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '28px' }}>
            {[1, 2, 3].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: s < 3 ? 1 : 'none' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '13px', fontWeight: '700',
                  background: step >= s ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : 'rgba(255,255,255,0.06)',
                  color: step >= s ? '#0f172a' : '#64748b',
                  transition: 'all 0.3s',
                }}>{s}</div>
                {s < 3 && <div style={{ flex: 1, height: '2px', margin: '0 8px', background: step > s ? '#f59e0b' : 'rgba(255,255,255,0.06)', transition: 'all 0.3s' }} />}
              </div>
            ))}
          </div>

          {/* Step 1: Personal Details */}
          {step === 1 && (
            <div className="fade-in">
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>👤 Personal Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label">Full Name *</label>
                  <input className="input" placeholder="Enter your full name" value={form.name} onChange={e => handleChange('name', e.target.value)} />
                </div>
                <div>
                  <label className="label">Phone Number *</label>
                  <input className="input" placeholder="+91 98765 43210" value={form.phone} onChange={e => handleChange('phone', e.target.value)} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={e => handleChange('email', e.target.value)} />
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input" placeholder="e.g., Tirupati" value={form.city} onChange={e => handleChange('city', e.target.value)} />
                </div>
                <button className="btn btn-warning" style={{ width: '100%', justifyContent: 'center', padding: '14px' }} onClick={() => setStep(2)}>
                  Next → Vehicle Details
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Vehicle Details */}
          {step === 2 && (
            <div className="fade-in">
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>🚗 Vehicle Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label">Select Vehicle Type *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '4px' }}>
                    {vehicleTypes.map(v => (
                      <div key={v.type} onClick={() => handleChange('vehicleType', v.type)}
                        style={{
                          padding: '16px', borderRadius: '14px', cursor: 'pointer', textAlign: 'center',
                          transition: 'all 0.3s',
                          background: form.vehicleType === v.type ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.03)',
                          border: `2px solid ${form.vehicleType === v.type ? '#f59e0b' : 'rgba(255,255,255,0.06)'}`,
                        }}>
                        <div style={{ fontSize: '32px', marginBottom: '6px' }}>{v.icon}</div>
                        <div style={{ fontWeight: '700', fontSize: '14px' }}>{v.label}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{v.capacity}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Vehicle Number *</label>
                  <input className="input" placeholder="AP 09 XX 1234" value={form.vehicleNumber} onChange={e => handleChange('vehicleNumber', e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-warning" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(3)}>Next →</button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Documents */}
          {step === 3 && (
            <div className="fade-in">
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>📄 Documents</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label">Driving License Number</label>
                  <input className="input" placeholder="AP-XXXXXXXX" value={form.licenseNumber} onChange={e => handleChange('licenseNumber', e.target.value)} />
                </div>
                <div>
                  <label className="label">Upload License Photo</label>
                  <div style={{
                    padding: '32px', borderRadius: '14px', border: '2px dashed rgba(255,255,255,0.1)',
                    textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.02)',
                  }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📸</div>
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>Tap to upload or drag & drop</div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>JPG, PNG up to 5MB</div>
                  </div>
                </div>
                <div>
                  <label className="label">Upload Vehicle RC</label>
                  <div style={{
                    padding: '32px', borderRadius: '14px', border: '2px dashed rgba(255,255,255,0.1)',
                    textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.02)',
                  }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📄</div>
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>Tap to upload vehicle RC</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(2)}>← Back</button>
                  <button className="btn btn-warning" style={{ flex: 1, justifyContent: 'center', padding: '14px', fontWeight: '800' }}
                    onClick={handleSubmit} disabled={loading}>
                    {loading ? '⏳ Registering...' : '🚀 Start Delivering'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
