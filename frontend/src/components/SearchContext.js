import { createContext } from "react";
import { useState, useEffect } from "react";
import axios from "axios";

export const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [keyword, setKeyword] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [fullProductList, setFullProductList] = useState([]);
  const [error, setError] = useState("");

  // Fetch all products when the provider mounts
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

    fetchProducts();
  }, []); // Runs only once when the component mounts

  return (
    <SearchContext.Provider
      value={{
        keyword,
        setKeyword,
        filteredProducts,
        setFilteredProducts,
        fullProductList,
        setFullProductList,
        error,
        setError,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
