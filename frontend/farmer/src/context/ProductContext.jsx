import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";

const ProductContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Use standard unauthenticated axios call for public marketplace view
      const response = await axios.get(`${API_BASE_URL}/products/`);
      
      // Handle both Django REST Framework paginated data ({ results: [...] }) and simple arrays ([...])
      const data = response.data;
      const productList = Array.isArray(data) ? data : data.results || [];

      setProducts(productList);
    } catch (err) {
      console.error("Failed to load marketplace products:", err);
      setError("Failed to fetch current marketplace catalogs. Please check server connections.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <ProductContext.Provider value={{ products, loading, error, refreshProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductProvider");
  }
  return context;
};