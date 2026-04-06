import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);

  const loadComplaints = () => fetch('/api/complaints').then(r => r.json()).then(setComplaints);
  useEffect(() => { loadComplaints(); }, []);

  const resolveComplaint = async (id) => {
    await fetch(`/api/complaints/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    toast.success('Complaint resolved');
    loadComplaints();
  };

  return (
    <div>
      <Navbar title="Complaints" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Customer Complaints</h2>

        {complaints.length === 0 ? (
          <div className="glass-card empty-state"><div className="empty-state-icon">📝</div><h3>No complaints</h3></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {complaints.map(c => (
              <div key={c.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontWeight: '700', fontSize: '16px' }}>{c.subject}</h3>
                    <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                      By {c.userName} ({c.userId}) · {new Date(c.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`badge ${c.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
                    {c.status}
                  </span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6', marginBottom: '16px' }}>
                  {c.message}
                </p>
                {c.status === 'pending' && (
                  <button className="btn btn-primary btn-sm" onClick={() => resolveComplaint(c.id)}>
                    ✅ Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
