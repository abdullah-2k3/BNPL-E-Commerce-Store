import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/ProductSearch.css";

const electronicCategories = [
  // Computing & Mobile
  "Laptop", "Smartphone", "Tablet", "Monitor", "Printer", "Projector",  
  "Smartwatch", "Accessories", "Mouse", "Keyboard",

  // Audio & Video
  "TV", "Speaker", "Home Theater System", "Headphone", "Earbuds", "Soundbar",  
  "Microphone", "MP3 Player",

  // Cameras & Imaging
  "Camera", "Camcorder", "Drone", "Security Camera", "Webcam",  

  // Gaming
  "Gaming Console", "Gaming Laptop", "Gaming Monitor", "VR Headset",  
  "Gaming Controller", "Joystick",  

  // Home & Kitchen Electronics
  "Refrigerator", "Washing Machine", "Microwave", "Air Conditioner",  
  "Vacuum Cleaner", "Coffee Maker", "Blender", "Toaster", "Dishwasher",  
  "Electric Kettle", "Food Processor", "Induction Cooktop", "Rice Cooker",  

  // Personal Care Electronics
  "Trimmer", "Hair Dryer", "Hair Straightener", "Electric Shaver",  
  "Epilator", "Massager", "Electric Toothbrush",  

  // Smart Home
  "Smart Light", "Smart Lock", "Smart Plug", "Smart Thermostat",  
  "Robot Vacuum", "Smart Doorbell",  

  // Others
  "Power Bank", "UPS", "Surge Protector", "Electric Scooter",  
  "3D Printer", "Fitness Tracker", "Car Dash Cam"
];

const categoryPriceRanges = {
  // Computing & Mobile
  "Laptop": { min: 80000, max: 600000 },
  "Smartphone": { min: 30000, max: 400000 },
  "Tablet": { min: 25000, max: 250000 },
  "Monitor": { min: 20000, max: 350000 },
  "Printer": { min: 15000, max: 200000 },
  "Projector": { min: 50000, max: 800000 },
  "Smartwatch": { min: 10000, max: 150000 },
  "Accessories": { min: 2000, max: 50000 },
  "Mouse": { min: 3000, max: 50000 },
  "Keyboard": { min: 5000, max: 80000 },

  // Audio & Video
  "TV": { min: 50000, max: 1200000 },
  "Speaker": { min: 5000, max: 250000 },
  "Home Theater System": { min: 50000, max: 600000 },
  "Headphone": { min: 5000, max: 150000 },
  "Earbuds": { min: 5000, max: 50000 },
  "Soundbar": { min: 30000, max: 300000 },
  "Microphone": { min: 8000, max: 200000 },
  "MP3 Player": { min: 5000, max: 70000 },

  // Cameras & Imaging
  "Camera": { min: 70000, max: 1200000 },
  "Camcorder": { min: 50000, max: 500000 },
  "Drone": { min: 100000, max: 1200000 },
  "Security Camera": { min: 10000, max: 200000 },
  "Webcam": { min: 5000, max: 80000 },

  // Gaming
  "Gaming Console": { min: 80000, max: 250000 },
  "Gaming Laptop": { min: 200000, max: 700000 },
  "Gaming Monitor": { min: 40000, max: 500000 },
  "VR Headset": { min: 50000, max: 400000 },
  "Gaming Controller": { min: 10000, max: 70000 },
  "Joystick": { min: 10000, max: 50000 },

  // Home & Kitchen Electronics
  "Refrigerator": { min: 100000, max: 800000 },
  "Washing Machine": { min: 70000, max: 500000 },
  "Microwave": { min: 20000, max: 200000 },
  "Air Conditioner": { min: 150000, max: 700000 },
  "Vacuum Cleaner": { min: 30000, max: 250000 },
  "Coffee Maker": { min: 10000, max: 100000 },
  "Blender": { min: 5000, max: 50000 },
  "Toaster": { min: 5000, max: 30000 },
  "Dishwasher": { min: 150000, max: 600000 },
  "Electric Kettle": { min: 5000, max: 50000 },
  "Food Processor": { min: 20000, max: 150000 },
  "Induction Cooktop": { min: 50000, max: 300000 },
  "Rice Cooker": { min: 10000, max: 100000 },

  // Personal Care Electronics
  "Trimmer": { min: 5000, max: 50000 },
  "Hair Dryer": { min: 5000, max: 50000 },
  "Hair Straightener": { min: 8000, max: 70000 },
  "Electric Shaver": { min: 10000, max: 100000 },
  "Epilator": { min: 10000, max: 80000 },
  "Massager": { min: 10000, max: 150000 },
  "Electric Toothbrush": { min: 8000, max: 50000 },

  // Smart Home
  "Smart Light": { min: 3000, max: 15000 },
  "Smart Lock": { min: 20000, max: 150000 },
  "Smart Plug": { min: 3000, max: 15000 },
  "Smart Thermostat": { min: 30000, max: 150000 },
  "Robot Vacuum": { min: 100000, max: 600000 },
  "Smart Doorbell": { min: 20000, max: 100000 },

  // Others
  "Power Bank": { min: 5000, max: 50000 },
  "UPS": { min: 30000, max: 500000 },
  "Surge Protector": { min: 5000, max: 20000 },
  "Electric Scooter": { min: 100000, max: 800000 },
  "3D Printer": { min: 200000, max: 1000000 },
  "Fitness Tracker": { min: 8000, max: 100000 },
  "Car Dash Cam": { min: 15000, max: 150000 }
};


