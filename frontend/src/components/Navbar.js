import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiSearch, FiMenu } from "react-icons/fi";
import "../styles/Navbar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { useContext, useState } from "react";
import { SearchContext } from "./SearchContext";

function Navbar({ cartItemCount, firstName, surname }) {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const { keyword, setKeyword } = useContext(SearchContext);

  const handleSearch = (e) => {
    e.preventDefault();
    const inputValue = e.target.elements.searchInput.value.trim();

    if (inputValue.trim() === "") return; // Prevent navigation if empty

    setKeyword(inputValue);
    navigate(`/customerdashboard?search=${encodeURIComponent(keyword)}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("firstName");
    localStorage.removeItem("surname");
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">
        {/* Mobile Navbar */}
        <div className="mobile-nav">
          <div className="mobile-header">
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
                onChange={(e) => setKeyword(e.target.value)}
              />
              <button className="search-btn" onClick={handleSearch}>
                <FiSearch size={20} />
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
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
                <Link to="/cart" className="cart-btn">
                  <FontAwesomeIcon icon={faShoppingCart} />
                  {cartItemCount > 0 && (
                    <span className="cart-count">{cartItemCount}</span>
                  )}
                </Link>
              </li>
              <li>
                <button onClick={handleLogout} className="logout-icon">
                  <FiLogOut size={20} />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Desktop Navbar */}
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
            <form className="center-section" onSubmit={handleSearch}>
              <input
                type="text"
                name="searchInput"
                placeholder="Search..."
                className="search-bar"
                // value={keyword}
                // onChange={(e) => setKeyword(e.target.value)}
              />
              <button type="submit" className="search-btn">
                <FiSearch size={20} />
              </button>
            </form>
          </div>
          <div className="right-section">
            <span className="welcome-text">
              {firstName} {surname}
            </span>
            <Link to="/cart" className="cart-btn">
              <FontAwesomeIcon icon={faShoppingCart} />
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
    </>
  );
}

export default Navbar;
