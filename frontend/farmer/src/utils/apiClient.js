import axios from "axios";

// Standardize base URL with a trailing slash to prevent URL concatenation issues
const rawBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";
export const API_BASE_URL = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;
export const API_BASE = API_BASE_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// ===============================
// 🔑 JWT TOKEN AUTO ATTACH INTERCEPTOR
// ===============================
apiClient.interceptors.request.use(
  (config) => {
    // Extensive fallback search across common localStorage key names
    let token = 
      localStorage.getItem("accessToken") || 
      localStorage.getItem("access") || 
      localStorage.getItem("token") ||
      localStorage.getItem("jwt");
    
    if (!token) {
      const sessionUserStr = localStorage.getItem("user");
      if (sessionUserStr) {
        try {
          const sessionUser = JSON.parse(sessionUserStr);
          token = sessionUser?.access || sessionUser?.token || sessionUser?.accessToken;
        } catch {
          // Silent JSON parse fallback
        }
      }
    }

    // Attach Bearer token if located
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn(`[Axios Interceptor] Warning: Sending request to '${config.url}' without JWT Authorization header.`);
    }

    // Preserve browser boundaries for multipart/form-data uploads
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch 401s for token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error("[Axios Interceptor] 401 Unauthorized detected. Token may be expired or invalid.");
      // Optional: Clear token or redirect to login page if token expires
    }
    return Promise.reject(error);
  }
);

// ===============================
// 👤 PROFILE SERVICES
// ===============================
export const fetchProfile = async () => {
  try {
    const response = await apiClient.get("profiles/");
    return response.data;
  } catch (error) {
    console.error("Error fetching profile:", error);
    throw error;
  }
};

export const updateProfile = async (profileData) => {
  try {
    const response = await apiClient.patch("profiles/", profileData);
    return response.data;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
};

// ===============================
// 📦 PRODUCTS CRUD
// ===============================
export const fetchProducts = async (params = {}) => {
  try {
    const response = await apiClient.get("products/", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};

export const createProduct = async (productData) => {
  try {
    const response = await apiClient.post("products/", productData);
    return response.data;
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const response = await apiClient.patch(`products/${id}/`, productData);
    return response.data;
  } catch (error) {
    console.error(`Error updating product ID ${id}:`, error);
    throw error;
  }
};

export const deleteProduct = async (id) => {
  try {
    const response = await apiClient.delete(`products/${id}/`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting product ID ${id}:`, error);
    throw error;
  }
};

// ===============================
// 🛒 CART MANAGEMENT
// ===============================
export const fetchCart = async () => {
  try {
    const response = await apiClient.get("cart/");
    return response.data;
  } catch (error) {
    console.error("Error fetching cart items:", error);
    throw error;
  }
};

export const addToCart = async (productId, quantity = 1) => {
  try {
    const response = await apiClient.post("cart/", { product_id: productId, quantity });
    return response.data;
  } catch (error) {
    console.error("Error adding item to cart:", error);
    throw error;
  }
};

export const updateCartItem = async (itemId, quantity) => {
  try {
    const response = await apiClient.patch(`cart/${itemId}/`, { quantity });
    return response.data;
  } catch (error) {
    console.error(`Error updating cart item ID ${itemId}:`, error);
    throw error;
  }
};

export const removeFromCart = async (itemId) => {
  try {
    const response = await apiClient.delete(`cart/${itemId}/`);
    return response.data;
  } catch (error) {
    console.error(`Error removing item from cart ID ${itemId}:`, error);
    throw error;
  }
};

// ===============================
// 📋 ORDERS MANAGEMENT
// ===============================
export const fetchOrders = async () => {
  try {
    const response = await apiClient.get("orders/");
    return response.data;
  } catch (error) {
    console.error("Error fetching orders:", error);
    throw error;
  }
};

export const createOrder = async (orderPayload) => {
  try {
    const response = await apiClient.post("orders/", orderPayload);
    return response.data;
  } catch (error) {
    console.error("Error processing transaction order structure:", error);
    throw error;
  }
};

export const updateOrderStatus = async (orderId, status) => {
  try {
    const response = await apiClient.patch(`orders/${orderId}/`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error updating order status for ID ${orderId}:`, error);
    throw error;
  }
};

// ===============================
// 👥 ADMINISTRATIVE USERS ACCESS
// ===============================
export const fetchUsersList = async () => {
  try {
    const response = await apiClient.get("users/");
    return response.data;
  } catch (error) {
    console.error("Error fetching database users list:", error);
    throw error;
  }
};

export const updateUserMeta = async (userId, dataPayload) => {
  try {
    const response = await apiClient.patch(`users/${userId}/`, dataPayload);
    return response.data;
  } catch (error) {
    console.error(`Error updating core matrix for user ${userId}:`, error);
    throw error;
  }
};

export const deleteUserMeta = async (userId) => {
  try {
    const response = await apiClient.delete(`users/${userId}/`);
    return response.data;
  } catch (error) {
    console.error(`Failed to terminate profile context record for user ID ${userId}:`, error);
    throw error;
  }
};

export default apiClient;