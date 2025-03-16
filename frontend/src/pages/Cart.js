import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Cart.css";
import { FaPlus, FaMinus, FaTimes } from "react-icons/fa";

function Cart() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState("");
  const userId = localStorage.getItem("userId");
  const firstName = localStorage.getItem("firstName");
  const surname = localStorage.getItem("surname");
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/cart/${userId}`);
      setCart(response.data.cart);
      setError("");
    } catch (err) {
      console.error("Failed to load cart:", err);
    }
  };

  const handleQuantityChange = async (productId, quantity) => {
    try {
      if (quantity <= 0) {
        handleRemoveItem(productId);
      }
      await axios.put("http://localhost:8000/cart/update", {
        userId,
        productId,
        quantity,
      });
      fetchCart();
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await axios.post("http://localhost:8000/cart/remove", {
        userId,
        productId,
      });
      fetchCart();
    } catch (err) {
      console.error("Error removing product from cart:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [userId]);

  const handleProceedToCheckout = () => {
    navigate("/paymentoption"); // Redirects to Paymentoption.js
  };

  if (!cart) {
    return (
      <div className="cart-container">
        <Navbar firstName={firstName} surname={surname} hideCartButton={true} />
        <div className="cart-content mt-3">
          <h2>Your Cart</h2>
          <p className="empty-cart">Cart is empty</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div style={{ marginBottom: "30px" }}>
        <Navbar firstName={firstName} surname={surname} hideCartButton={true} />
      </div>
      <div className="cart-content">
        <h2>Your Cart</h2>
        {cart.items.length === 0 ? (
          <p className="empty-cart">Your cart is empty.</p>
        ) : (
          <>
            <div>
              {cart.items.map((item) => (
                <div key={item.product._id} className="cart-item">
                  <div className="cart-item-name">
                    <span>
                      {item.product.name} - Rs.{item.price}
                    </span>
                  </div>

                  <div className="quantity-controls">
                    <FaMinus
                      className="quantity-minus"
                      size={12}
                      onClick={() =>
                        handleQuantityChange(
                          item.product._id,
                          item.quantity - 1
                        )
                      }
                    />
                    <span className="quantity-text">{item.quantity}</span>
                    <FaPlus
                      className="quantity-plus"
                      size={12}
                      onClick={() =>
                        handleQuantityChange(
                          item.product._id,
                          item.quantity + 1
                        )
                      }
                    />
                  </div>
                  <div>
                    <FaTimes
                      className="quantity-remove"
                      size={13}
                      onClick={() => handleRemoveItem(item.product._id)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <ul></ul>
            <div className="cart-buttons">
              <button
                className="back-btn"
                onClick={() => navigate("/customerdashboard")}
              >
                ⬅ Back to Dashboard
              </button>
              <button
                className="checkout-btn"
                onClick={handleProceedToCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
