import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CustomSelect from '../components/CustomSelect';
import MatrixLoader from '../components/MatrixLoader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ManageAgentsPage = () => {
  const { token, customer } = useAuth();
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('agent');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadStaff = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/auth/staff`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setStaff(data.staff || []);
      } catch {
        showToast('Failed to load staff accounts', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadStaff();
  }, [token, showToast]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/create-staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password, phone, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create account');
      setStaff((prev) => [data.staff, ...prev]);
      showToast(`Created ${data.staff.role} account for ${data.staff.name}`);
      setName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setRole('agent');
      setShowModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectableIds = staff
    .map((s) => s._id || s.id)
    .filter((id) => id !== customer?.id);

  const toggleSelectAll = () => {
    if (selectedIds.length === selectableIds.length && selectableIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableIds);
    }
  };

  const handleDeleteSelected = async () => {
    setDeleting(true);
    try {
      const responses = await Promise.all(
        selectedIds.map(async (id) => {
          const res = await fetch(`${API_URL}/api/v1/auth/staff/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Failed to delete profile');
          return id;
        })
      );
      setStaff((prev) => prev.filter((s) => !responses.includes(s._id || s.id)));
      showToast(`Deleted ${responses.length} profile(s)`);
      setSelectedIds([]);
      setShowDeleteModal(false);
    } catch (err) {
      showToast(err.message || 'Failed to delete selected profiles', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ width: '100%', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
        <div>
          <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '4px' }}>ADMIN · ACCESS CONTROL</div>
          <h1 className="sp-serif" style={{ fontSize: '2.4rem', margin: 0 }}>
            Manage Agents &amp; Admins
          </h1>
          {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {selectedIds.length > 0 && (
            <button
              key="bulk-delete"
              onClick={() => setShowDeleteModal(true)}
              className="sp-btn-primary sp-page-transition"
              style={{
                backgroundColor: '#dc2626',
                borderColor: '#dc2626',
                color: '#ffffff',
                boxShadow: '3px 3px 0px var(--ink)',
              }}
            >
              Delete ({selectedIds.length})
            </button>
          )}
          <button onClick={() => setShowModal(true)} className="sp-btn-primary">
            + Add Profile
          </button>
          {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
        {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>

      {loading ? (
        <MatrixLoader label="Loading staff accounts..." />
      ) : (
        <div className="sp-card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--ink)', backgroundColor: '#fafafa' }}>
                <th style={{ padding: '12px 16px', width: '44px' }}>
                  <input
                    type="checkbox"
                    checked={selectableIds.length > 0 && selectedIds.length === selectableIds.length}
                    onChange={toggleSelectAll}
                    disabled={selectableIds.length === 0}
                    style={{ width: '15px', height: '15px', accentColor: 'var(--cobalt)', cursor: 'pointer' }}
                  />
                </th>
                <th className="sp-mono" style={{ padding: '12px 16px', color: 'var(--muted)' }}>Name</th>
                <th className="sp-mono" style={{ padding: '12px 16px', color: 'var(--muted)' }}>Email</th>
                <th className="sp-mono" style={{ padding: '12px 16px', color: 'var(--muted)' }}>Phone</th>
                <th className="sp-mono" style={{ padding: '12px 16px', color: 'var(--muted)' }}>Role</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => {
                const staffId = s._id || s.id;
                const isSelf = staffId === customer?.id;
                const isChecked = selectedIds.includes(staffId);
                return (
                  <tr key={staffId} style={{ borderBottom: '1px solid var(--border)', backgroundColor: isChecked ? 'var(--cobalt-soft)' : '#ffffff', transition: 'background-color 0.15s ease' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isSelf}
                        onChange={() => toggleSelect(staffId)}
                        style={{ width: '15px', height: '15px', accentColor: 'var(--cobalt)', cursor: isSelf ? 'not-allowed' : 'pointer' }}
                      />
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--muted)' }}>{s.email}</td>
                    <td className="sp-mono" style={{ padding: '14px 16px', color: 'var(--muted)' }}>{s.phone || '—'}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className="sp-mono" style={{
                        backgroundColor: s.role === 'admin' ? 'var(--ink)' : 'var(--cobalt)',
                        color: '#ffffff',
                        fontSize: '0.7rem',
                        padding: '3px 10px',
                      }}>
                        {s.role}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
      )}

      {showModal &&
        createPortal(
          <div
            onClick={() => setShowModal(false)}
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
              style={{ width: '100%', maxWidth: '440px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '6px' }}>CREATE CREDENTIALS</div>
              <h3 className="sp-serif" style={{ fontSize: '1.8rem', margin: '0 0 16px 0' }}>Add Agent or Admin</h3>
              <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="sp-input" type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
                <input className="sp-input" type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input className="sp-input" type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                <input className="sp-input" type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <CustomSelect
                  value={role}
                  onChange={setRole}
                  options={[
                    { value: 'agent', label: 'Delivery Agent' },
                    { value: 'admin', label: 'Administrator' },
                  ]}
                />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="sp-btn-secondary">Cancel</button>
                  <button type="submit" disabled={submitting} className="sp-btn-primary">
                    {submitting ? 'Creating...' : 'Create Account →'}
                  </button>
                  {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
              </form>
              {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
            {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>,
          document.body
        )}
      {showDeleteModal &&
        createPortal(
          <div
            onClick={() => setShowDeleteModal(false)}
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
              style={{ width: '100%', maxWidth: '400px', padding: '24px' }}
            >
              <div className="sp-mono" style={{ color: '#dc2626', marginBottom: '6px' }}>CONFIRM DELETION</div>
              <h3 className="sp-serif" style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>
                Delete {selectedIds.length} profile{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 20px 0' }}>
                This action cannot be undone. The selected account{selectedIds.length > 1 ? 's' : ''} will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowDeleteModal(false)} className="sp-btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteSelected}
                  className="sp-btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626', boxShadow: '3px 3px 0px var(--ink)' }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ManageAgentsPage;
