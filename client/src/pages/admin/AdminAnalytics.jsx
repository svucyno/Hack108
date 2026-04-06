import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';

export default function AdminAnalytics() {
  const [marketPrices, setMarketPrices] = useState({});

  useEffect(() => {
    fetch('/api/market-prices').then(r => r.json()).then(setMarketPrices);
  }, []);

  const locations = Object.keys(marketPrices);
  const crops = locations.length > 0 ? Object.keys(marketPrices[locations[0]]) : [];

  return (
    <div>
      <Navbar title="Price Analytics" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Market Price Analytics</h2>

        <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📊 Price Comparison Across Markets</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Crop</th>
                  {locations.map(l => <th key={l} style={{ textTransform: 'capitalize' }}>{l}</th>)}
                  <th>Avg Price</th>
                  <th>Spread</th>
                </tr>
              </thead>
              <tbody>
                {crops.map(crop => {
                  const prices = locations.map(l => marketPrices[l][crop]);
                  const avg = (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(0);
                  const spread = Math.max(...prices) - Math.min(...prices);
                  return (
                    <tr key={crop}>
                      <td style={{ fontWeight: '600', textTransform: 'capitalize', color: '#f8fafc' }}>{crop}</td>
                      {prices.map((p, i) => (
                        <td key={i} style={{ color: p === Math.min(...prices) ? '#22c55e' : p === Math.max(...prices) ? '#ef4444' : '#94a3b8' }}>
                          ₹{p}/kg
                        </td>
                      ))}
                      <td style={{ fontWeight: '700', color: '#60a5fa' }}>₹{avg}/kg</td>
                      <td><span className={`badge ${spread > 5 ? 'badge-danger' : 'badge-success'}`}>₹{spread}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual price bars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {crops.map(crop => (
            <div key={crop} className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ fontWeight: '700', textTransform: 'capitalize', marginBottom: '16px' }}>{crop}</h4>
              {locations.map(loc => {
                const price = marketPrices[loc]?.[crop] || 0;
                const maxPrice = Math.max(...locations.map(l => marketPrices[l]?.[crop] || 0));
                const pct = (price / maxPrice) * 100;
                return (
                  <div key={loc} style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                      <span style={{ textTransform: 'capitalize', color: '#94a3b8' }}>{loc}</span>
                      <span style={{ fontWeight: '700', color: '#22c55e' }}>₹{price}/kg</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #16a34a, #22c55e)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
