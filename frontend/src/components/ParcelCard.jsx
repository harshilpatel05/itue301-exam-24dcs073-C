import { useState } from 'react';

const STATUS_COLORS = {
  booked: '#2541ff',
  'in-transit': '#f97316',
  'out-for-delivery': '#8b5cf6',
  delivered: '#16a34a',
  cancelled: '#71717a',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const [expanded, setExpanded] = useState(false);
  const badgeColor = STATUS_COLORS[status] || '#71717a';

  return (
    <div style={{
      border: '1px solid var(--ink)',
      padding: '18px 20px',
      marginBottom: '14px',
      backgroundColor: '#ffffff',
      boxShadow: '3px 3px 0px var(--cobalt)',
    }}>
      <div
        onClick={() => setExpanded((prev) => !prev)}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="sp-mono" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink)' }}>
            {trackingId}
          </span>
          {serviceType === 'express' && (
            <span className="sp-mono" style={{
              backgroundColor: 'var(--cobalt-soft)',
              color: 'var(--cobalt)',
              border: '1px solid var(--cobalt)',
              fontSize: '0.7rem',
              fontWeight: 600,
              padding: '2px 8px',
            }}>
              EXPRESS
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span key={status} className="sp-mono sp-text-swap" style={{
            backgroundColor: badgeColor,
            color: '#ffffff',
            fontSize: '0.72rem',
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: '9999px',
          }}>
            {status}
          </span>
          <span className="sp-mono" style={{ fontSize: '0.7rem', color: 'var(--muted)', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s ease' }}>
            ▼
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateRows: expanded ? '1fr' : '0fr',
          opacity: expanded ? 1 : 0,
          transition: 'grid-template-rows 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease',
        }}
      >
        <div style={{ overflow: 'hidden' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid var(--border)',
            fontSize: '0.88rem',
          }}>
            <div>
              <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem', marginBottom: '2px' }}>Destination</div>
              <div style={{ fontWeight: 500 }}>{destinationCity}</div>
            </div>
            <div>
              <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem', marginBottom: '2px' }}>Weight</div>
              <div style={{ fontWeight: 500 }}>{weightKg} kg</div>
            </div>
            <div>
              <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem', marginBottom: '2px' }}>Charge</div>
              <div style={{ fontWeight: 600 }}>₹{charge}</div>
            </div>
          </div>

          {status === 'booked' && onCancel && (
            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => onCancel(trackingId)}
                className="sp-btn-secondary"
                style={{ color: '#dc2626', borderColor: '#dc2626', boxShadow: '2px 2px 0px #fecaca' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParcelCard;
