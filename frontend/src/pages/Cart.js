import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/Cart.css';

function Cart() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId');
  const firstName = localStorage.getItem('firstName');
  const surname = localStorage.getItem('surname');
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/cart/${userId}`);
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  };

  const handleQuantityChange = async (productId, quantity) => {
    try {
      if (quantity <= 0) 
      {
        handleRemoveItem(productId);
      }
      await axios.put('http://localhost:8000/cart/update', { userId, productId, quantity });
      fetchCart();
    } catch (err) {
      console.error('Error updating quantity:', err);
    }
  };


  const handleRemoveItem = async (productId) => {
    try {
      await axios.post('http://localhost:8000/cart/remove', { userId, productId });
      fetchCart();
    } catch (err) {
      console.error('Error removing product from cart:', err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [userId]);


  const handleProceedToCheckout = () => {
    navigate('/paymentoption'); // Redirects to Paymentoption.js
  };

  if (!cart) return <div>Loading cart...</div>;

  return (
    <div className="cart-container">
      <Navbar firstName={firstName} surname={surname} hideCartButton={true} /> {/* Hides cart button */}
      <div className="cart-content">
        <h2>Your Cart</h2>
        {cart.items.length === 0 ? (
          <p className="empty-cart">Your cart is empty.</p>
        ) : (
          <>
            <ul>
              {cart.items.map((item) => (
                <li key={item.product._id} className="cart-item">
                  <span>{item.product.name} - Rs.{item.price}</span>
                  <div className="quantity-controls">
                    <button className="qty-btn" onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}>
                      ➖
                    </button>
                    <span className="quantity-text">{item.quantity}</span>
                    <button className="qty-btn" onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}>
                      ➕
                    </button>
                  </div>
                  <button className="remove-btn" onClick={() => handleRemoveItem(item.product._id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <button className="checkout-btn" onClick={handleProceedToCheckout}>
              Proceed to Checkout
            </button>
          </>
        )}
        <button className="back-btn" onClick={() => navigate('/customerdashboard')}>⬅ Back to Dashboard</button>
      </div>
    </div>
  );
}

export default Cart;