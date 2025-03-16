import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Link,
  Navigate,
} from "react-router-dom";
import { SearchProvider } from "./components/SearchContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CustomerDashboard from "./pages/CustomerDashboard";
import VendorDashboard from "./pages/VendorDashboard";
import CustomerProductDetails from "./pages/CustomerProduct";
import VenderProductDetails from "./pages/VenderProduct";
import ReviewOrder from "./pages/ReviewOrder";
import CustomerOrders from "./pages/CustomerOrders";
import VenderOrders from "./pages/VenderOrders";
import Cart from "./pages/Cart";
import "./App.css";
import Checkout from "./pages/checkout";
import PaymentOption from "./pages/Paymentoption";
import Bnpl from "./pages/Bnpl";
import BnplCheckout from "./pages/Bnplcheckout";
import BnplPayment from "./pages/Bnplpayment";
import ChatbotWidget from "./pages/ChatbotWidget";
import VenderAnalytics from "./pages/VenderAnalytics";
import Contact from "./pages/Contact";
import logo from "./logo.svg"; // ✅ Importing logo

function Home() {
  return (
    <div className="landing-container">
      <div className="overlay"></div>{" "}
      {/* ✅ Adding an overlay for fade effect */}
      <div className="landing-content">
        <div className="landing-header">
          <img src={logo} alt="Qistronics Logo" className="landing-logo" />
          <h1 className="landing-title">QISTRONICS</h1>
        </div>
        <p className="landing-subtitle">
          Discover our wide range of products and enjoy a seamless shopping
          experience.
        </p>
        <div className="landing-buttons">
          <Link to="/login">
            <button className="btn-primary">Login</button>
          </Link>
          <Link to="/signup">
            <button className="btn-primary">Sign Up</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// Custom PrivateRoute to handle protected routes
const PrivateRoute = ({ element }) => {
  const isAuthenticated = localStorage.getItem("authToken");
  return isAuthenticated ? element : <Navigate to="/login" />;
};

function App() {
  return (
    <SearchProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/customerdashboard"
            element={<PrivateRoute element={<CustomerDashboard />} />}
          />
          <Route
            path="/vendordashboard"
            element={<PrivateRoute element={<VendorDashboard />} />}
          />
          <Route
            path="/customerproduct/:productId"
            element={<PrivateRoute element={<CustomerProductDetails />} />}
          />
          <Route
            path="/venderproduct/:productId"
            element={<PrivateRoute element={<VenderProductDetails />} />}
          />
          <Route
            path="/revieworder"
            element={<PrivateRoute element={<ReviewOrder />} />}
          />
          <Route path="/cart" element={<PrivateRoute element={<Cart />} />} />
          <Route
            path="/customerorders"
            element={<PrivateRoute element={<CustomerOrders />} />}
          />
          <Route
            path="/venderorders"
            element={<PrivateRoute element={<VenderOrders />} />}
          />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/paymentoption" element={<PaymentOption />} />
          <Route path="/bnpl" element={<Bnpl />} />
          <Route path="/bnplcheckout" element={<BnplCheckout />} />
          <Route path="/Bnplpayment" element={<BnplPayment />} />
          <Route path="/venderanalytics" element={<VenderAnalytics />} />
        </Routes>
        <ChatbotWidget />
      </Router>
    </SearchProvider>
  );
}

export default App;
