import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiSearch, FiMenu } from "react-icons/fi";
import "../styles/Navbar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

function Navbar({ cartItemCount, firstName, surname, keyword, setKeyword, applyFilters }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false); // ✅ Fixed menu state

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("firstName");
    localStorage.removeItem("surname");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      {/* mobile navbar */}
    <div className="mobile-nav">
      <div className="icon">
        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <FiMenu className="text-white" size={25} />
        </button>
        <div className="mobile-search">
          <input
            type="text"
            placeholder="Search..."
            className="search-bar"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)} // Update keyword state
          />
          <button className="search-btn" onClick={applyFilters}>
            <FiSearch size={24} fontWeight={"bold"} />
          </button>
        </div>
      </div>
      <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
        <ul>
          <li>
              <Link to="/customerdashboard" className="nav-btn">
                Dashboard
              </Link>
          </li>
          <li>
              <Link to="/customerorders" className="nav-btn">
                My Orders
              </Link>
          </li>
          <li>
              <span className="welcome-text">
                {firstName} {surname}
              </span>
          </li>
          <li>
              <Link to="/cart" className="cart-btn">
                <span>Go to cart</span>
                <FontAwesomeIcon icon={faShoppingCart} />{" "}
                {cartItemCount > 0 && (
                  <span className="cart-count">{cartItemCount}</span>
                )}
              </Link>
          </li>
          <li>
              <button onClick={handleLogout} className="logout-icon">
                <span>logout</span>
                <FiLogOut size={20} />
              </button>
          </li>
        </ul>
      </div>
    </div>
    {/* desktop navbar */}
    <div className="desktop-nav"> 
      <div className="left-section">
        <Link to="/customerdashboard" className="nav-btn">
          Dashboard
        </Link>
        <Link to="/customerorders" className="nav-btn">
          My Orders
        </Link>
      </div>
      <div className="center-section">
        <input
          type="text"
          placeholder="Search..."
          className="search-bar"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)} // Update keyword state
        />
        <button className="search-btn" onClick={applyFilters}>
          <FiSearch size={24} fontWeight={"bold"} />
        </button>
      </div>
      <div className="right-section">
        <span className="welcome-text">
          {firstName} {surname}
        </span>
        <Link to="/cart" className="cart-btn">
          <FontAwesomeIcon icon={faShoppingCart} />{" "}
          {cartItemCount > 0 && (
            <span className="cart-count">{cartItemCount}</span>
          )}
        </Link>
        <button onClick={handleLogout} className="logout-icon">
          <FiLogOut size={20} />
        </button>
      </div>  
    </div>
  </nav>
  );
}

export default Navbar;
