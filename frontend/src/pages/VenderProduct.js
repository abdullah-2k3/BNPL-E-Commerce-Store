import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/ProductDetails.css";

function VenderProductDetails() {
  const { productId } = useParams(); // Get product ID from URL
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook to navigate programmatically

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/product/getProductById/${productId}`
        );
        setProduct(response.data.product);
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError("Failed to load product details. Please try again.");
      }
    };
    fetchProductDetails();
  }, [productId]);

  const renderRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={
          index < Math.floor(rating) ? "text-warning" : "text-secondary"
        }
      >
        {index < Math.floor(rating) ? "★" : "☆"}
      </span>
    ));
  };

  if (error) {
    return <p className="text-danger">{error}</p>;
  }

  if (!product) {
    return <p>Loading product details...</p>;
  }

  return (
    <div className="container my-5 p-4 bg-white shadow rounded">
      <button
        onClick={() => navigate("/vendordashboard")}
        className="btn btn-outline-secondary mb-4"
      >
        ← Back to Search
      </button>

      <div className="row g-4">
        {/* Product Image */}
        <div className="col-md-6 d-flex justify-content-center">
          {product.image && (
            <img
              src={`http://localhost:8000/uploads/${product.image}`}
              className="img-fluid rounded shadow-sm"
              alt={product.name}
              style={{ maxHeight: "400px", objectFit: "contain" }}
            />
          )}
        </div>

        {/* Product Details */}
        <div className="col-md-6">
          <div className="mb-3">
            <h5 className="text-secondary">Category:</h5>
            <p className="fw-semibold">{product.category}</p>
          </div>
          <div className="mb-3">
            <h5 className="text-secondary">Brand:</h5>
            <p className="fw-semibold">{product.brand}</p>
          </div>
          <div className="mb-3">
            <h5 className="text-secondary">Price:</h5>
            <p className="fs-4 fw-bold text-success">Rs. {product.price}</p>
          </div>
          <div className="mb-3">
            <h5 className="text-secondary">Description:</h5>
            <p>{product.description}</p>
          </div>
          <div className="mb-3">
            <h5 className="text-secondary">Rating:</h5>
            <div className="d-flex align-items-center">
              {renderRatingStars(product.rating)}
              <span className="ms-2">({product.rating})</span>
            </div>
          </div>
          <div className="mb-3">
            <h5 className="text-secondary">Inventory Left:</h5>
            <p className="fw-semibold">{product.inventory_left}</p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-4 p-4 bg-light rounded shadow-sm">
        <h5 className="text-secondary mb-3">Reviews:</h5>
        {product.reviews && product.reviews.length > 0 ? (
          <ul className="list-group">
            {product.reviews.map((review, index) => (
              <li key={index} className="list-group-item">
                {review}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No reviews yet.</p>
        )}
      </div>
    </div>
  );
}

export default VenderProductDetails;
