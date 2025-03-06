import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/ProductDetails.css';

function VenderProductDetails() {
  const { productId } = useParams(); // Get product ID from URL
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate(); // Hook to navigate programmatically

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

  return (
    <div className="container my-5">
      <div className="card shadow-lg">
        <div className="card-body">
          <button onClick={() => navigate('/vendordashboard')} className="btn btn-outline-secondary mb-3">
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
              <div className="mb-3">
                <h5 className="text-muted">Category:</h5>
                <p>{product.category}</p>
              </div>
              <div className="mb-3">
                <h5 className="text-muted">Brand:</h5>
                <p>{product.brand}</p>
              </div>
              <div className="mb-3">
                <h5 className="text-muted">Price:</h5>
                <p className="text-success">Rs.{product.price}</p>
              </div>
              <div className="col-md-6">
              </div>
              <div className="mb-3">
                <h5 className="text-muted">Rating:</h5>
                <div>{renderRatingStars(product.rating)} <span>({product.rating})</span></div>
              </div>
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
          <p className="card-text">
            <strong>Inventory Left:</strong> {product.inventory_left}
          </p>
        </div>
      </div>
    </div>
  );
}

export default VenderProductDetails;


