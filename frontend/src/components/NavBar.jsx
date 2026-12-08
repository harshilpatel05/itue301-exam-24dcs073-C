import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const linkClass = (path) => (pathname === path ? 'sp-btn-primary' : '');

  const linkStyle = (path) => {
    const isActive = pathname === path;
    return {
      color: isActive ? '#ffffff' : 'var(--ink)',
      textDecoration: 'none',
      fontSize: '0.85rem',
      fontWeight: 500,
      padding: isActive ? '6px 14px' : '6px 8px',
      transition: 'color 0.18s ease, background-color 0.18s ease',
    };
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      backgroundColor: '#ffffff',
      position: 'sticky',
      top: 0,
      zIndex: 20,
    }}>
      <nav style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 32px',
      }}>
        <div style={{ display: 'flex', gap: '28px', alignItems: 'center' }}>
          <Link to={token ? '/my-parcels' : '/'} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            color: 'var(--ink)',
          }}>
            <span style={{
              width: '18px',
              height: '18px',
              backgroundColor: 'var(--cobalt)',
              display: 'inline-block',
              boxShadow: '2px 2px 0px var(--ink)',
            }} />
            <span className="sp-serif" style={{ fontSize: '1.45rem' }}>SwiftParcel</span>
          </Link>

          {!token && (
            <Link to="/" className={linkClass('/')} style={linkStyle('/')}>
              Login
            </Link>
          )}
          {token && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {role === 'customer' && (
                <>
                  <Link to="/book" className={linkClass('/book')} style={linkStyle('/book')}>
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className={linkClass('/my-parcels')} style={linkStyle('/my-parcels')}>
                    My Parcels
                  </Link>
                </>
              )}
              {(role === 'agent' || role === 'admin') && (
                <Link to="/agent" className={linkClass('/agent')} style={linkStyle('/agent')}>
                  Agent Panel
                </Link>
              )}
              {role === 'admin' && (
                <Link to="/manage-agents" className={linkClass('/manage-agents')} style={linkStyle('/manage-agents')}>
                  Manage Agents
                </Link>
              )}
            </div>
          )}
        </div>

        {token && (
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <span className="sp-mono" style={{ color: 'var(--muted)' }}>
              {customer?.name} · {role}
            </span>
            <button onClick={handleLogout} className="sp-btn-primary" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};

export default NavBar;
