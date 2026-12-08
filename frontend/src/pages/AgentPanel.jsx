import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MatrixLoader from '../components/MatrixLoader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_COLORS = {
  booked: '#2541ff',
  'in-transit': '#f97316',
  'out-for-delivery': '#8b5cf6',
  delivered: '#16a34a',
  cancelled: '#71717a',
};
const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const AgentPanel = () => {
  const { role, token } = useAuth();
  const { showToast } = useToast();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('parcels');
  const [showHubModal, setShowHubModal] = useState(false);
  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');
  const [hubError, setHubError] = useState('');
  const [creatingHub, setCreatingHub] = useState(false);

  useEffect(() => {
    if (role !== 'agent' && role !== 'admin') return;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
          new Promise((r) => setTimeout(r, 3000)),
        ]);
        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();
        if (!parcelsRes.ok) throw new Error(parcelsData.message || 'Failed to load parcels');
        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [role, token]);

  if (role !== 'agent' && role !== 'admin') {
    return <Navigate to="/my-parcels" replace />;
  }

  const advanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Failed to update status', 'error');
        return;
      }
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? { ...p, status: data.parcel.status } : p)));
      showToast(`${parcel.trackingId} moved to ${data.parcel.status}`);
    } catch {
      alert('Network error updating parcel status');
    }
  };

  const toggleHub = async (hubId) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Failed to toggle hub', 'error');
        return;
      }
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      showToast(`${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Non-Operational'}`);
    } catch {
      alert('Network error toggling hub');
    }
  };

  const handleCreateHub = async (e) => {
    e.preventDefault();
    setHubError('');
    setCreatingHub(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: hubName, city: hubCity, pincode: hubPincode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create hub');
      setHubs((prev) => [...prev, data.hub]);
      showToast(`Hub "${data.hub.name}" created!`);
      setHubName('');
      setHubCity('');
      setHubPincode('');
      setShowHubModal(false);
    } catch (err) {
      setHubError(err.message);
    } finally {
      setCreatingHub(false);
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '32px auto', padding: '0 32px' }}>
      <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '6px' }}>OPERATIONS · AGENT</div>
      <h1 className="sp-serif" style={{ fontSize: '2.4rem', margin: '0 0 18px 0' }}>
        Agent Panel
      </h1>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('parcels')}
          className={activeTab === 'parcels' ? 'sp-btn-primary' : 'sp-btn-secondary'}
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          Parcels ({parcels.length})
        </button>
        <button
          onClick={() => setActiveTab('hubs')}
          className={activeTab === 'hubs' ? 'sp-btn-primary' : 'sp-btn-secondary'}
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          Manage Hubs ({hubs.length})
        </button>
      </div>

      {loading && <MatrixLoader label="Loading operations data..." />}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && activeTab === 'parcels' && (
        <div key="tab-parcels" className="sp-page-transition">
          <h2 className="sp-mono" style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '12px' }}>
            PARCELS ({parcels.length})
          </h2>
          {parcels.length === 0 ? (
            <p style={{ color: 'var(--muted)', marginBottom: '24px' }}>No parcels booked yet.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', marginBottom: '36px' }}>
              {parcels.map((p) => {
                const idx = FLOW.indexOf(p.status);
                const nextStatus = idx !== -1 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                return (
                  <div key={p._id} className="sp-card" style={{ position: 'relative', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px', gap: '12px' }}>
                    <span
                      title={p.status}
                      style={{
                        position: 'absolute',
                        top: '14px',
                        right: '14px',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: STATUS_COLORS[p.status] || '#71717a',
                      }}
                    />
                    <div>
                      <div className="sp-mono" style={{ fontWeight: 600, marginBottom: '8px' }}>{p.trackingId}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                        <div>Customer: <span style={{ color: 'var(--ink)' }}>{p.customerId?.name || 'Customer'}</span></div>
                        <div>Destination: <span style={{ color: 'var(--ink)' }}>{p.destinationCity}</span> · {p.weightKg} kg</div>
                        <div>Service: <span style={{ color: 'var(--ink)' }}>{p.serviceType === 'express' ? 'Express' : 'Standard'}</span></div>
                        <div style={{ marginTop: '4px' }}>
                          Status: <strong key={p.status} className="sp-text-swap" style={{ color: 'var(--ink)' }}>{STATUS_LABELS[p.status] || p.status}</strong>
                        </div>
                      </div>
                    </div>
                    {nextStatus && (
                      <button onClick={() => advanceStatus(p)} className="sp-btn-primary" style={{ width: '100%', fontSize: '0.82rem' }}>
                        Move to {nextStatus} →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!loading && !error && activeTab === 'hubs' && (
        <div key="tab-hubs" className="sp-page-transition">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="sp-mono" style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
              HUBS ({hubs.length})
            </h2>
            <button onClick={() => setShowHubModal(true)} className="sp-btn-primary" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
              + Add Hub
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
            {hubs.map((h) => {
              const statusColor = h.isOperational ? '#16a34a' : '#dc2626';
              return (
                <div
                  key={h._id}
                  className="sp-card"
                  style={{
                    position: 'relative',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '140px',
                    gap: '12px',
                    boxShadow: 'none',
                  }}
                >
                  {/* Right-edge bar (top -> bottom-right) */}
                  <span
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '-5px',
                      width: '4px',
                      bottom: '-5px',
                      backgroundColor: statusColor,
                      transition: 'background-color 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  {/* Bottom-edge bar (left -> bottom-right) */}
                  <span
                    style={{
                      position: 'absolute',
                      left: '4px',
                      right: '-5px',
                      bottom: '-5px',
                      height: '4px',
                      backgroundColor: statusColor,
                      transition: 'background-color 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  <div>
                    <strong style={{ display: 'block', marginBottom: '4px' }}>{h.name}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{h.city} · {h.pincode}</span>
                  </div>
                  <button onClick={() => toggleHub(h._id)} className="sp-btn-secondary" style={{ width: '100%' }}>
                    {h.isOperational ? 'Disable' : 'Enable'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showHubModal &&
        createPortal(
          <div
            onClick={() => setShowHubModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(9, 9, 11, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: '16px',
            }}
          >
            <div
              className="sp-card"
              onClick={(e) => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '420px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '6px' }}>NEW HUB</div>
              <h3 className="sp-serif" style={{ fontSize: '1.8rem', margin: '0 0 16px 0' }}>Add Operational Hub</h3>
              {hubError && (
                <p style={{ padding: '8px 10px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#991b1b', fontSize: '0.85rem' }}>
                  {hubError}
                </p>
              )}
              <form onSubmit={handleCreateHub} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="sp-input" type="text" placeholder="Hub Name" value={hubName} onChange={(e) => setHubName(e.target.value)} required />
                <input className="sp-input" type="text" placeholder="City" value={hubCity} onChange={(e) => setHubCity(e.target.value)} required />
                <input className="sp-input" type="text" placeholder="6-digit Pincode" value={hubPincode} onChange={(e) => setHubPincode(e.target.value)} required pattern="\d{6}" />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button type="button" onClick={() => setShowHubModal(false)} className="sp-btn-secondary">Cancel</button>
                  <button type="submit" disabled={creatingHub} className="sp-btn-primary">
                    {creatingHub ? 'Adding...' : 'Create Hub →'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default AgentPanel;
