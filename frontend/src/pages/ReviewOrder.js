import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function ReviewOrder() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId'); // Assuming userId is saved in localStorage
  const navigate = useNavigate();

  // Fetch the cart data
  const fetchCart = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/cart/${userId}`);
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError('Failed to load cart. Please try again.');
    }
  };

  useEffect(() => {
    if (userId) {
      fetchCart();
    } else {
      navigate('/login'); // Redirect to login if userId is not present
    }
  }, [userId, navigate]);

  const handleCheckout = () => {
    // Logic for handling checkout
    // This could include navigating to a payment page or further processing
    console.log('Proceeding to checkout...');
  };

  if (!cart) {
    return <p>Loading your order...</p>;
  }

  return (
    <div className="container my-4">
      <h2>Review Your Order</h2>

      {error && <p className="text-danger">{error}</p>}

      {cart.items.length === 0 ? (
        <p>Your cart is empty. Please add items to your cart.</p>
      ) : (
        <div>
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
          <h4>Total Price: Rs.{cart.items.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}</h4>

          <button className="btn btn-success w-100" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      )}
    </div>
  );
}

export default ReviewOrder;