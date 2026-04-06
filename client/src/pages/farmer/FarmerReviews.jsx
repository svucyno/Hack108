import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function FarmerReviews() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`/api/products?farmerId=${user.id}`).then(r => r.json()).then(setProducts);
  }, [user.id]);

  const allReviews = products.flatMap(p => (p.reviews || []).map(r => ({ ...r, productName: p.name, productImage: p.image })));

  return (
    <div>
      <Navbar title="Reviews" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Customer Reviews</h2>

        {allReviews.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">⭐</div>
            <h3>No reviews yet</h3>
            <p style={{ color: '#64748b' }}>Reviews will appear after customers receive their orders</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {allReviews.map((r, i) => (
              <div key={i} className="glass-card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>{r.productImage}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700' }}>{r.productName}</div>
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>by {r.name} · {r.date}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {[1,2,3,4,5].map(s => (
                      <span key={s} style={{ color: s <= r.rating ? '#fbbf24' : '#334155', fontSize: '18px' }}>★</span>
                    ))}
                  </div>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
