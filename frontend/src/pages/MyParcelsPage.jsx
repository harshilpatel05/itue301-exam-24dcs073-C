import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ParcelCard from '../components/ParcelCard';
import MatrixLoader from '../components/MatrixLoader';
import CustomSelect from '../components/CustomSelect';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_COLORS = {
  booked: '#2541ff',
  'in-transit': '#f97316',
  'out-for-delivery': '#8b5cf6',
  delivered: '#16a34a',
  cancelled: '#71717a',
};

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const [res] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          new Promise((r) => setTimeout(r, 3000)),
        ]);
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await res.json();
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Could not cancel parcel', 'error');
        return;
      }
      setParcels((prev) => prev.map((p) => (p._id === target._id ? data.parcel : p)));
      showToast(`Parcel ${trackingId} cancelled`);
    } catch {
      alert('Network error while cancelling parcel');
    }
  };

  const filteredParcels =
    statusFilter === 'All' ? parcels : parcels.filter((p) => p.status === statusFilter);

  return (
    <div style={{ width: '100%', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
        <div>
          <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '4px' }}>LIVE TRACKING</div>
          <h1 className="sp-serif" style={{ fontSize: '2.4rem', margin: 0 }}>My Parcels</h1>
        </div>
        <CustomSelect
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: '190px' }}
          options={[
            { value: 'All', label: 'All Statuses' },
            { value: 'booked', label: 'Booked' },
            { value: 'in-transit', label: 'In Transit' },
            { value: 'out-for-delivery', label: 'Out for Delivery' },
            { value: 'delivered', label: 'Delivered' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
        />
      </div>

      {loading && <MatrixLoader label="Loading your parcels..." />}
      {error && <p style={{ color: '#dc2626', fontSize: '0.9rem' }}>{error}</p>}
      {!loading && !error && filteredParcels.length === 0 && (
        <p style={{ color: 'var(--muted)' }}>No parcels found.</p>
      )}

      {!loading &&
        !error &&
        filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
    </div>
  );
};

export default MyParcelsPage;
