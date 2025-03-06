import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/Checkout.css'; // Import new CSS file

function Checkout() {
  const userId = localStorage.getItem('userId');
  const email = localStorage.getItem('email');
  const [cart, setCart] = useState({ items: [] });
  const [totalPrice, setTotalPrice] = useState(0);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [shippingDetails, setShippingDetails] = useState({
    address: '',
    city: '',
    province: '',
    postalCode: '',
    country: '',
  });
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // Step 1: Payment Info, Step 2: OTP Verification
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/cart/${userId}`);
        setCart(response.data.cart);
        calculateTotalPrice(response.data.cart.items);
      } catch (err) {
        console.error('Error fetching cart:', err);
      }
    };

    fetchCart();
  }, [userId]);

  const calculateTotalPrice = (items) => {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setTotalPrice(total);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (Object.keys(cardDetails).includes(name)) {
      setCardDetails((prev) => ({ ...prev, [name]: value }));
    } else if (Object.keys(shippingDetails).includes(name)) {
      setShippingDetails((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleProceedToOtp = async () => {
    if (!shippingDetails.address || !cardDetails.cardNumber) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      await axios.post('http://localhost:8000/auth/checkoutSendOtp', { email });
      setStep(2);
    } catch (error) {
      setError('Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError('Please enter the OTP sent to your email.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:8000/auth/checkoutVerifyOtp', { email, otp });
      if (response.data.message === 'OTP verified.') {
        setOtpVerified(true);
        setError('');
        handlePayment();
      } else {
        setError('Invalid OTP. Please try again.');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to verify OTP. Please try again.');
    }
  };

  const handlePayment = async () => {
    try {
      const orderData = {
        userId,
        shippingDetails,
        paymentDetails: { paymentMethod: 'Credit Card', status: 'Pending' },
      };

      const response = await axios.post('http://localhost:8000/custorder/storeOrder', orderData);
      if (response.data.success) {
        setIsPaymentSuccessful(true);
        clearCart();
        alert('Payment Successful! Your order has been placed.');
        navigate('/customerdashboard');
      } else {
        setError('Failed to store order. Please try again.');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Order processing failed. Please try again.');
    }
  };

  const clearCart = async () => {
    try {
      await axios.post(`http://localhost:8000/cart/clear`, { userId });
      setCart({ items: [] });
      setTotalPrice(0);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  return (
    <div className="checkout-container">
      <div className="checkout-box">
        <h2 className="checkout-title">Checkout</h2>

        {/* Back to Cart Button */}
        <button className="btn btn-back" onClick={() => navigate('/cart')}>
          ⬅ Back to Cart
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
          <h5>Total Price: Rs.{totalPrice.toFixed(2)}</h5>
        </div>

        {/* Shipping Details */}
        <div className="shipping-details">
          <h3>Shipping Details</h3>
          <input type="text" name="address" placeholder="Address" onChange={handleInputChange} />
          <input type="text" name="city" placeholder="City" onChange={handleInputChange} />
          <input type="text" name="province" placeholder="Province" onChange={handleInputChange} />
          <input type="text" name="postalCode" placeholder="Postal Code" onChange={handleInputChange} />
          <input type="text" name="country" placeholder="Country" onChange={handleInputChange} />
        </div>

        {/* Payment Details */}
        <div className="payment-details">
          <h3>Payment Details</h3>
          <input type="text" name="cardNumber" placeholder="Enter 16-digit card number" onChange={handleInputChange} />
          <input type="text" name="expiryDate" placeholder="MM/YY" onChange={handleInputChange} />
          <input type="text" name="cvv" placeholder="Enter 3-digit CVV" onChange={handleInputChange} />
        </div>

        {/* Pay Now Button */}
        {step === 1 ? (
          <button className="btn btn-pay" onClick={handleProceedToOtp}>
            Pay Now
          </button>
        ) : (
          <>
            <h3>OTP Verification</h3>
            <input type="text" className="form-control" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" />
            <button className="btn btn-success w-100" onClick={handleVerifyOtp}>
              Verify OTP
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Checkout;