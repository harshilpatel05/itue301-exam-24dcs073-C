import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CustomSelect from '../components/CustomSelect';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BookParcelPage = () => {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Derived during render, not stored in state
  const numericWeight = Number(weightKg) || 0;
  const base = 50 + 20 * numericWeight;
  const estimate = Math.round(serviceType === 'express' ? base * 1.5 : base);

  useEffect(() => {
    fetch(`${API_URL}/api/v1/hubs`)
      .then((res) => res.json())
      .then((data) => {
        if (data.hubs) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) setOriginHubId(firstOperational._id);
        }
      })
      .catch(() => setError('Failed to load hubs'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      setTrackingId(data.parcel.trackingId);
      showToast(`Parcel booked! Tracking ID: ${data.parcel.trackingId}`);
      setDestinationCity('');
      setWeightKg(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedHub = hubs.find((h) => h._id === originHubId);

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        minHeight: 'calc(100vh - 61px)',
        width: '100%',
      }}
    >
      <div
        className="sp-dot-matrix"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.setProperty('--mx', '-999px');
          e.currentTarget.style.setProperty('--my', '-999px');
        }}
        style={{ padding: '40px 48px', borderRight: '1px solid var(--ink)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
      >
        <div style={{ maxWidth: '520px', width: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '6px' }}>DISPATCH · NEW BOOKING</div>
          <h1 className="sp-serif" style={{ fontSize: '2.4rem', margin: '0 0 24px 0' }}>
            Book a parcel.
          </h1>

          <div className="sp-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {error && (
              <p style={{ padding: '10px 12px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#991b1b', fontSize: '0.85rem', margin: 0 }}>
                {error}
              </p>
            )}
            {trackingId && (
              <div style={{ padding: '12px', border: '1px solid var(--cobalt)', backgroundColor: 'var(--cobalt-soft)', color: 'var(--ink)', fontSize: '0.9rem' }}>
                Parcel booked! Tracking ID: <strong className="sp-mono">{trackingId}</strong>
              </div>
            )}

            <label>
              <span className="sp-mono" style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Origin Hub</span>
              <CustomSelect
                value={originHubId}
                onChange={setOriginHubId}
                placeholder="Select origin hub..."
                options={hubs.map((hub) => ({
                  value: hub._id,
                  label: `${hub.name}-${hub.city}-${hub.pincode}`,
                  disabled: !hub.isOperational,
                  dotColor: hub.isOperational ? '#16a34a' : '#dc2626',
                }))}
              />
            </label>

            <label>
              <span className="sp-mono" style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Destination City</span>
              <input
                className="sp-input"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <label>
                <span className="sp-mono" style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Weight (kg)</span>
                <input
                  className="sp-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </label>

              <label>
                <span className="sp-mono" style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Service Type</span>
                <CustomSelect
                  value={serviceType}
                  onChange={setServiceType}
                  options={[
                    { value: 'standard', label: 'Standard' },
                    { value: 'express', label: 'Express (1.5x)' },
                  ]}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '40px 48px', backgroundColor: 'var(--cobalt)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="sp-receipt-jagged" style={{ width: '100%', maxWidth: '430px', padding: '42px 30px' }}>
          <div style={{ textAlign: 'center', marginBottom: '18px' }}>
            <div className="sp-mono" style={{ color: 'var(--cobalt)', fontWeight: 600, letterSpacing: '0.1em' }}>
              SWIFTPARCEL LOGISTICS PVT. LTD.
            </div>
            <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem', marginTop: '4px' }}>
              GSTIN: 24AABCS1234F1Z5 · REG. COURIER
            </div>
            <h2 className="sp-serif" style={{ fontSize: '1.9rem', margin: '10px 0 4px 0' }}>Order Summary</h2>
            <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem' }}>
              DATE: {new Date().toLocaleDateString('en-IN')} · PRE-DISPATCH
            </div>
          </div>

          <div style={{ borderTop: '1px dashed var(--border)', borderBottom: '1px dashed var(--border)', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--muted)' }}>Origin Hub</span>
              <span style={{ fontWeight: 500, textAlign: 'right' }}>{selectedHub ? `${selectedHub.name} (${selectedHub.city})` : '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--muted)' }}>Destination City</span>
              <span style={{ fontWeight: 500 }}>{destinationCity || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--muted)' }}>Base Handling Fee</span>
              <span className="sp-mono">₹50</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--muted)' }}>Weight Charge ({numericWeight} kg × ₹20)</span>
              <span className="sp-mono">₹{Math.round(20 * numericWeight)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--muted)' }}>Service Type</span>
              <span className="sp-mono">{serviceType === 'express' ? 'Express (1.5x)' : 'Standard (1x)'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0' }}>
            <span className="sp-mono" style={{ color: 'var(--muted)' }}>Estimated charge:</span>
            <strong key={estimate} className="sp-text-swap" style={{ fontSize: '1.55rem', color: 'var(--cobalt)' }}>₹{estimate}</strong>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', marginBottom: '18px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
              required
              style={{ width: '16px', height: '16px', accentColor: 'var(--cobalt)', cursor: 'pointer' }}
            />
            <span>I have verified the order details</span>
          </label>

          <button type="submit" disabled={submitting || !verified} className="sp-btn-primary" style={{ width: '100%' }}>
            {submitting ? 'Booking...' : 'Confirm & Book Parcel →'}
          </button>

          <div className="sp-mono" style={{ color: 'var(--muted)', fontSize: '0.68rem', textAlign: 'center', marginTop: '16px' }}>
            Thank you for using our services!
          </div>
        </div>
      </div>
    </form>
  );
};

export default BookParcelPage;
