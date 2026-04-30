import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav style={{
            background: 'var(--surface)',
            borderBottom: '0.5px solid var(--border)',
            padding: '0 2.5rem',
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 100,
        }}>
            {/* Logo */}
            <Link to={isAdmin() ? '/admin' : '/home'} style={{
                color: 'var(--accent)',
                fontSize: '20px',
                fontWeight: '700',
                letterSpacing: '-0.5px',
                textDecoration: 'none',
            }}>
                QueueLess
            </Link>

            {/* Center nav links */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2rem',
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
            }}>
                {isAdmin() ? (
                    <>
                        <NavLink to="/admin" label="Dashboard" active={isActive('/admin')} />
                        <NavLink to="/admin/analytics" label="Analytics" active={isActive('/admin/analytics')} />
                    </>
                ) : (
                    <>
                        <NavLink to="/home" label="Home" active={isActive('/home')} />
                        <NavLink to="/bookings" label="My Bookings" active={isActive('/bookings')} />
                    </>
                )}
            </div>

            {/* Right side */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
            }}>
                <div style={{
                    background: 'var(--bg)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '20px',
                    padding: '5px 12px',
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                }}>
                    {user?.name || user?.email?.split('@')[0]}
                </div>
                <button
                    onClick={handleLogout}
                    style={{
                        background: 'transparent',
                        border: '0.5px solid var(--border)',
                        color: 'var(--text-secondary)',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                    }}
                    onMouseOver={e => {
                        e.target.style.borderColor = 'var(--danger)';
                        e.target.style.color = 'var(--danger)';
                    }}
                    onMouseOut={e => {
                        e.target.style.borderColor = 'var(--border)';
                        e.target.style.color = 'var(--text-secondary)';
                    }}
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

const NavLink = ({ to, label, active }) => (
    <Link to={to} style={{
        color: active ? 'var(--accent)' : 'var(--text-secondary)',
        fontSize: '14px',
        fontWeight: active ? '500' : '400',
        textDecoration: 'none',
        borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
        paddingBottom: '2px',
        transition: 'all 0.2s',
    }}>
        {label}
    </Link>
);

export default Navbar;