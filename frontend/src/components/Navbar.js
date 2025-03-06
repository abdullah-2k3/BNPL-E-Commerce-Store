import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

function Navbar({ cartItemCount, firstName, surname }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('firstName');
    localStorage.removeItem('surname');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="left-section">
        <button onClick={handleLogout} className="logout-btn">Logout</button>
        <span className="welcome-text">Welcome {firstName} {surname}</span>
      </div>
      <div className="nav-right">
        <Link to="/cart" className="cart-btn">
          🛒 Cart {cartItemCount > 0 && <span className="cart-count">{cartItemCount}</span>}
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
