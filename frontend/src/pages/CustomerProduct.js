import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/ProductDetails.css';
import img1 from '../images/1.jpg';
import img2 from '../images/2.jpg';
import img3 from '../images/3.jpg';
import img4 from '../images/4.jpg';
import img5 from '../images/5.jpg';
// import img6 from '../images/6.jpg';

function CustomerProductDetails() {
  const userId = localStorage.getItem('userId');
  const { productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  // Fetch Product Details
  const fetchProductDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/product/getProductById/${productId}`);
      setProduct(response.data.product);
    } catch (err) {
      console.error("Error fetching product details:", err);
      setError('Failed to load product details. Please try again.');
    }
  };

  // Add to Cart Function
  const handleAddToCart = async () => {
    try {
      await axios.post('http://localhost:8000/cart/add', {
        userId,
        productId,
        quantity: 1,
        price: product.price
      });

      alert('✅ Your Product has been added to Cart!');
    } catch (err) {
      console.error('Error adding product to cart:', err);
      alert('❌ Failed to add product to cart.');
    }
  };

  // Submit Review Function
  const handleSubmitReview = async () => {
    try {
      await axios.post(`http://localhost:8000/product/givereview/${productId}`, {
        userId,
        review: reviewText,
        rating
      });

      fetchProductDetails();
      setShowReviewModal(false);
      setReviewText('');
      setRating(5);
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('❌ Failed to submit review.');
    }
  };

  // Render Rating Stars
  const renderRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={index < Math.floor(rating) ? "text-warning" : "text-secondary"}>
        {index < Math.floor(rating) ? '★' : '☆'}
      </span>
    ));
  };

  if (error) {
    return <p className="text-danger text-center">{error}</p>;
  }

  if (!product) {
    return <p className="text-center">Loading product details...</p>;
  }

  return (
    <div className="container-fluid my-5 product-details">

      <button onClick={() => navigate('/customerdashboard')} className="btn btn-outline-secondary mb-3 backserach-btn">
        ← Back to Search
      </button>

      <div className="row">
        <div className="col-md-5 text-center">
          {product.image && (
            <img src={`http://localhost:8000/uploads/${product.image}`} 
              className="img-fluid rounded" 
              alt={product.name} 
              style={{ maxHeight: '350px', objectFit: 'contain' }}
            />
          )}
        </div>
        
        <div className="col-md-7">
          <h2 className="fw-bold text-primary product-name">{product.name}</h2>
          <p className="text-muted product-brand">{product.category} - {product.brand}</p>
          <p className="fs-4 text-success product-price">Rs. {product.price}</p>
          <div>{renderRatingStars(product.rating)} <span>({product.rating})</span></div>
          
          <h5 className="mt-3">Description:</h5>
          <p>{product.description}</p>
          
          <h5>Seller Information:</h5>
          <p className="text-primary">{product.owner.firstName} {product.owner.surname} ({product.owner.username})</p>
          <p>Contact: {product.owner.contactNo} ({product.owner.email})</p>
          
          {/* Buttons */}
          <button className="btn btn-primary me-2 product-add" onClick={handleAddToCart}>
            🛒 Add to Cart
          </button>
          <button className="btn btn-warning product-review" onClick={() => setShowReviewModal(true)}>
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
                <button type="button" className="btn-close" onClick={() => setShowReviewModal(false)}></button>
              </div>
              <div className="modal-body">
                <label className="form-label">Your Rating:</label>
                <div className="mb-3">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span
                      key={index}
                      className={index < rating ? "text-warning fs-4" : "text-secondary fs-4"}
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
                <button className="btn btn-secondary" onClick={() => setShowReviewModal(false)}>Close</button>
                <button className="btn btn-primary" onClick={handleSubmitReview}>Submit Review</button>
              </div>
            </div>
          </div>
        </div>
      )}
        
      {/* 🔹 Bootstrap Multi-Item Carousel at the End */}
      <div id="multiItemCarousel" className="carousel slide mt-5" data-bs-ride="carousel">
        <div>
          <h2 className="carousel-heading">Similar Products</h2>
        </div>
        <div className="carousel-inner">
          <div className="carousel-item active">
            <div className="row">
              <div className="col-md-3">
                <img src={img1} className="d-block w-100 carousel-image" alt="Image 1" />
              </div>
              <div className="col-md-3">
                <img src={img2} className="d-block w-100 carousel-image" alt="Image 2" />
              </div>
              <div className="col-md-3">
                <img src={img3} className="d-block w-100 carousel-image" alt="Image 3" />
              </div>
              <div className="col-md-3">
                <img src={img3} className="d-block w-100 carousel-image" alt="Image 3" />
              </div>
            </div>
          </div>
          <div className="carousel-item">
            <div className="row">
              <div className="col-md-3">
                <img src={img4} className="d-block w-100 carousel-image" alt="Image 4" />
              </div>
              <div className="col-md-3">
                <img src={img5} className="d-block w-100 carousel-image" alt="Image 5" />
              </div>
              <div className="col-md-3">
                <img src={img5} className="d-block w-100 carousel-image" alt="Image 5" />
              </div>
              <div className="col-md-3">
                <img src={img5} className="d-block w-100 carousel-image" alt="Image 5" />
              </div>
            </div>
          </div>
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#multiItemCarousel" data-bs-slide="prev">
          <span className="carousel-control-prev-icon"></span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#multiItemCarousel" data-bs-slide="next">
          <span className="carousel-control-next-icon"></span>
        </button>
      </div>

    </div>
  );
}

export default CustomerProductDetails;
