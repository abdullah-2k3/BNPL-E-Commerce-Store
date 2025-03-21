import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/Bnpl.css"; // Import new CSS file
import Navbar from "../components/Navbar";

function Bnpl() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  // States for managing data
  const [cart, setCart] = useState({ items: [] });
  const [totalPrice, setTotalPrice] = useState(0);
  const [installmentAmount, setInstallmentAmount] = useState(0);
  const [shippingDetails, setShippingDetails] = useState({
    address: "",
    city: "",
    province: "",
    postalCode: "",
    country: "",
  });
  const [idCardFront, setIdCardFront] = useState(null);
  const [idCardBack, setIdCardBack] = useState(null);

  // Fetch cart details
  const fetchCart = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/cart/${userId}`);
      setCart(response.data.cart);
      calculateTotalPrice(response.data.cart.items);
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  };

  // Calculate total price
  const calculateTotalPrice = (items) => {
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    setTotalPrice(total);
    //INSTALLMENT CALCULATION
    setInstallmentAmount((total / 3).toFixed(2));
  };

  useEffect(() => {
    if (userId) {
      fetchCart();
    }
  }, [userId]);

  // Proceed to BNPL Checkout
  const handleProceed = () => {
    if (!idCardFront || !idCardBack || !shippingDetails.address) {
      alert("Please upload ID cards and enter shipping details.");
      return;
    }

    const paymentDates = [
      new Date().toDateString(),
      new Date(new Date().setMonth(new Date().getMonth() + 1)).toDateString(),
      new Date(new Date().setMonth(new Date().getMonth() + 2)).toDateString(),
    ];
    // Store data in localStorage for BNPL Checkout
    localStorage.setItem(
      "bnplDetails",
      JSON.stringify({
        totalPrice: totalPrice.toFixed(2),
        installmentAmount,
        paymentDates,
      })
    );

    navigate("/Bnplpayment");
  };

  return (
    <>
      <Navbar />
      <div className="bnpl-container">
        <div className="bnpl-box">
          <h2 className="bnpl-title">Buy Now, Pay Later (BNPL)</h2>
          <p className="bnpl-price">
            Total Price: <span>Rs.{totalPrice.toFixed(2)}</span>
          </p>
          <p className="bnpl-installment">
            Monthly Installment: <span>Rs.{installmentAmount}</span>
          </p>

          <div className="input-group">
            <label>Shipping Address:</label>
            <input
              type="text"
              className="form-control"
              name="address"
              value={shippingDetails.address}
              onChange={(e) =>
                setShippingDetails({
                  ...shippingDetails,
                  address: e.target.value,
                })
              }
            />
          </div>

          <div className="file-upload-group">
            <label>Upload ID Card Front:</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setIdCardFront(e.target.files[0])}
            />
          </div>

          <div className="file-upload-group">
            <label>Upload ID Card Back:</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setIdCardBack(e.target.files[0])}
            />
          </div>

          <button className="btn btn-proceed" onClick={handleProceed}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </>
  );
}

export default Bnpl;
