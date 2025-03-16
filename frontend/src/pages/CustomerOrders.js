import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/CustomerOrders.css";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "../components/Navbar";

function CustomerOrders() {
  const userId = localStorage.getItem("userId"); // Get user ID from localStorage
  const firstName = localStorage.getItem("firstName");
  const surname = localStorage.getItem("surname");
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) {
      navigate("/login"); // Redirect to login if user is not logged in
    } else {
      fetchOrders();
    }
  }, [userId, navigate]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/custorder/customerOrders/${userId}`
      );
      setOrders(response.data.orders);
      setLoading(false);
    } catch (err) {
      setError("Error fetching orders. Please try again later.");
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <>
      <Navbar
        // cartItemCount={cartItems.length}
        firstName={firstName}
        surname={surname}
      />
      <div className="container mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="your-orders">Your Orders</h2>
          <button
            className="btn btn-secondary"
            onClick={() => navigate("/customerdashboard")} // Navigate back to Customer Dashboard
          >
            Back to Main
          </button>
        </div>

        {orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div>
            {orders.map((order) => (
              <div key={order._id} className="card mb-4">
                <div className="card-header">
                  <strong>Order Date:</strong>{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-GB")}
                </div>
                <div className="card-body">
                  <h5>Order Status: {order.orderStatus}</h5>
                  <h6>
                    Total Order Amount: RS.<span>{order.orderTotal}</span>
                  </h6>
                  <p className="card-body-border"></p>
                  <ul className="list-group">
                    {order.items.map((item, index) => (
                      <li key={index} className="list-group-item">
                        <div>
                          <strong>Product Name:</strong> {item.productName}
                        </div>
                        <div>
                          <strong>Quantity:</strong> {item.quantity}
                        </div>
                        <div>
                          <strong>Unit Price:</strong> Rs.{item.unitPrice}
                        </div>
                        <div>
                          <strong>Total Price:</strong> Rs.{item.totalPrice}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card-footer">
                  <strong>Shipping Details:</strong>
                  <p>
                    {order.shippingDetails.address},{" "}
                    {order.shippingDetails.city},{" "}
                    {order.shippingDetails.province},{" "}
                    {order.shippingDetails.country} (
                    {order.shippingDetails.postalCode})
                  </p>

                  <strong>Payment:</strong>
                  <p>{order.paymentDetails.paymentMethod}</p>
                  <p>Status: {order.paymentDetails.paymentStatus}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default CustomerOrders;