const electronicBrands = [
  // Computing & Mobile
  "Apple", "Samsung", "Sony", "LG", "Dell", "HP", "Lenovo", "Asus",
  "Acer", "MSI", "Google", "Microsoft", "Razer",  

  // Audio & Video
  "Bose", "JBL", "Sony", "Sennheiser", "Beats", "Harman Kardon",  
  "Bang & Olufsen", "Marshall", "Anker", "Shure",  

  // Cameras & Imaging
  "Canon", "Nikon", "GoPro", "Sony", "DJI", "Fujifilm",  
  "Panasonic", "Olympus", "Leica",  

  // Gaming
  "PlayStation", "Xbox", "Nintendo", "Logitech", "SteelSeries",  
  "Corsair", "HyperX", "Razer", "Alienware",  

  // Home & Kitchen Electronics
  "Whirlpool", "Haier", "Bosch", "Philips", "Panasonic",  
  "Electrolux", "KitchenAid", "Tefal", "Morphy Richards",  
  "Black+Decker", "Dyson", "Miele",  

  // Personal Care Electronics
  "Braun", "Philips", "Remington", "Wahl", "Panasonic",  
  "Oral-B", "Beurer",  

  // Smart Home & Others
  "Ring", "Nest", "Eufy", "TP-Link", "Amazon", "Google Nest",  
  "Wyze", "iRobot", "Ecobee", "Blink", "Arlo"  
];

