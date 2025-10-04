import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [loginRequest, setLoginRequest] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  // handle input change
  const inputehandle = (e) => {
    const { name, value } = e.target;
    setLoginRequest((prev) => ({ ...prev, [name]: value}));
  };
  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginRequest),
      });

      const data = await response.json(); // only read once

      if (!response.ok) {
        setError(data.detail || "Invalid email or password");
        return;
      }

      // Store tokens (demo: localStorage, prod: HttpOnly cookie)
      if (data.access) localStorage.setItem("access", data.access);
      if (data.refresh) localStorage.setItem("refresh", data.refresh);

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("role", data.user.role);

        console.log("Logged in user:", data.user);
        console.log("User role:", data.user.role);

        // Redirect based on role
        if (data.user.role === "farmer") {
          navigate("/farmer-dashboard");
        } else if (data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/home");
        }

        // Reset form
        setLoginRequest({ email: "", password: "" });
      } else {
        setError("Invalid email or password");
      }
    } catch (error) {
      setError("❌ Login failed. Please try again. " + (error.message || ""));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

        {error && (
          <div className="mb-4 text-center text-sm text-red-500">{error}</div>
        )}

        <form 
          onSubmit={submitHandler} 
          className="space-y-4"
        >
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={loginRequest.email}
            onChange={inputehandle}
            className="w-full px-3 py-2 border rounded-lg"
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={loginRequest.password}
            onChange={inputehandle}
            className="w-full px-3 py-2 border rounded-lg"
            required
          />

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold"
          >
            Login
          </button>
          <div className="mt-4 text-center">
            <a href="/register" className="text-blue-600 hover:underline">
              Don't have an account? Register
            </a>
        </div>
        </form>
      </div>
    </div>
  );
}
