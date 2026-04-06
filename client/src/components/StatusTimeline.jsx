export default function StatusTimeline({ status }) {
  const steps = ['Ordered', 'Assigned', 'Picked Up', 'Delivered'];
  const icons = ['🛒', '🚚', '📦', '✅'];
  const statusMap = {
    'Pending': 0, 'Paid': 0, 'Accepted': 1,
    'Assigned': 1, 'Picked Up': 2, 'Out for Delivery': 2, 'Delivered': 3, 'Completed': 3,
  };
  const currentStep = statusMap[status] ?? 0;

  return (
    <div className="timeline">
      {steps.map((step, i) => (
        <div key={step} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          <div className="timeline-step">
            <div className={`timeline-dot ${i <= currentStep ? 'active' : 'inactive'}`}>
              {icons[i]}
            </div>
            <span className="timeline-label" style={{ color: i <= currentStep ? '#4ade80' : undefined }}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`timeline-line ${i < currentStep ? 'active' : ''}`} />
          )}
        </div>
      ))}
    </div>
  );
}
