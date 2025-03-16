import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

function VenderOrders() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) {
      navigate("/login");
    } else {
      fetchOrders();
    }
  }, [userId, navigate]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/custorder/vendorOrders/${userId}`
      );
      setOrders(response.data.orders || []);
    } catch (err) {
      // setError("Error fetching orders. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId) => {
    try {
      await axios.put(
        `http://localhost:8000/custorder/completeOrder/${orderId}`
      );
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, orderStatus: "Completed" } : order
        )
      );
    } catch (err) {
      alert("Failed to complete order. Try again.");
    }
  };

  return (
    <div className="container mt-5">
      {/* Back to Main Button */}
      <button
        className="btn btn-secondary mb-4"
        onClick={() => navigate("/vendordashboard")}
      >
        Back to Dashboard
      </button>

      {/* Page Heading */}
      <h2>Your Orders</h2>
      {/* Show Loading */}
      {loading && <div className="text-center mt-5">Loading...</div>}
      {/* Show Error */}
      {error && (
        <div className="alert alert-danger text-center mt-3">{error}</div>
      )}
      {/* Show No Orders Message */}
      {!loading && orders.length === 0 && (
        <div className="alert alert-warning text-center">No orders found.</div>
      )}
      {/* Orders Table */}
      {!loading && orders.length > 0 && (
        <table className="table table-bordered table-hover mt-3">
          <thead className="thead-dark">
            <tr>
              <th>Order ID</th>
              <th>Buyer</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total Price</th>
              <th>Order Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{order.customerOrderID}</td>
                <td>
                  {order.buyerID?.firstName + " " + order.buyerID?.surname ||
                    "Unknown"}
                </td>
                <td>{order.productName}</td>
                <td>{order.quantity}</td>
                <td>Rs.{order.unitPrice.toFixed(2)}</td>
                <td>Rs.{order.totalPrice.toFixed(2)}</td>
                <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                <td>
                  <span
                    className={`badge ${
                      order.orderStatus === "Completed"
                        ? "bg-success"
                        : "bg-warning text-dark"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </td>
                <td>
                  {order.orderStatus !== "Completed" && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleCompleteOrder(order._id)}
                    >
                      Complete Order
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default VenderOrders;
