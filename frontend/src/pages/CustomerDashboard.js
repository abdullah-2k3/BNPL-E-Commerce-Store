import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
// import Sidebar from "../components/Sidebar";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/CustomerDashboard.css";
import bannerImage from "../customerdashboard-image.jpg";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

// import Recommendations from '../components/Recommendations';

const electronicCategories = [
  // Computing & Mobile
  "Laptop",
  "Smartphone",
  "Tablet",
  "Monitor",
  "Printer",
  "Projector",
  "Smartwatch",
  "Accessories",
  "Mouse",
  "Keyboard",

  // Audio & Video
  "TV",
  "Speaker",
  "Home Theater System",
  "Headphone",
  "Earbuds",
  "Soundbar",
  "Microphone",
  "MP3 Player",

  // Cameras & Imaging
  "Camera",
  "Camcorder",
  "Drone",
  "Security Camera",
  "Webcam",

  // Gaming
  "Gaming Console",
  "Gaming Laptop",
  "Gaming Monitor",
  "VR Headset",
  "Gaming Controller",
  "Joystick",

  // Home & Kitchen Electronics
  "Refrigerator",
  "Washing Machine",
  "Microwave",
  "Air Conditioner",
  "Vacuum Cleaner",
  "Coffee Maker",
  "Blender",
  "Toaster",
  "Dishwasher",
  "Electric Kettle",
  "Food Processor",
  "Induction Cooktop",
  "Rice Cooker",

  // Personal Care Electronics
  "Trimmer",
  "Hair Dryer",
  "Hair Straightener",
  "Electric Shaver",
  "Epilator",
  "Massager",
  "Electric Toothbrush",

  // Smart Home
  "Smart Light",
  "Smart Lock",
  "Smart Plug",
  "Smart Thermostat",
  "Robot Vacuum",
  "Smart Doorbell",

  // Others
  "Power Bank",
  "UPS",
  "Surge Protector",
  "Electric Scooter",
  "3D Printer",
  "Fitness Tracker",
  "Car Dash Cam",
];

// const categoryPriceRanges = {
//   // Computing & Mobile
//   Laptop: { min: 80000, max: 600000 },
//   Smartphone: { min: 30000, max: 400000 },
//   Tablet: { min: 25000, max: 250000 },
//   Monitor: { min: 20000, max: 350000 },
//   Printer: { min: 15000, max: 200000 },
//   Projector: { min: 50000, max: 800000 },
//   Smartwatch: { min: 10000, max: 150000 },
//   Accessories: { min: 2000, max: 50000 },
//   Mouse: { min: 3000, max: 50000 },
//   Keyboard: { min: 5000, max: 80000 },

//   // Audio & Video
//   TV: { min: 50000, max: 1200000 },
//   Speaker: { min: 5000, max: 250000 },
//   "Home Theater System": { min: 50000, max: 600000 },
//   Headphone: { min: 5000, max: 150000 },
//   Earbuds: { min: 5000, max: 50000 },
//   Soundbar: { min: 30000, max: 300000 },
//   Microphone: { min: 8000, max: 200000 },
//   "MP3 Player": { min: 5000, max: 70000 },

//   // Cameras & Imaging
//   Camera: { min: 70000, max: 1200000 },
//   Camcorder: { min: 50000, max: 500000 },
//   Drone: { min: 100000, max: 1200000 },
//   "Security Camera": { min: 10000, max: 200000 },
//   Webcam: { min: 5000, max: 80000 },

//   // Gaming
//   "Gaming Console": { min: 80000, max: 250000 },
//   "Gaming Laptop": { min: 200000, max: 700000 },
//   "Gaming Monitor": { min: 40000, max: 500000 },
//   "VR Headset": { min: 50000, max: 400000 },
//   "Gaming Controller": { min: 10000, max: 70000 },
//   Joystick: { min: 10000, max: 50000 },

//   // Home & Kitchen Electronics
//   Refrigerator: { min: 100000, max: 800000 },
//   "Washing Machine": { min: 70000, max: 500000 },
//   Microwave: { min: 20000, max: 200000 },
//   "Air Conditioner": { min: 150000, max: 700000 },
//   "Vacuum Cleaner": { min: 30000, max: 250000 },
//   "Coffee Maker": { min: 10000, max: 100000 },
//   Blender: { min: 5000, max: 50000 },
//   Toaster: { min: 5000, max: 30000 },
//   Dishwasher: { min: 150000, max: 600000 },
//   "Electric Kettle": { min: 5000, max: 50000 },
//   "Food Processor": { min: 20000, max: 150000 },
//   "Induction Cooktop": { min: 50000, max: 300000 },
//   "Rice Cooker": { min: 10000, max: 100000 },

