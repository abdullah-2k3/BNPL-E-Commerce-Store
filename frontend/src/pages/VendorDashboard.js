import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/ProductSearch.css";
import "../styles/VendorDashboard.css";
import "../styles/Navbar.css";
import { FiLogOut, FiMenu, FiSearch } from "react-icons/fi";

import {
  electronicCategories,
  categoryPriceRanges,
  electronicBrands,
} from "../components/vendorData";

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

  const [menuOpen, setMenuOpen] = useState(false);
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
        product._id === editedProduct._id ? response.data.product : product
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

  const handleInventoryChange = async (productId) => {
    try {
      const amount = inventoryChange[productId]?.value
        ? Number(inventoryChange[productId].value)
        : 0; // Get the value, default to 0

      if (amount < 0) {
        alert("Inventory amount cannot be negative.");
        return;
      }

      const endpoint = `http://localhost:8000/product/setInventory/${productId}`;

      const response = await axios.post(endpoint, { amount });
      const updatedProduct = response.data.product;

      const updatedProducts = fullProductList.map((product) =>
        product._id === productId ? updatedProduct : product
      );

      setFullProductList(updatedProducts);
      setFilteredProducts(updatedProducts);

      // Clear the input after applying changes
      setInventoryChange((prev) => ({
        ...prev,
        [productId]: { value: "", changeType: null },
      }));
    } catch (err) {
      console.error("Error setting inventory:", err);
      alert("Failed to update inventory. Please try again.");
    }
  };

  // useEffect(() => {
  //   if (category && categoryPriceRanges[category]) {
  //     setMinPrice(categoryPriceRanges[category].min);
  //     setMaxPrice(categoryPriceRanges[category].max);
  //   } else {
  //     setMinPrice("");
  //     setMaxPrice("");
  //   }
  // }, [category]);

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
    <>
      <nav className="navbar">
        {/* Mobile Navbar */}
        <div className="mobile-nav">
          <div className="mobile-header">
            <button
              className="navbar-toggler"
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <FiMenu className="text-white" size={25} />
            </button>
            <div>
              <div>
                {/* Button to navigate to Vender Orders */}
                <button
                  onClick={() => navigate("/venderorders")}
                  className="btn btn-primary me-2"
                >
                  My Orders
                </button>
                <button
                  onClick={() => navigate("/venderanalytics")}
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
            <div className="mobile-search">
              <input
                type="text"
                placeholder="Search..."
                className="search-bar"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
              {/* <button className="search-btn" onClick={handleSearch}>
                    <FiSearch size={20} />
                  </button> */}
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
            <ul>
              <li>
                <button onClick={handleLogout} className="logout-icon">
                  <FiLogOut size={20} />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Desktop Navbar */}
        <div className="desktop-nav">
          <div className="vender-buttons">
            {/* Button to navigate to Vender Orders */}
            <button
              onClick={() => navigate("/venderorders")}
              className="btn btn-primary me-2 vendor-btn"
            >
              My Orders
            </button>
            <button
              onClick={() => navigate("/venderanalytics")}
              className="btn btn-primary me-2 vendor-btn"
            >
              Analytics
            </button>
            <button
              onClick={() => setShowAddProductModal(true)}
              className="btn btn-primary me-2 vendor-btn"
            >
              Add Product
            </button>
          </div>
          <div className="center-section">
            <input
              type="text"
              placeholder="Search..."
              className="search-bar"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button className="search-btn" onClick={applyFilters}>
              <FiSearch size={20} />
            </button>
          </div>
          <div className="right-section">
            <span className="welcome-text">
              {firstName} {surname}
            </span>
            <button onClick={handleLogout} className="logout-icon">
              <FiLogOut size={20} />
            </button>
          </div>
        </div>
      </nav>
      <div className="container my-4">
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
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="price-fillter"
            />
            <span className="price-separator">—</span>
            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="price-fillter"
            />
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
                    setPriceSortOrder(priceSortOrder === "asc" ? "desc" : "asc")
                  }
                  className="btn btn-outline-primary ms-2 sort-price"
                >
                  Price:{" "}
                  {priceSortOrder === "asc" ? "Low to High" : "High to Low"}
                </button>
              )}
            </div>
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
                    {["name", "price", "description", "inventory_left"].map(
                      (field) => (
                        <div className="mb-3" key={field}>
                          <label className="form-label" htmlFor={field}>
                            {field.charAt(0).toUpperCase() + field.slice(1)}
                          </label>
                          <input
                            type={
                              field === "price" || field === "inventory_left"
                                ? "number"
                                : "text"
                            }
                            className="form-control"
                            id={field}
                            name={field}
                            value={newProduct[field]}
                            onChange={handleAddProductChange}
                            required
                          />
                        </div>
                      )
                    )}

                    {/* Category Dropdown */}
                    <div className="mb-3">
                      <label className="form-label" htmlFor="category">
                        Category
                      </label>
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
                      <label className="form-label" htmlFor="brand">
                        Brand
                      </label>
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
                      <label className="form-label" htmlFor="image">
                        Product Image
                      </label>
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
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowAddProductModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleAddProduct}
                  >
                    Add Product
                  </button>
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
                    {["name", "price", "description", "inventory_left"].map(
                      (field) => (
                        <div className="mb-3" key={field}>
                          <label className="form-label" htmlFor={field}>
                            {field.charAt(0).toUpperCase() + field.slice(1)}
                          </label>
                          <input
                            type={
                              field === "price" || field === "inventory_left"
                                ? "number"
                                : "text"
                            }
                            className="form-control"
                            id={field}
                            name={field}
                            value={editedProduct[field]}
                            onChange={handleEditInputChange}
                            required
                          />
                        </div>
                      )
                    )}

                    {/* Category Dropdown */}
                    <div className="mb-3">
                      <label className="form-label" htmlFor="category">
                        Category
                      </label>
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
                      <label className="form-label" htmlFor="brand">
                        Brand
                      </label>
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
                              setEditedProduct((prev) => ({
                                ...prev,
                                image: null,
                              }));
                            }}
                          >
                            Remove Image
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Option to Upload a New Image */}
                    <div className="mb-3">
                      <label className="form-label" htmlFor="newImage">
                        Upload New Image
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="newImage"
                        name="newImage"
                        accept="image/*"
                        onChange={(e) =>
                          setEditedProduct((prev) => ({
                            ...prev,
                            newImage: e.target.files[0],
                          }))
                        }
                      />
                    </div>
                  </form>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowEditProductModal(false)}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={handleSaveEdit}>
                    Save Changes
                  </button>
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
                <div className="alert alert-warning mb-0 " role="alert">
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
                      src={`http://localhost:8000/uploads/${product.image}`}
                      className="card-img-top"
                      alt={product.name}
                      style={{
                        width: "100%",
                        height: "auto",
                        objectFit: "contain",
                        marginBottom: "20px",
                      }}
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
                    <strong>Rating:</strong> {renderRatingStars(product.rating)}{" "}
                    ({product.rating})
                  </p>
                  <p className="card-text">
                    <strong>Inventory Left:</strong> {product.inventory_left}
                  </p>
                </div>

                {/* Inventory adjustment section */}
                <div className="inventory-wrapper p-3">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn border px-3"
                      onClick={(e) => {
                        e.preventDefault();
                        setInventoryChange((prev) => ({
                          ...prev,
                          [product._id]: {
                            value: Math.max(
                              0,
                              (prev[product._id]?.value || 0) - 1
                            ),
                          },
                        }));
                      }}
                    >
                      −
                    </button>

                    {/* Input Field */}
                    <input
                      type="number"
                      value={inventoryChange[product._id]?.value || ""}
                      onChange={(e) => {
                        const newValue =
                          e.target.value === ""
                            ? ""
                            : Math.max(0, Number(e.target.value));
                        setInventoryChange((prev) => ({
                          ...prev,
                          [product._id]: { value: newValue },
                        }));
                      }}
                      className="form-control text-center"
                      min="0"
                      placeholder="Enter amount"
                    />

                    {/* Increase Button */}
                    <button
                      className="btn border px-3"
                      onClick={(e) => {
                        e.preventDefault();
                        setInventoryChange((prev) => ({
                          ...prev,
                          [product._id]: {
                            value: (prev[product._id]?.value || 0) + 1,
                          },
                        }));
                      }}
                    >
                      +
                    </button>
                  </div>

                  {/* Apply Button */}
                  <button
                    className="btn btn-secondary w-100 mt-2"
                    onClick={(e) => {
                      e.preventDefault();
                      handleInventoryChange(product._id);
                    }}
                  >
                    Apply
                  </button>
                </div>

                {/* Product action buttons */}
                <div className="product-btn-wrapper p-3 d-flex flex-column">
                  <button
                    className="btn btn-primary mb-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditProduct(product);
                    }}
                  >
                    Edit Product
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProduct(product._id);
                    }}
                  >
                    Delete Product
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default VendorDashboard;
