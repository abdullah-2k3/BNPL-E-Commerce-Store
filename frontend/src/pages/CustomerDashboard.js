import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { SearchContext } from "../components/SearchContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/CustomerDashboard.css";
import bannerImage from "../customerdashboard-image.jpg";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import {
  electronicBrands,
  electronicCategories,
} from "../components/productData";
// import Recommendations from '../components/Recommendations';

function CustomerDashboard() {
  const userId = localStorage.getItem("userId");
  const firstName = localStorage.getItem("firstName");
  const surname = localStorage.getItem("surname");
  const { keyword, setKeyword } = useContext(SearchContext);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const { fullProductList, setFullProductList } = useContext(SearchContext);
  const { filteredProducts, setFilteredProducts } = useContext(SearchContext);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [error, setError] = useState("");
  const [priceSortOrder, setPriceSortOrder] = useState("asc");
  const [sortBy, setSortBy] = useState("price");
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const navigate = useNavigate();
  const productGridRef = useRef(null);
  const allRecommendedProducts = useRef(null);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/product/getAllProducts"
        );
        setFullProductList(response.data.products);
        setFilteredProducts(response.data.products);

        if (keyword) {
          setTimeout(() => applyFilters(), 0);
        }
        setError("");
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again.");
      }
    };

    const fetchRecommendations = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/api/v1/recommendations/${userId}`
        );
        setRecommendedProducts(response.data);

        allRecommendedProducts.current = response.data;
        setError("");
      } catch (err) {
        console.error("Error fetching recommendations:", err);
        setError("Failed to load recommendations. Please try again.");
      }
    };

    const fetchCart = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/cart/${userId}`
        );
        setCartItems(response.data.cart.items);
      } catch (err) {
        console.error("Error fetching cart:", err);
      }
    };

    fetchProducts();
    fetchRecommendations();
    fetchCart();

    return () => controller.abort();
  }, [userId, keyword]);

  // 🔹 Scroll to product grid when 'Shop Now' button is clicked
  const scrollToProducts = () => {
    productGridRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // 🔹 Apply Filters
  const applyFilters = async () => {
    setRecommendedProducts(null);
    const filtered = fullProductList.filter((product) => {
      const matchesKeyword = keyword
        ? product.name.toLowerCase().includes(keyword.toLowerCase())
        : true;
      const matchesCategory = category ? product.category === category : true;
      const matchesBrand = brand ? product.brand === brand : true;
      const matchesMinPrice = minPrice
        ? product.price >= Number(minPrice)
        : true;
      const matchesMaxPrice = maxPrice
        ? product.price <= Number(maxPrice)
        : true;

      return (
        matchesKeyword &&
        matchesCategory &&
        matchesBrand &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });

    if (sortBy === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else {
      filtered.sort((a, b) =>
        priceSortOrder === "asc" ? a.price - b.price : b.price - a.price
      );
    }

    setFilteredProducts(filtered);

    if (filtered.length === 0) {
      setError("No products found. Try using different keywords.");
    } else {
      setError("");
    }

    // 🔹 Store search history in the database
    try {
      if (filtered.length !== 0) {
        await axios.post("http://localhost:8000/searchhistory/store", {
          userId,
          keyword,
          category,
          brand,
          minPrice,
          maxPrice,
        });
      }
    } catch (error) {
      console.error("Error storing search history:", error);
    }
  };

  // 🔹 Clear Filters
  const clearFilters = () => {
    setKeyword("");
    setCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setPriceSortOrder("");
    setSortBy("");
    setFilteredProducts(fullProductList);
    setRecommendedProducts(allRecommendedProducts.current);
    setError("");
  };

  // 🔹 Add product to cart
  const handleAddToCart = async (e, productId, price) => {
    e.stopPropagation();
    try {
      await axios.post("http://localhost:8000/cart/add", {
        userId,
        productId,
        quantity: 1,
        price,
      });
      setCartItems([...cartItems, { productId, price, quantity: 1 }]);
      alert("Product added to cart successfully!");
    } catch (err) {
      console.error("Error adding product to cart:", err);
    }
  };

  const toggleCompare = (product) => {
    setSelectedForComparison((prev) => {
      if (prev.some((p) => p._id === product._id)) {
        return prev.filter((p) => p._id !== product._id);
      } else {
        return [...prev, product];
      }
    });
  };

  // 🔹 Open product details page
  const openProductDetails = (productId) => {
    navigate(`/customerproduct/${productId}`);
  };

  const renderProducts = (products, title) => (
    <div className="container-fluid" style={{ padding: "5px" }}>
      <h1 className="heading">{title}</h1>

      <div ref={productGridRef} className="product-grid">
        {error && <p className="text-danger">{error}</p>}
        {products.map((product) => (
          <div
            className="product-card"
            key={product._id}
            onClick={() => openProductDetails(product._id)}
          >
            <img
              src={`http://localhost:8000/uploads/${product.image}`}
              alt={product.name}
            />
            <h5>{product.name}</h5>
            <p>Category: {product.category}</p>
            <p>Brand: {product.brand}</p>
            <p>Price: Rs.{product.price}</p>
            <button
              className="btn btn-primary"
              style={{ marginBottom: "10px" }}
              onClick={(e) => handleAddToCart(e, product._id, product.price)}
            >
              Add to Cart
            </button>
            <button
              className={`btn ${
                selectedForComparison.some((p) => p._id === product._id)
                  ? "btn-danger"
                  : "btn-info"
              }`}
              style={{ borderRadius: "20px", width: "50%" }}
              onClick={(e) => {
                e.stopPropagation();
                toggleCompare(product);
              }}
            >
              {selectedForComparison.some((p) => p._id === product._id)
                ? "Remove"
                : "Compare"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <Navbar
        cartItemCount={cartItems.length}
        firstName={firstName}
        surname={surname}
      />
      <div className="dashboard-content">
        <div className="main-content">
          {/* 🔹 Banner Section */}
          <div className="banner">
            <img src={bannerImage} alt="Shop Banner" className="banner-image" />
            <button className="shop-now-btn" onClick={scrollToProducts}>
              Shop Now
            </button>
          </div>

          {/* 🔹 Search & Filters Section */}
          <div className="search-filter-container">
            <div className="dropdown-container">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="dropdown"
              >
                <option value="">Select Category</option>
                {electronicCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="dropdown"
              >
                <option value="">Select Brand</option>
                {electronicBrands.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>
            </div>
            <div className="pricefillter-wrapper">
              <input
                type="number"
                placeholder="Min Price"
                className="price-fillter"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                placeholder="Max Price"
                className="price-fillter"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />

              <button className="search-icon-btn" onClick={applyFilters}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="black"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
            </div>
            <div className="d-flex justify-content-between my-2 fillter-warpper">
              <div className="fillters">
                <button
                  onClick={clearFilters}
                  className="btn btn-outline-secondary me-2 clear-fillter"
                >
                  Clear Filters
                </button>
                <button
                  onClick={() =>
                    setSortBy(sortBy === "price" ? "rating" : "price")
                  }
                  className="btn btn-outline-primary sort-rating"
                >
                  Sort by {sortBy === "price" ? "Rating" : "Price"}
                </button>
                {sortBy === "price" && (
                  <button
                    onClick={() =>
                      setPriceSortOrder(
                        priceSortOrder === "asc" ? "desc" : "asc"
                      )
                    }
                    className="btn btn-outline-primary ms-2 sort-price"
                  >
                    Price:{" "}
                    {priceSortOrder === "asc" ? "Low to High" : "High to Low"}
                  </button>
                )}
              </div>
            </div>

            {selectedForComparison.length > 1 && (
              <div className="comparison-section">
                <button
                  className="btn btn-info me-2"
                  onClick={() => setShowComparison(true)}
                >
                  Comparison Table
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => setSelectedForComparison([])}
                >
                  Clear Comparison
                </button>
              </div>
            )}
          </div>

          {/* 🔹 Product Recommendation Section */}

          {/* Render Recommended Products if available */}
          {recommendedProducts &&
            recommendedProducts.length > 0 &&
            renderProducts(recommendedProducts, "For You")}

          <div class="mt-3"></div>
          {/* Always Render All Products */}
          {renderProducts(filteredProducts, "Explore All")}
        </div>
      </div>

      {/* Comparison Table Modal */}
      <Modal
        show={showComparison}
        onHide={() => setShowComparison(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Product Comparison</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {selectedForComparison.map((product) => (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.brand}</td>
                  <td>Rs.{product.price}</td>
                  <td>{product.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowComparison(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default CustomerDashboard;
