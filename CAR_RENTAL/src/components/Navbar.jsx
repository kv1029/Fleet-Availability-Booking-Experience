import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem('carRentalUser');
    setUser(null);
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <span className="brand-mark" />
        CarSaathi
      </Link>

      <div className="nav-right">
        <Link to="/" className="nav-link">
          Overview
        </Link>
        <a href="/#about" className="nav-link">
          Features
        </a>

        {!user ? (
          <>
            <Link to="/auth?role=customer" className="nav-link">
              Customer Login
            </Link>
            <Link to="/auth?role=retailer" className="nav-link">
              Retailer Login
            </Link>
            <Link to="/auth" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </>
        ) : (
          <>
            <span className="nav-user-pill">
              {user.name} · {user.role === 'retailer' ? 'Retailer' : 'Customer'}
            </span>
            <Link
              to={user.role === 'retailer' ? '/retailer-dashboard' : '/customer-dashboard'}
              className="btn btn-blue btn-sm"
            >
              My Dashboard
            </Link>
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
