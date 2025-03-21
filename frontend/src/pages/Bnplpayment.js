import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/BnplPayment.css"; // Import new CSS file
import Navbar from "../components/Navbar";

function BnplPayment() {
  const userId = localStorage.getItem("userId");
  const [cart, setCart] = useState({ items: [] });
  const [monthlyInstallment, setMonthlyInstallment] = useState(0);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });
  const [shippingDetails, setShippingDetails] = useState({
    address: "",
    city: "",
    province: "",
    postalCode: "",
    country: "",
  });
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/cart/${userId}`);
      setCart(response.data.cart);
      calculateInstallment(response.data.cart.items);
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  };

  const calculateInstallment = (items) => {
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    setMonthlyInstallment(total / 3); // 3-month installment
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (Object.keys(cardDetails).includes(name)) {
      setCardDetails((prev) => ({ ...prev, [name]: value }));
    } else if (Object.keys(shippingDetails).includes(name)) {
      setShippingDetails((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSendOtp = async () => {
    if (!otpEmail) {
      alert("Please enter your email to receive the OTP.");
      return;
    }
    try {
      await axios.post("http://localhost:8000/auth/checkoutSendOtp", {
        email: otpEmail,
      });
      setOtpSent(true);
      alert("OTP sent successfully to your email.");
    } catch (error) {
      alert("Failed to send OTP. Please try again.");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      alert("Please enter the OTP sent to your email.");
      return;
    }
    try {
      await axios.post("http://localhost:8000/auth/checkoutVerifyOtp", {
        email: otpEmail,
        otp,
      });
      alert("Payment successful! Your order has been placed.");
      navigate("/customerdashboard");
    } catch (error) {
      alert("Invalid OTP. Please try again.");
    }
  };

  return (
    <>
      <Navbar />
      <div className="bnpl-payment-container">
        <div className="bnpl-payment-box">
          <h2 className="bnpl-title">Checkout</h2>

          {/* Back to Main Button */}
          <button className="btn btn-back" onClick={() => navigate("/bnpl")}>
            ⬅ Back
          </button>

          {/* Order Summary */}
          <div className="order-summary">
            <h4>Your Items</h4>
            {cart.items.length === 0 ? (
              <p>Your cart is empty. Please add items to your cart.</p>
            ) : (
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <tr key={item.product._id}>
                      <td>{item.product.name}</td>
                      <td>Rs.{item.price}</td>
                      <td>{item.quantity}</td>
                      <td>Rs.{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <h5>Monthly Installment: Rs.{monthlyInstallment.toFixed(2)}</h5>
          </div>

          {/* Shipping Details */}
          <div className="shipping-section">
            <h3>Shipping Details</h3>
            <input
              type="text"
              name="address"
              placeholder="Address"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="province"
              placeholder="Province"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="postalCode"
              placeholder="Postal Code"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="country"
              placeholder="Country"
              onChange={handleInputChange}
            />
          </div>

          {/* Payment Details */}
          <div className="payment-section">
            <h3>Payment Details</h3>
            <input
              type="text"
              name="cardNumber"
              placeholder="Enter 16-digit card number"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="expiryDate"
              placeholder="MM/YY"
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="cvv"
              placeholder="Enter 3-digit CVV"
              onChange={handleInputChange}
            />
          </div>

          {/* OTP Section */}
          <div className="otp-section">
            <h3>Verify OTP</h3>
            <input
              type="email"
              placeholder="Enter your email"
              onChange={(e) => setOtpEmail(e.target.value)}
            />
            <button className="btn btn-send-otp" onClick={handleSendOtp}>
              Send OTP
            </button>

            {otpSent && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button
                  className="btn btn-verify-otp"
                  onClick={handleVerifyOtp}
                >
                  Verify OTP & Pay
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default BnplPayment;
