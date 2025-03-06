import React from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/PaymentOption.css'; // Import the new CSS file

function PaymentOption() {
  const navigate = useNavigate();

  const handlePaymentSelection = (option) => {
    if (option === 'full') {
      navigate('/checkout');
    } else if (option === 'bnpl') {
      navigate('/bnpl');
    }
  };

  return (
    <div className="payment-container">
      <div className="payment-box">
        <h2 className="payment-title">Select Payment Option</h2>

        {/* Payment Buttons */}
        <div className="button-group">
          <button className="btn btn-full" onClick={() => handlePaymentSelection('full')}>
            Pay in Full
          </button>
          <div className="bnpl-section">
            <button className="btn btn-bnpl" onClick={() => handlePaymentSelection('bnpl')}>
              BNPL (Buy Now, Pay Later)
            </button>
            <p className="bnpl-description">
              BNPL allows you to split your payment into installments, making it easier to manage your budget.
            </p>
          </div>
        </div>

        {/* Back to Cart Button */}
        <button className="btn btn-back" onClick={() => navigate('/cart')}>
          ⬅ Back to Cart
        </button>
      </div>
    </div>
  );
}

export default PaymentOption;