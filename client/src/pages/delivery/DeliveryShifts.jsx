import { useState } from 'react';

export default function DeliveryShifts() {
  const [shifts] = useState([
    { id: 1, date: 'Today', start: '09:00 AM', end: '—', status: 'active', hours: '3h 45m', earnings: '₹285' },
    { id: 2, date: 'Yesterday', start: '08:30 AM', end: '06:00 PM', status: 'completed', hours: '9h 30m', earnings: '₹720' },
    { id: 3, date: 'Apr 3, 2026', start: '10:00 AM', end: '04:00 PM', status: 'completed', hours: '6h 00m', earnings: '₹450' },
    { id: 4, date: 'Apr 2, 2026', start: '07:00 AM', end: '03:00 PM', status: 'completed', hours: '8h 00m', earnings: '₹640' },
    { id: 5, date: 'Apr 1, 2026', start: '09:00 AM', end: '05:30 PM', status: 'completed', hours: '8h 30m', earnings: '₹690' },
  ]);

  const totalHours = '35h 45m';
  const avgHours = '7h 09m';

  return (
    <div style={{ padding: '20px' }} className="fade-in">
      <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>📅 My Shifts</h2>

      {/* Weekly Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(96,165,250,0.05))',
          border: '1px solid rgba(59,130,246,0.2)', borderRadius: '16px', padding: '20px', textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>This Week</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#60a5fa' }}>{totalHours}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Total Hours</div>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(167,139,250,0.05))',
          border: '1px solid rgba(139,92,246,0.2)', borderRadius: '16px', padding: '20px', textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>Daily Avg</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#a78bfa' }}>{avgHours}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Per Day</div>
        </div>
      </div>

      {/* Weekly Hours Bar Chart */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '16px', padding: '20px', marginBottom: '24px',
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>📊 Weekly Overview</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '120px' }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
            const hours = [8, 9.5, 6, 8.5, 3.75, 0, 0][i];
            const maxH = 10;
            const pct = (hours / maxH) * 100;
            const isToday = i === 4;
            return (
              <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{hours}h</div>
                <div style={{
                  width: '100%', maxWidth: '36px', borderRadius: '8px 8px 4px 4px',
                  height: `${Math.max(pct, 4)}%`,
                  background: isToday
                    ? 'linear-gradient(180deg, #f59e0b, #d97706)'
                    : hours > 0
                      ? 'linear-gradient(180deg, #3b82f6, #2563eb)'
                      : 'rgba(255,255,255,0.05)',
                  transition: 'height 0.5s ease',
                }} />
                <div style={{ fontSize: '11px', color: isToday ? '#fbbf24' : '#64748b', fontWeight: isToday ? '700' : '400' }}>{day}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shift History */}
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '14px' }}>📋 Shift History</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {shifts.map(shift => (
            <div key={shift.id} style={{
              background: 'rgba(255,255,255,0.03)', border: `1px solid ${shift.status === 'active' ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '14px', padding: '16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ fontWeight: '700', fontSize: '14px' }}>{shift.date}</div>
                <span className={`badge ${shift.status === 'active' ? 'badge-success' : 'badge-info'}`}>
                  {shift.status === 'active' ? '● Active' : 'Completed'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#94a3b8' }}>
                <span>🕐 {shift.start} → {shift.end}</span>
                <span>⏱️ {shift.hours}</span>
                <span style={{ color: '#22c55e', fontWeight: '700' }}>{shift.earnings}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