function VendorDashboard() {
  const firstName = localStorage.getItem("firstName");
  const surname = localStorage.getItem("surname");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [fullProductList, setFullProductList] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [error, setError] = useState("");
  const [priceSortOrder, setPriceSortOrder] = useState("asc");
  const [sortBy, setSortBy] = useState("price");
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [inventoryChange, setInventoryChange] = useState({});
  const [editedProduct, setEditedProduct] = useState({
    _id: "",
    name: "",
    price: "",
    description: "",
    image: "",
    newImage: null,
    brand: "",
    category: "",
    inventory_left: "",
  });
  const navigate = useNavigate();
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: "",
    brand: "",
    category: "",
    inventory_left: "",
    rating: 5,
  });

  useEffect(() => {
    const fetchVendorProducts = async () => {
      const vendorId = localStorage.getItem("userId");
      if (!vendorId) {
        setError("No vendor logged in");
        return;
      }
      try {
        const response = await axios.get(
          "http://localhost:8000/product/getAllProducts"
        );
        const vendorProducts = response.data.products.filter(
          (product) => product.owner === vendorId
        );
        setFullProductList(vendorProducts);
        setFilteredProducts(vendorProducts);
        if (vendorProducts.length === 0) {
          setError("No products found for this vendor.");
        } else {
          setError("");
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again.");
      }
    };
    fetchVendorProducts();
  }, [navigate]);

  const applyFilters = () => {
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
  };

  useEffect(() => {
    applyFilters();
  }, [keyword, category, brand, minPrice, maxPrice, priceSortOrder, sortBy]);

  const clearFilters = () => {
    setKeyword("");
    setCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setPriceSortOrder("asc");
    setSortBy("price");
    setFilteredProducts(fullProductList);
    setError("");
  };

  const handleDeleteProduct = async (productId) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this product?"
      );
      if (!confirmDelete) return;
      await axios.delete(
        `http://localhost:8000/product/deleteProduct/${productId}`
      );

      const updatedProducts = fullProductList.filter(
        (product) => product._id !== productId
      );

      setFullProductList(updatedProducts);
      setFilteredProducts(updatedProducts);
    } catch (err) {
      console.error("Error deleting product:", err);
      alert("Failed to delete product. Please try again.");
    }
  };

  const handleImageChange = (e) => {
    setNewProduct((prev) => ({ ...prev, image: e.target.files[0] }));
  };

  const handleAddProduct = async () => {
    const vendorId = localStorage.getItem("userId");
    if (!vendorId) {
      alert("No vendor logged in");
      return;
    }
    const formData = new FormData();
    formData.append("name", newProduct.name);
    formData.append("price", newProduct.price);
    formData.append("description", newProduct.description);
    formData.append("brand", newProduct.brand);
    formData.append("category", newProduct.category);
    formData.append("inventory_left", newProduct.inventory_left);
    formData.append("owner", vendorId);
    formData.append("image", newProduct.image);
    try {
      const response = await axios.post(
        "http://localhost:8000/product/create",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setFullProductList([...fullProductList, response.data.product]);
      setFilteredProducts([...fullProductList, response.data.product]);
      setShowAddProductModal(false);
      setNewProduct({
        name: "",
        price: "",
        description: "",
        brand: "",
        category: "",
        inventory_left: "",
        image: null,
      });
    } catch (err) {
      console.error("Error adding product:", err);
      alert("Failed to add product. Please try again.");
    }
  };

  const handleAddProductChange = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditProduct = (product) => {
    setEditedProduct({ ...product, newImage: null });
    setShowEditProductModal(true);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditImageChange = (e) => {
    setEditedProduct((prev) => ({ ...prev, newImage: e.target.files[0] }));
  };

  const handleRemoveImage = () => {
    setEditedProduct((prev) => ({ ...prev, image: "", newImage: null }));
  };

  const handleSaveEdit = async () => {
    try {
      const formData = new FormData();
      formData.append("name", editedProduct.name);
      formData.append("price", editedProduct.price);
      formData.append("description", editedProduct.description);
      formData.append("brand", editedProduct.brand);
      formData.append("category", editedProduct.category);
      formData.append("inventory_left", editedProduct.inventory_left);

      if (editedProduct.newImage) {
        formData.append("newImage", editedProduct.newImage);
      }

      if (!editedProduct.image && !editedProduct.newImage) {
        formData.append("removeImage", "true");
      }

      const response = await axios.put(
        `http://localhost:8000/product/updateProduct/${editedProduct._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Product updated successfully");

      const updatedProducts = fullProductList.map((product) =>
        product._id === editedProduct._id
          ? response.data.product
          : product
      );
      setFullProductList(updatedProducts);
      setFilteredProducts(updatedProducts);
      setShowEditProductModal(false);
    } catch (err) {
      console.error("Error updating product:", err);
      alert("Failed to update product. Please try again.");
    }
  };

  const handleInventoryInputChange = (productId, value) => {
    const numericValue = value ? Number(value) : "";
    if (!isNaN(numericValue) && numericValue >= 0) {
      setInventoryChange((prev) => ({
        ...prev,
        [productId]: numericValue,
      }));
    } else {
      setInventoryChange((prev) => ({
        ...prev,
        [productId]: "",
      }));
    }
  };

  const handleInventoryChange = async (productId, changeType) => {
    try {
      const amount = inventoryChange[productId]
        ? Number(inventoryChange[productId])
        : 1;
      const endpoint =
        changeType === "increase"
          ? `http://localhost:8000/product/increaseInventory/${productId}`
          : `http://localhost:8000/product/decreaseInventory/${productId}`;

      const response = await axios.post(endpoint, { amount });
      const updatedProduct = response.data.product;

      const updatedProducts = fullProductList.map((product) =>
        product._id === productId ? updatedProduct : product
      );
      setFullProductList(updatedProducts);
      setFilteredProducts(updatedProducts);
    } catch (err) {
      console.error(`Error ${changeType} inventory:`, err);
      alert(`Failed to ${changeType} inventory. Please try again.`);
    }
  };

  useEffect(() => {
    if (category && categoryPriceRanges[category]) {
      setMinPrice(categoryPriceRanges[category].min);
      setMaxPrice(categoryPriceRanges[category].max);
    } else {
      setMinPrice('');
      setMaxPrice('');
    }
  }, [category]);

  const renderRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className="star">
        {index < Math.floor(rating) ? "★" : "☆"}
      </span>
    ));
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center">
      <h2>Welcome {firstName} {surname}</h2>
        <div>
          {/* Button to navigate to Vender Orders */}
          <button
            onClick={() => navigate('/venderorders')}
            className="btn btn-primary me-2"
          >
            My Orders
          </button>
          <button
            onClick={() => navigate('/venderanalytics')}
            className="btn btn-primary me-2"
          >
            Analytics
          </button>
          <button
            onClick={() => setShowAddProductModal(true)}
            className="btn btn-primary me-2"
          >
            Add Product
          </button>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="row my-3">
        <div className="col-md-3">
          <input
            type="text"
            placeholder="Search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="form-control mb-2"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Select Category</option>
          {electronicCategories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">Select Brand</option>
          {electronicBrands.map((br) => (
            <option key={br} value={br}>{br}</option>
          ))}
        </select>
        <div className="col-md-3">
          <div className="d-flex">
            <input
              type="number"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="form-control me-2"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="form-control"
            />
          </div>
        </div>
        <button className="search-icon-btn" onClick={applyFilters}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </div>

      <div className="d-flex justify-content-between my-2">
        <div>
          <button
            onClick={clearFilters}
            className="btn btn-outline-secondary me-2"
          >
            Clear Filters
          </button>
          <button
            onClick={() => setSortBy(sortBy === "price" ? "rating" : "price")}
            className="btn btn-outline-primary"
          >
            Sort by {sortBy === "price" ? "Rating" : "Price"}
          </button>
          {sortBy === "price" && (
            <button
              onClick={() =>
                setPriceSortOrder(priceSortOrder === "asc" ? "desc" : "asc")
              }
              className="btn btn-outline-primary ms-2"
            >
              Price: {priceSortOrder === "asc" ? "Low to High" : "High to Low"}
            </button>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div className="modal d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Product</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddProductModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form>
                  {["name", "price", "description", "inventory_left"].map((field) => (
                    <div className="mb-3" key={field}>
                      <label className="form-label" htmlFor={field}>
                        {field.charAt(0).toUpperCase() + field.slice(1)}
                      </label>
                      <input
                        type={field === "price" || field === "inventory_left" ? "number" : "text"}
                        className="form-control"
                        id={field}
                        name={field}
                        value={newProduct[field]}
                        onChange={handleAddProductChange}
                        required
                      />
                    </div>
                  ))}

                  {/* Category Dropdown */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="category">Category</label>
                    <select
                      className="form-control"
                      id="category"
                      name="category"
                      value={newProduct.category}
                      onChange={handleAddProductChange}
                      required
                    >
                      <option value="">Select Category</option>
                      {electronicCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Brand Dropdown */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="brand">Brand</label>
                    <select
                      className="form-control"
                      id="brand"
                      name="brand"
                      value={newProduct.brand}
                      onChange={handleAddProductChange}
                      required
                    >
                      <option value="">Select Brand</option>
                      {electronicBrands.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* File input for image */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="image">Product Image</label>
                    <input
                      type="file"
                      className="form-control"
                      id="image"
                      name="image"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                    />
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAddProductModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddProduct}>Add Product</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditProductModal && (
        <div className="modal d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Product</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditProductModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form>
                  {["name", "price", "description", "inventory_left"].map((field) => (
                    <div className="mb-3" key={field}>
                      <label className="form-label" htmlFor={field}>
                        {field.charAt(0).toUpperCase() + field.slice(1)}
                      </label>
                      <input
                        type={field === "price" || field === "inventory_left" ? "number" : "text"}
                        className="form-control"
                        id={field}
                        name={field}
                        value={editedProduct[field]}
                        onChange={handleEditInputChange}
                        required
                      />
                    </div>
                  ))}

                  {/* Category Dropdown */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="category">Category</label>
                    <select
                      className="form-control"
                      id="category"
                      name="category"
                      value={editedProduct.category}
                      onChange={handleEditInputChange}
                      required
                    >
                      <option value="">Select Category</option>
                      {electronicCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Brand Dropdown */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="brand">Brand</label>
                    <select
                      className="form-control"
                      id="brand"
                      name="brand"
                      value={editedProduct.brand}
                      onChange={handleEditInputChange}
                      required
                    >
                      <option value="">Select Brand</option>
                      {electronicBrands.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Display Current Image with Remove Option */}
                  {editedProduct.image && (
                    <div className="mb-3">
                      <label className="form-label">Current Image:</label>
                      <div>
                        <img
                          src={`http://localhost:8000/uploads/${editedProduct.image}`}
                          alt="Current Product"
                          style={{
                            height: "150px",
                            objectFit: "cover",
                            display: "block",
                            marginBottom: "10px",
                          }}
                        />
                        <button
                          className="btn btn-danger"
                          onClick={(e) => {
                            e.preventDefault();
                            setEditedProduct((prev) => ({ ...prev, image: null }));
                          }}
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Option to Upload a New Image */}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="newImage">Upload New Image</label>
                    <input
                      type="file"
                      className="form-control"
                      id="newImage"
                      name="newImage"
                      accept="image/*"
                      onChange={(e) =>
                        setEditedProduct((prev) => ({ ...prev, newImage: e.target.files[0] }))
                      }
                    />
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowEditProductModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSaveEdit}>Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Listing */}
      {error && <p className="text-danger">{error}</p>}

      <div className="row">
        {filteredProducts.map((product) => (
          <div className="col-md-4 mb-4" key={product._id}>
            {/* Display alert if inventory is less than 10 */}
            {product.inventory_left <= 10 && (
              <div className="alert alert-warning mb-0" role="alert">
                Inventory is low! Only {product.inventory_left} items left.
              </div>
            )}
            <div className="card h-100">
              <div
                className="card-body"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/venderproduct/${product._id}`)}
              >
                {/* Display the product image */}
                {product.image && (
                  <img
                    src={`http://localhost:8000/uploads/${product.image}`} // URL to access the uploaded image
                    className="card-img-top"
                    alt={product.name}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                )}

                <h5 className="card-title">{product.name}</h5>
                <p className="card-text">
                  <strong>Category:</strong> {product.category}
                </p>
                <p className="card-text">
                  <strong>Brand:</strong> {product.brand}
                </p>
                <p className="card-text">
                  <strong>Price:</strong> Rs.{product.price}
                </p>
                <p className="card-text">
                  <strong>Rating:</strong> {renderRatingStars(product.rating)} (
                  {product.rating})
                </p>
                <p className="card-text">
                  <strong>Inventory Left:</strong> {product.inventory_left}
                </p>
              </div>

              <div className="d-flex justify-content-between mt-2 px-3">
                {/* Inventory adjustment */}
                <div className="d-flex justify-content-between mt-2 px-3">
                <input
                    type="number"
                    value={inventoryChange[product._id] || ""}
                    onChange={(e) => {
                      const value = Math.max(0, parseInt(e.target.value) || 0);
                      handleInventoryInputChange(product._id, value);
                    }}
                    className="form-control"
                    min="1"
                    placeholder="Enter amount"
                  />
                  <button
                    className="btn btn-success"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleInventoryChange(product._id, "increase");
                    }}
                  >
                    Increase Inventory
                  </button>
                  <button
                    className="btn btn-warning"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleInventoryChange(product._id, "decrease");
                    }}
                  >
                    Decrease Inventory
                  </button>
                </div>
              </div>
              <button
                className="btn btn-primary mt-2"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent navigation
                  handleEditProduct(product);
                }}
              >
                Edit Product
              </button>
              <button
                className="btn btn-danger mt-2"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent navigation
                  handleDeleteProduct(product._id);
                }}
              >
                Delete Product
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default VendorDashboard;
