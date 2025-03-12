import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiSearch } from "react-icons/fi";
import "../styles/Navbar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";



function Navbar({ cartItemCount, firstName, surname, keyword, setKeyword, applyFilters }) {
  const navigate = useNavigate();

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
        /><button className="search-btn" onClick={applyFilters}>
          <FiSearch size={24} fontWeight={"bold"} />
        </button>
      </div>
      <div className="right-section">
        <span className="welcome-text">
          {firstName} {surname}
        </span>
        <Link to="/cart" className="cart-btn">
          <FontAwesomeIcon icon={faShoppingCart}/>{" "}
          {cartItemCount > 0 && (
            <span className="cart-count">{cartItemCount}</span>
          )}
        </Link>
        <button onClick={handleLogout} className="logout-icon">
          <FiLogOut size={20} />
        </button>
      </div>  
    </nav>
    </>
  );
}

export default Navbar;