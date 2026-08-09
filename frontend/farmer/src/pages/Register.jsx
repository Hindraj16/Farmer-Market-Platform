import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, Phone, UserCircle, Briefcase, Leaf, ShieldCheck, ArrowRight } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    role: "user", // Default set to 'user'
  });

  const [message, setMessage] = useState({ text: "", isError: false });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", isError: false });
    setIsLoading(true);

    try {
      const payload = {
        full_name: formData.full_name,
        username: formData.username, 
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
      };

      console.log("REGISTER DATA SENT:", payload);

      const res = await fetch("http://127.0.0.1:8000/api/v1/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("REGISTER RESPONSE:", data);

      if (res.ok) {
        setMessage({
          text: "Registration successful!",
          isError: false,
        });
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        let errorMessage = "Registration failed";
        if (data && typeof data === "object") {
          errorMessage = Object.entries(data)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`)
            .join(" | ");
        }
        setMessage({
          text: errorMessage,
          isError: true,
        });
      }
    } catch (err) {
      setMessage({
        text: "Cannot connect to server",
        isError: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f8fafc] py-12 px-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-[30%] h-[30%] bg-green-100 rounded-full blur-[100px] opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-[30%] h-[30%] bg-blue-100 rounded-full blur-[100px] opacity-50"></div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-green-600 rounded-2xl shadow-lg shadow-green-200 mb-4 transform hover:scale-110 transition-transform">
            <Leaf className="text-white" size={28} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Create Account</h1>
          <p className="text-slate-500 mt-2 font-medium">Join our community of fresh food enthusiasts</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl shadow-slate-200/50 rounded-[2.5rem] p-8 md:p-12">
          {message.text && (
            <div className={`mb-8 p-4 rounded-2xl text-sm font-bold text-center animate-in fade-in slide-in-from-top-2 ${
              message.isError ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection Tabs */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">I want to join as a:</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'user', label: 'User', icon: UserCircle, disabled: false },
                  { id: 'seller', label: 'Seller (Farmer)', icon: Briefcase, disabled: false },
                  // Added `disabled: true` flag here to lock Admin selection
                  { id: 'admin', label: 'Admin', icon: ShieldCheck, disabled: true }
                ].map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    disabled={role.disabled}
                    onClick={() => !role.disabled && setFormData({ ...formData, role: role.id })}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                      role.disabled
                        ? "opacity-40 cursor-not-allowed border-slate-100 bg-slate-100"
                        : formData.role === role.id 
                          ? "border-green-600 bg-green-50/50 shadow-md shadow-green-50 animate-pulse-subtle" 
                          : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    }`}
                  >
                    <role.icon size={24} className={role.disabled ? "text-slate-300" : formData.role === role.id ? "text-green-600" : "text-slate-400"} />
                    <span className={`font-bold mt-1 text-xs ${role.disabled ? "text-slate-400 line-through" : formData.role === role.id ? "text-green-800" : "text-slate-600"}`}>
                      {role.label}
                    </span>
                    {role.disabled && (
                      <span className="text-[9px] text-rose-500 font-bold mt-0.5 tracking-tight uppercase">Locked</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { name: "full_name", placeholder: "Full Name", icon: User, type: "text" },
                { name: "username", placeholder: "Username", icon: ShieldCheck, type: "text" },
                { name: "email", placeholder: "Email", icon: Mail, type: "email" },
                { name: "phone", placeholder: "Phone Number", icon: Phone, type: "text" },
              ].map((input) => (
                <div key={input.name} className="relative group">
                  <input.icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-green-600 transition-colors" size={18} />
                  <input
                    type={input.type}
                    name={input.name}
                    value={formData[input.name]}
                    placeholder={input.placeholder}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all font-medium"
                    required
                  />
                </div>
              ))}
              <div className="relative group md:col-span-2">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-green-600 transition-colors" size={18} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  placeholder="Create Password"
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all font-medium"
                  required
                />
              </div>
            </div>

            <button
              disabled={isLoading}
              className="w-full py-4 bg-slate-900 hover:bg-green-600 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all active:scale-95 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Register Now <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 font-medium">
              Joined us before?{" "}
              <Link to="/login" className="text-green-600 font-bold hover:underline">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}