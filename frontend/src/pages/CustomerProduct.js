import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/ProductDetails.css";

function CustomerProductDetails() {
  const userId = localStorage.getItem("userId");
  const { productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [fullProductList, setFullProductList] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8000/product/getAllProducts"
      );
      setFullProductList(response.data.products);
      setFilteredProducts(response.data.products);
      setError("");
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please try again.");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchProductDetails();
  }, [productId]);

  // Fetch Product Details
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

  // Add to Cart Function
  const handleAddToCart = async () => {
    try {
      await axios.post("http://localhost:8000/cart/add", {
        userId,
        productId,
        quantity: 1,
        price: product.price,
      });

      alert("✅ Your Product has been added to Cart!");
    } catch (err) {
      console.error("Error adding product to cart:", err);
      alert("❌ Failed to add product to cart.");
    }
  };

  // Submit Review Function
  const handleSubmitReview = async () => {
    try {
      await axios.post(
        `http://localhost:8000/product/givereview/${productId}`,
        {
          userId,
          review: reviewText,
          rating,
        }
      );

      fetchProductDetails();
      setShowReviewModal(false);
      setReviewText("");
      setRating(5);
    } catch (err) {
      console.error("Error submitting review:", err);
      alert("❌ Failed to submit review.");
    }
  };

  // Render Rating Stars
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

  // 🔹 Open product details page
  const openProductDetails = (productId) => {
    navigate(`/customerproduct/${productId}`);
  };

  const renderProducts = (products, title) => {
    // Split products into chunks of 4 for carousel items
    const chunkSize = 4;
    const productChunks = [];

    for (let i = 0; i < products.length; i += chunkSize) {
      productChunks.push(products.slice(i, i + chunkSize));
    }

    return (
      <div className="mt-5 carousel-wrapper">
        <h2 className="carousel-heading">{title}</h2>

        {/* Bootstrap Multi-Item Carousel */}
        <div
          id="multiItemCarousel"
          className="carousel slide mt-5"
          data-bs-ride="true"
          data-bs-interval="3000" // Auto-slide every 3 seconds
        >
          <div className="carousel-inner">
            {productChunks.map((chunk, index) => (
              <div
                className={`carousel-item ${index === 0 ? "active" : ""}`}
                key={index}
              >
                <div className="row">
                  {chunk.map((product) => (
                    <div className="col-md-3" key={product._id}>
                      <img
                        src={`http://localhost:8000/uploads/${product.image}`}
                        className="d-block w-100 carousel-image"
                        alt={product.name}
                        onClick={() => openProductDetails(product._id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Controls */}
          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#multiItemCarousel"
            data-bs-slide="prev"
          >
            <span className="carousel-control-prev-icon"></span>
          </button>
          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#multiItemCarousel"
            data-bs-slide="next"
          >
            <span className="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>
    );
  };

  if (error) {
    return <p className="text-danger text-center">{error}</p>;
  }

  if (!product) {
    return <p className="text-center">Loading product details...</p>;
  }

  return (
    <div className="my-5 product-details container">
      <button
        onClick={() => navigate("/customerdashboard")}
        className="btn btn-outline-secondary mb-3 mt-4 backserach-btn"
      >
        ← Back to Search
      </button>

      <div className="row">
        <div className="col-md-5 text-center">
          {product.image && (
            <img
              src={`http://localhost:8000/uploads/${product.image}`}
              className="img-fluid rounded"
              alt={product.name}
              style={{ maxHeight: "350px", objectFit: "contain" }}
            />
          )}
        </div>

        <div className="col-md-7">
          <h2 className="fw-bold text-primary product-name">{product.name}</h2>
          <p className="text-muted product-brand">
            {product.category} - {product.brand}
          </p>
          <p className="fs-4 text-success product-price">Rs. {product.price}</p>
          <div>
            {renderRatingStars(product.rating)} <span>({product.rating})</span>
          </div>

          <h5 className="mt-3">Description:</h5>
          <p>{product.description}</p>

          <h5>Seller Information:</h5>
          <p className="text-primary">
            {product.owner.firstName} {product.owner.surname} (
            {product.owner.username})
          </p>
          <p>
            Contact: {product.owner.contactNo} ({product.owner.email})
          </p>

          {/* Buttons */}
          <button
            className="btn btn-primary me-2 product-add"
            onClick={handleAddToCart}
          >
            🛒 Add to Cart
          </button>
          <button
            className="btn btn-warning product-review"
            onClick={() => setShowReviewModal(true)}
          >
            Give Review
          </button>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Give a Review</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReviewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <label className="form-label">Your Rating:</label>
                <div className="mb-3">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span
                      key={index}
                      className={
                        index < rating
                          ? "text-warning fs-4"
                          : "text-secondary fs-4"
                      }
                      style={{ cursor: "pointer" }}
                      onClick={() => setRating(index + 1)}
                    >
                      {index < rating ? "★" : "☆"}
                    </span>
                  ))}
                  <span className="ms-2">({rating})</span>
                </div>

                <label className="form-label">Your Review:</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                ></textarea>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowReviewModal(false)}
                >
                  Close
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmitReview}
                >
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {renderProducts(fullProductList.slice(0, 8), "SIMILAR PRODUCTS")}
    </div>
  );
}

export default CustomerProductDetails;
