import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // ---------------- INPUT ----------------
  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ---------------- LOGIN ----------------
  const submitHandler = async (e) => {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/v1/login/",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email: form.email,
            password: form.password,
          }),
        }
      );

      const data =
        await response.json();

      console.log("LOGIN RESPONSE:",data);

      // LOGIN FAILED
      if (!response.ok) {setError(data.detail ||data.message || "Invalid email or password");
        return;
      }

      // Remove only auth-related keys
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      localStorage.removeItem("role");
      localStorage.removeItem("isUserLoggedIn");

      // SAVE TOKENS
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);

      const role = data?.user?.role?.toLowerCase() || "consumer";

      localStorage.setItem("role", role);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      localStorage.setItem("isUserLoggedIn", "true");

      // Debug
      console.log("===== LOGIN STORAGE =====");
      console.log("accessToken:", localStorage.getItem("accessToken"));
      console.log("refreshToken:", localStorage.getItem("refreshToken"));
      console.log("role:", localStorage.getItem("role"));
      console.log("user:", localStorage.getItem("user"));
      console.log("All Keys:", Object.keys(localStorage));

      // USER OBJECT
      localStorage.setItem("user",JSON.stringify(data.user || {}));
      localStorage.setItem("isUserLoggedIn", "true");
      console.log("TOKEN SAVED:", localStorage.getItem( "accessToken" ));

      // UPDATE HEADER
      window.dispatchEvent(
        new Event("local-auth-change")
      );

      // REDIRECT
      if (role === "admin") {
        navigate("/admin-dashboard");
      } else if (
        role === "farmer"
      ) {
        navigate("/farmer-dashboard");
      } else if (
        role === "delivery"
      ) {
        navigate("/delivery-dashboard");
      } else {
        navigate("/");
      }

    } catch (err) {
      console.log(err);

      setError("Server connection failed");

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-2xl mx-auto flex items-center justify-center">
            <Leaf size={30} className="text-white"/>
          </div>
          <h1 className="text-3xl font-black mt-4">Welcome Back</h1>
          <p className="text-slate-500"> Login to continue </p>
        </div>

        {/* Card */}
        <div className="bg-white p-8 rounded-3xl shadow-lg">
          <form onSubmit={submitHandler} className="space-y-5">
            {error && (
              <div className="bg-red-100 text-red-600 p-3 rounded-xl">
                {error}
              </div>
            )}

            {/* EMAIL */}
            <div>
              <label className="text-xs font-bold">
                EMAIL
              </label>
              <div className="relative mt-2">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                />
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={
                    handleChange
                  }
                  placeholder="abc@gmail.com"
                  className="w-full border rounded-xl py-4 pl-12"
                />
              </div>
            </div>
            {/* PASSWORD */}
            <div>
              <label className="text-xs font-bold">
                PASSWORD
              </label>
              <div className="relative mt-2">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                />
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  required
                  value={
                    form.password
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="******"
                  className="w-full border rounded-xl py-4 pl-12 pr-12"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff />
                  ) : (
                    <Eye />
                  )}
                </button>
              </div>
            </div>

            {/* BUTTON */}
            <button disabled={isLoading} className="w-full bg-green-600 text-white py-4 rounded-xl font-bold flex justify-center gap-2">
              {isLoading? "Loading..." : (
                  <>
                    Sign In
                    <ArrowRight />
                  </>
                )}
            </button>
          </form>
          <div className="text-center mt-6">
            <Link
              to="/register"
              className="text-green-600 font-bold"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}