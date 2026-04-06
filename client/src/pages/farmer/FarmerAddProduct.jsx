import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

const categories = ['vegetables', 'fruits', 'grains', 'spices', 'dairy'];
const emojiMap = { vegetables: '🥬', fruits: '🍎', grains: '🌾', spices: '🌶️', dairy: '🥛' };

export default function FarmerAddProduct() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', category: 'vegetables', price: '', unit: 'kg', stock: '', weight: '1' });
  const [pricing, setPricing] = useState(null);
  const [loadingPrice, setLoadingPrice] = useState(false);

  const fetchPricing = async () => {
    if (!form.name) return;
    setLoadingPrice(true);
    try {
      const res = await fetch('/api/get-local-price', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crop: form.name, location: user.location }),
      });
      const data = await res.json();
      setPricing(data);
    } catch { setPricing(null); }
    setLoadingPrice(false);
  };

  const useSuggestedPrice = () => {
    if (pricing?.suggestedPrice) {
      const suggested = Math.round((pricing.marketPrice + (parseFloat(form.price) || pricing.marketPrice)) / 2);
      setForm(f => ({ ...f, price: String(suggested) }));
      toast.success('Suggested price applied!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) return toast.error('Fill all fields');

    const product = {
      farmerId: user.id, name: form.name, category: form.category,
      price: parseFloat(form.price), unit: form.unit, stock: parseInt(form.stock),
      weight: parseFloat(form.weight), location: user.location,
      image: emojiMap[form.category] || '🌿',
      marketPrice: pricing?.marketPrice || parseFloat(form.price),
      suggestedPrice: pricing?.suggestedPrice || parseFloat(form.price),
    };

    const res = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(product) });
    if (res.ok) { toast.success('Product added!'); navigate('/farmer/products'); }
  };

  return (
    <div>
      <Navbar title="Add Product" />
      <div className="fade-in" style={{ maxWidth: '800px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Add New Product</h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '20px' }}>
              <label className="label">Product Name</label>
              <input className="input" placeholder="e.g., Tomato" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} onBlur={fetchPricing} />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <div>
                <label className="label">Price (₹)</label>
                <input className="input" type="number" placeholder="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
              </div>
              <div>
                <label className="label">Unit</label>
                <select className="input" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
                  <option value="kg">Kg</option><option value="dozen">Dozen</option><option value="piece">Piece</option><option value="litre">Litre</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div>
                <label className="label">Stock</label>
                <input className="input" type="number" placeholder="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
              </div>
              <div>
                <label className="label">Weight per unit (kg)</label>
                <input className="input" type="number" step="0.1" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              🌿 Add Product
            </button>
          </form>

          <div>
            <div className="pricing-panel" style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🤖 Smart Pricing Panel</h3>
              {loadingPrice ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>Loading prices...</div>
              ) : pricing?.marketPrice ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>📍 Location</span>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{user.location}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>📊 Market Price</span>
                    <span style={{ fontWeight: '700', color: '#60a5fa' }}>₹{pricing.marketPrice}/kg</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>🧑‍🌾 Your Price</span>
                    <span style={{ fontWeight: '700', color: '#22c55e' }}>₹{form.price || '—'}/kg</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>🤖 Suggested</span>
                    <span style={{ fontWeight: '700', color: '#fbbf24' }}>
                      ₹{Math.round((pricing.marketPrice + (parseFloat(form.price) || pricing.marketPrice)) / 2)}/kg
                    </span>
                  </div>
                  <button type="button" className="btn btn-warning btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={useSuggestedPrice}>
                    ✨ Use Suggested Price
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '14px' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
                  Enter a crop name to see market pricing data
                </div>
              )}
            </div>

            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px' }}>💡 Pricing Tips</h4>
              <ul style={{ fontSize: '13px', color: '#94a3b8', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>• Prices are fetched from nearby mandi rates</li>
                <li>• Suggested price = (Market + Your price) / 2</li>
                <li>• Competitive pricing attracts more customers</li>
                <li>• Prices update based on your location</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
