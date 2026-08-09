// ==========================================
// TOKEN & USER RETRIEVAL
// ==========================================

export const getAccessToken = () => {
  return localStorage.getItem("accessToken") || localStorage.getItem("access_token");
};

export const getRefreshToken = () => {
  return localStorage.getItem("refreshToken") || localStorage.getItem("refresh_token");
};

export const getUser = () => {
  const user = localStorage.getItem("user");
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    console.error("Failed to parse user from localStorage:", e);
    return null;
  }
};

export const getRole = () => {
  return localStorage.getItem("role") || "public";
};

// ==========================================
// HELPER ALIASES FOR APP.JSX & PROTECTED ROUTES
// ==========================================

// Fixes: "does not provide an export named 'getUserRole'"
export const getUserRole = () => {
  const role = getRole();
  return role !== "public" ? role : null;
};

// Fixes: "does not provide an export named 'isAuthenticated'"
export const isAuthenticated = () => {
  return !!getAccessToken();
};

// ==========================================
// LOGIN & LOGOUT HELPERS
// ==========================================

export const setAuthData = ({ accessToken, refreshToken, user, role }) => {
  if (accessToken) {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("access_token", accessToken);
  }
  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("refresh_token", refreshToken);
  }
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  }
  if (role) {
    localStorage.setItem("role", role);
  }
  localStorage.setItem("isUserLoggedIn", "true");

  window.dispatchEvent(new Event("local-auth-change"));
};

export const getAuthConfig = () => {
  const token = getAccessToken();
  if (!token) {
    console.error("No access token found");
    return {
      headers: {},
    };
  }
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const logoutUser = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("access_token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  localStorage.removeItem("isUserLoggedIn");

  window.dispatchEvent(new Event("local-auth-change"));
  window.location.href = "/login";
};

// Alias export for logout
export const logout = logoutUser;