import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  User, 
  Mail, 
  Phone, 
  ShoppingBag, 
  Sprout, 
  ShieldCheck, 
  Camera, 
  LogOut,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Trash2
} from "lucide-react";

function UserDashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem("user"));

  const [user, setUser] = useState(storedUser || null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  
  // --- NEW STATES FOR ADDED FEATURES ---
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  
  // Password Change Feature States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPass, setShowPass] = useState({ current: false, new: false });
  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "" });

  // Mock Active Sub-System State (Simulating Live Cart or Farm items counts)
  const [subSystemItems, setSubSystemItems] = useState([
    { id: 1, name: "Organic Tomatoes", qty: 2, price: 40 },
    { id: 2, name: "Fresh Spinach", qty: 1, price: 25 }
  ]);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Feature 1: Handle Native Base64 Image Upload & Storage
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Image size must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setProfileImage(base64String);
        
        // Update LocalStorage user profile object
        const updatedUser = { ...user, profileImage: base64String };
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setMessage("Profile picture updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  // Save profile updates
  const handleSave = () => {
    if (!formData.fullName.trim() || !formData.email.trim()) {
      setError("Name and Email fields are required.");
      return;
    }
    setError("");
    const updatedUser = { ...user, ...formData, profileImage };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setMessage("Changes saved successfully!");
    setEditMode(false);
    setTimeout(() => setMessage(""), 3000);
  };

  // Feature 2: Secure Password Mutation Mock Handler
  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      setError("Please fill out all password fields.");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    
    // Simulate API storage updates
    setMessage("Password updated securely!");
    setPasswordData({ currentPassword: "", newPassword: "" });
    setShowPasswordModal(false);
    setError("");
    setTimeout(() => setMessage(""), 3000);
  };

  // Feature 3: Live Quick Counter Adjustments for Cart/Items inside the dashboard panel
  const updateQty = (id, delta) => {
    setSubSystemItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }).filter(item => item.qty > 0));
  };

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] text-slate-800 font-sans pb-12">
      {/* Top Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <span className="text-xl font-black text-green-600 tracking-tighter uppercase flex items-center gap-1">
            <Sprout className="text-green-500" size={22} /> AgriHub
          </span>
          <button onClick={logout} className="flex items-center text-slate-500 hover:text-red-500 transition-colors font-medium text-sm gap-2">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        {/* Global Notifications Panel */}
        {message && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-2xl text-sm font-semibold shadow-sm transition-all animate-fade-in">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm font-semibold shadow-sm transition-all">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Profile Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-green-400 to-blue-500"></div>
              <div className="px-6 pb-6">
                <div className="relative -mt-12 mb-4">
                  <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
                    <div className="w-full h-full rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-50 relative group overflow-hidden">
                      {profileImage ? (
                        <img src={profileImage} alt="Avatar" className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <User size={40} />
                      )}
                      <button 
                        onClick={() => fileInputRef.current.click()}
                        className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-200"
                      >
                        <Camera size={20} />
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageUpload} 
                        accept="image/*" 
                        className="hidden" 
                      />
                    </div>
                  </div>
                </div>
                
                <h1 className="text-2xl font-bold truncate">{user.fullName}</h1>
                <div className="mt-1">
                  <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-md text-xs font-black uppercase tracking-wider">{user.role}</span>
                </div>

                <hr className="my-6 border-slate-100" />

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Mail size={18} className="text-slate-400" />
                    <span className="text-sm truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Phone size={18} className="text-slate-400" />
                    <span className="text-sm">{user.phone || "No phone added"}</span>
                  </div>
                </div>

                {/* Feature 2 Extension Button: Change Password Trigger */}
                <button 
                  onClick={() => { setError(""); setShowPasswordModal(true); }}
                  className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  <Lock size={14} /> Change Security Password
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Settings and Roles */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Dynamic Role Actions Navigation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.role === "consumer" && (
                <Link to="/cart" className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <ShoppingBag size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold">My Cart</h3>
                      <p className="text-xs text-slate-500">Check saved items</p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                </Link>
              )}

              {user.role === "farmer" && (
                <Link to="/farmer/products" className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-green-300 transition-all flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-50 text-green-600 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-colors">
                      <Sprout size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold">My Farm</h3>
                      <p className="text-xs text-slate-500">Manage your produce</p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-green-500 transition-colors" />
                </Link>
              )}

              {user.role === "admin" && (
                <Link to="/admin" className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-red-300 transition-all flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-50 text-red-600 rounded-2xl group-hover:bg-red-600 group-hover:text-white transition-colors">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold">Control Panel</h3>
                      <p className="text-xs text-slate-500">System management</p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-red-500 transition-colors" />
                </Link>
              )}
            </div>

            {/* Feature 3: Active Inline Item Status List Widget */}
            {subSystemItems.length > 0 && (user.role === "consumer" || user.role === "farmer") && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-4">
                  {user.role === "consumer" ? "Active Shopping Cart Summary" : "Your Active Marketplace Items"}
                </h3>
                <div className="divide-y divide-slate-100">
                  {subSystemItems.map(item => (
                    <div key={item.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                      <div>
                        <p className="font-semibold text-sm text-slate-800">{item.name}</p>
                        <p className="text-xs text-slate-400">${item.price} / unit</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQty(item.id, -1)} className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Profile Edit Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold">Account Settings</h2>
                {!editMode && (
                  <button onClick={() => setEditMode(true)} className="text-blue-600 font-semibold text-sm hover:underline">
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    disabled={!editMode}
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-2xl transition-all ${editMode ? 'bg-white border-2 border-blue-500 ring-4 ring-blue-50' : 'bg-slate-50 border-transparent cursor-not-allowed text-slate-500'}`}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input
                    disabled={!editMode}
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-2xl transition-all ${editMode ? 'bg-white border-2 border-blue-500 ring-4 ring-blue-50' : 'bg-slate-50 border-transparent cursor-not-allowed text-slate-500'}`}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <input
                    disabled={!editMode}
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-2xl transition-all ${editMode ? 'bg-white border-2 border-blue-500 ring-4 ring-blue-50' : 'bg-slate-50 border-transparent cursor-not-allowed text-slate-500'}`}
                  />
                </div>
              </div>

              {editMode && (
                <div className="flex gap-3 mt-8">
                  <button onClick={handleSave} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all">
                    Save Changes
                  </button>
                  <button 
                    onClick={() => {
                      setFormData({ fullName: user.fullName, email: user.email, phone: user.phone });
                      setEditMode(false);
                      setError("");
                    }} 
                    className="px-8 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Feature 2 Modal Layer: Security Password Change Overlay */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-scale-up">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Update Security Password</h3>
            <p className="text-xs text-slate-400 mb-4">Ensure your credentials stay isolated and secure.</p>
            
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-1 relative">
                <label className="text-[11px] font-bold text-slate-400 uppercase">Current Password</label>
                <input 
                  type={showPass.current ? "text" : "password"} 
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData(prev => ({...prev, currentPassword: e.target.value}))}
                  className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition-all"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass(p => ({...p, current: !p.current}))}
                  className="absolute right-3 top-7 text-slate-400 hover:text-slate-600"
                >
                  {showPass.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="space-y-1 relative">
                <label className="text-[11px] font-bold text-slate-400 uppercase">New Security Password</label>
                <input 
                  type={showPass.new ? "text" : "password"} 
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData(prev => ({...prev, newPassword: e.target.value}))}
                  className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition-all"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass(p => ({...p, new: !p.new}))}
                  className="absolute right-3 top-7 text-slate-400 hover:text-slate-600"
                >
                  {showPass.new ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors">
                  Update
                </button>
                <button 
                  type="button" 
                  onClick={() => { setShowPasswordModal(false); setError(""); }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;