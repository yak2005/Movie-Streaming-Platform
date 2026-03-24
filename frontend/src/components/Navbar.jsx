import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">🎬 CineStream</Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>

          {user ? (
            <div className="navbar-user">
              {user.role === 'admin' && (
                <Link to="/add-movie" className="nav-btn">+ Add Movie</Link>
              )}
              <span className="user-name">Hi, {user.name}</span>
              {user.role === 'admin' && <span className="user-badge">Admin</span>}
              <button className="logout-btn" onClick={handleLogout}>Sign Out</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-btn outline">Sign In</Link>
              <Link to="/register" className="nav-btn">Join Free</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
