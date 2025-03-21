import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/BnplCheckout.css"; // Import new CSS file
import Navbar from "../components/Navbar";

function BNPLCheckout() {
  const userId = localStorage.getItem("userId");
  const email = localStorage.getItem("email");
  const [cart, setCart] = useState({ items: [] });
  const [totalPrice, setTotalPrice] = useState(0);
  const [installmentAmount, setInstallmentAmount] = useState(0);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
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
    setTotalPrice(total);
    setInstallmentAmount(total / 3); // Assume 3-month BNPL plan
  };

  const handleSendOtp = async () => {
    if (!email) {
      setError("Please enter your email to receive the OTP.");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:8000/auth/checkoutSendOtp",
        { email: email }
      );
      if (response.data.message === "OTP sent to your email.") {
        setOtpSent(true);
        setError("");
        alert("OTP sent successfully to your email.");
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error || "Server error. Please try again."
      );
    }
  };

  const handleVerifyOtp = async () => {
    // if (!otp) {
    //   setError('Please enter the OTP sent to your email.');
    //   return;
    // }
    try {
      // const response = await axios.post('http://localhost:8000/auth/checkoutVerifyOtp', { email: email, otp });
      // if (response.data.message === 'OTP verified.') {
      navigate("/Bnplpayment", { state: { installmentAmount } }); // Redirect with data
      // } else {
      //   setError('Invalid OTP. Please try again.');
      // }
    } catch (error) {
      setError(
        error.response?.data?.error || "Failed to verify OTP. Please try again."
      );
    }
  };

  useEffect(() => {
    fetchCart();
    handleSendOtp();
  }, []);

  return (
    <>
      <Navbar />
      <div className="bnpl-checkout-container">
        <div className="bnpl-checkout-box">
          <h2 className="bnpl-title">BNPL Checkout</h2>

          {/* Back to Main Button */}
          {/* <button
            className="btn btn-back"
            onClick={() => navigate("/customerdashboard")}
          >
            ⬅ Back to Main
          </button> */}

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
            <h5>Installment Amount: Rs.{installmentAmount.toFixed(2)}</h5>
          </div>

          {/* Display error message */}
          {/* {error && <div className="error-message">{error}</div>} */}

          {/* <div className="input-group"> */}
          {/* <label>Enter OTP</label>
          <input
            type="text"
            className="form-control"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          /> */}
          <button className="btn btn-verify-otp" onClick={handleVerifyOtp}>
            Proceed
            {/* Verify OTP & Pay */}
          </button>
          {/* </div> */}
        </div>
      </div>
    </>
  );
}

export default BNPLCheckout;