//   // Personal Care Electronics
//   Trimmer: { min: 5000, max: 50000 },
//   "Hair Dryer": { min: 5000, max: 50000 },
//   "Hair Straightener": { min: 8000, max: 70000 },
//   "Electric Shaver": { min: 10000, max: 100000 },
//   Epilator: { min: 10000, max: 80000 },
//   Massager: { min: 10000, max: 150000 },
//   "Electric Toothbrush": { min: 8000, max: 50000 },

//   // Smart Home
//   "Smart Light": { min: 3000, max: 15000 },
//   "Smart Lock": { min: 20000, max: 150000 },
//   "Smart Plug": { min: 3000, max: 15000 },
//   "Smart Thermostat": { min: 30000, max: 150000 },
//   "Robot Vacuum": { min: 100000, max: 600000 },
//   "Smart Doorbell": { min: 20000, max: 100000 },

//   // Others
//   "Power Bank": { min: 5000, max: 50000 },
//   UPS: { min: 30000, max: 500000 },
//   "Surge Protector": { min: 5000, max: 20000 },
//   "Electric Scooter": { min: 100000, max: 800000 },
//   "3D Printer": { min: 200000, max: 1000000 },
//   "Fitness Tracker": { min: 8000, max: 100000 },
//   "Car Dash Cam": { min: 15000, max: 150000 },
// };

const electronicBrands = [
  // Computing & Mobile
  "Apple",
  "Samsung",
  "Sony",
  "LG",
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Acer",
  "MSI",
  "Google",
  "Microsoft",
  "Razer",

  // Audio & Video
  "Bose",
  "JBL",
  "Sony",
  "Sennheiser",
  "Beats",
  "Harman Kardon",
  "Bang & Olufsen",
  "Marshall",
  "Anker",
  "Shure",

  // Cameras & Imaging
  "Canon",
  "Nikon",
  "GoPro",
  "Sony",
  "DJI",
  "Fujifilm",
  "Panasonic",
  "Olympus",
  "Leica",

  // Gaming
  "PlayStation",
  "Xbox",
  "Nintendo",
  "Logitech",
  "SteelSeries",
  "Corsair",
  "HyperX",
  "Razer",
  "Alienware",

  // Home & Kitchen Electronics
  "Whirlpool",
  "Haier",
  "Bosch",
  "Philips",
  "Panasonic",
  "Electrolux",
  "KitchenAid",
  "Tefal",
  "Morphy Richards",
  "Black+Decker",
  "Dyson",
  "Miele",

  // Personal Care Electronics
  "Braun",
  "Philips",
  "Remington",
  "Wahl",
  "Panasonic",
  "Oral-B",
  "Beurer",

  // Smart Home & Others
  "Ring",
  "Nest",
  "Eufy",
  "TP-Link",
  "Amazon",
  "Google Nest",
  "Wyze",
  "iRobot",
  "Ecobee",
  "Blink",
  "Arlo",
];

function CustomerDashboard() {
  const userId = localStorage.getItem("userId");
  const firstName = localStorage.getItem("firstName");
  const surname = localStorage.getItem("surname");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [fullProductList, setFullProductList] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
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

  useEffect(() => {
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
  }, [userId]);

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

  // 🔹 Sorting Function
  const applySorting = () => {
    let sortedProducts = [...filteredProducts];

    if (sortBy === "rating") {
      sortedProducts.sort((a, b) => b.rating - a.rating);
    } else {
      sortedProducts.sort((a, b) =>
        priceSortOrder === "asc" ? a.price - b.price : b.price - a.price
      );
    }

    setFilteredProducts(sortedProducts);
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

  useEffect(() => {
    applySorting();
  }, [priceSortOrder, sortBy]);

  const togglePriceSortOrder = () => {
    setPriceSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
    setSortBy("price");
  };

  const sortByRating = () => {
    setSortBy("rating");
  };

  // 🔹 Open product details page
  const openProductDetails = (productId) => {
    navigate(`/customerproduct/${productId}`);
  };

  const renderProducts = (products, title) => (
    <div style={{ padding: "5px" }}>
      <h1>{title}</h1>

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
            <input
              type="text"
              placeholder="Search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />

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

            <input
              type="number"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              type="number"
              placeholder="Max Price"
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

            <div className="d-flex justify-content-between my-2">
              <div>
                <button
                  onClick={clearFilters}
                  className="btn btn-outline-secondary me-2"
                >
                  Clear Filters
                </button>
                <button
                  onClick={() =>
                    setSortBy(sortBy === "price" ? "rating" : "price")
                  }
                  className="btn btn-outline-primary"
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
                    className="btn btn-outline-primary ms-2"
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
