import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/ProductDetails.css';

function CustomerProductDetails() {
  const userId = localStorage.getItem('userId');
  const { productId } = useParams(); // Get product ID from URL
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Review Form State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/product/getProductById/${productId}`);
        setProduct(response.data.product);
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError('Failed to load product details. Please try again.');
      }
    };
    fetchProductDetails();
  }, [productId]);

  const renderRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={index < Math.floor(rating) ? "text-warning" : "text-secondary"}>
        {index < Math.floor(rating) ? '★' : '☆'}
      </span>
    ));
  };

  if (error) {
    return <p className="text-danger">{error}</p>;
  }

  if (!product) {
    return <p>Loading product details...</p>;
  }

  // Handle adding product to cart
  const handleAddToCart = async (productId, price) => {
    try {
      await axios.post('http://localhost:8000/cart/add', { userId, productId, quantity: 1, price: price });
      alert('Your Product is Added to Cart'); 
    } catch (err) {
      console.error('Error adding product to cart:', err);
      setError('Failed to add product to cart. Please try again.');
    }
  };

  // Handle Review Submission
  const handleSubmitReview = async () => {
    try {
      await axios.post(`http://localhost:8000/product/givereview/${productId}`, {
        userId,
        review: reviewText,
        rating
      });

      // Refresh product details to show new review
      const response = await axios.get(`http://localhost:8000/product/getProductById/${productId}`);
      setProduct(response.data.product);

      setShowReviewModal(false); // Close the modal
      setReviewText(''); // Reset form
      setRating(5); // Reset rating
    } catch (err) {
      console.error('Error submitting review:', err);
      setError('Failed to submit review. Please try again.');
    }
  };

  return (
    <div className="container my-5">
      <div className="card shadow-lg">
        <div className="card-body">
          <button onClick={() => navigate('/customerdashboard')} className="btn btn-outline-secondary mb-3">
            ← Back to Search
          </button>

          <h2 className="text-center mb-4">{product.name}</h2>

          {product.image && (
            <div className="text-center mb-4">
              <img 
                src={`http://localhost:8000/uploads/${product.image}`} 
                className="img-fluid" 
                alt={product.name} 
                style={{ maxHeight: '300px', objectFit: 'contain' }}
              />
            </div>
          )}

          <div className="row">
            <div className="col-md-6">
              <h5 className="text-muted">Category:</h5>
              <p>{product.category}</p>
              <h5 className="text-muted">Brand:</h5>
              <p>{product.brand}</p>
              <h5 className="text-muted">Price:</h5>
              <p className="text-success">Rs.{product.price}</p>
              <h5 className="text-muted">Seller:</h5>
              <p className="text-primary">{product.owner.firstName} {product.owner.surname} ({product.owner.username})</p>
              <h5 className="text-muted">Seller Contact:</h5>
              <p className="text-primary">{product.owner.contactNo} ({product.owner.email})</p>
              <h5 className="text-muted">Rating:</h5>
              <div>{renderRatingStars(product.rating)} <span>({product.rating})</span></div>
            </div>
            <div className="col-md-6">
              <h5 className="text-muted">Description:</h5>
              <p>{product.description}</p>
            </div>
          </div>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="mt-4">
              <h5 className="text-muted">Reviews:</h5>
              <ul className="list-group">
                {product.reviews.map((review, index) => (
                  <li key={index} className="list-group-item">
                    {review}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-muted">No reviews yet.</p>
          )}

          <button 
            onClick={() => handleAddToCart(product._id, product.price)} 
            className="btn btn-primary mt-3"
          >
            Add to Cart
          </button>

          <button 
            onClick={() => setShowReviewModal(true)} 
            className="btn btn-success mt-3 ms-2"
          >
            Give Review
          </button>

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


        </div>
      </div>
    </div>
  );
}

export default CustomerProductDetails;
