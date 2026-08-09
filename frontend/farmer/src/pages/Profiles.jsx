import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../utils/apiClient";
import { 
  ArrowLeft, Home, MapPin, ShoppingBag, Sprout, UserCheck, Edit2, 
  X, Settings, Calendar, User, Lock, Eye, EyeOff, Store, FileText, 
  CreditCard, AlertTriangle, Camera
} from "lucide-react";

const emptyFormData = {
  farm_name: "",
  farm_description: "",
  full_name: "",
  phone: "",
  addressLine: "",
  taluka: "",
  district: "",
  state: "",
  pincode: "",
  email: "",
  altPhone: "",
  dob: "",
  gender: "Male",
  language: "English"
};

const emptyAddressState = {
  full_name: "",
  phone: "",
  address_line: "",
  taluka: "",
  district: "",
  state: "",
  pincode: "",
};

function getProfileObject(data) {
  if (Array.isArray(data)) return data[0] || null;
  if (Array.isArray(data?.results)) return data.results[0] || null;
  return data || null;
}

export default function SystemUnifiedProfile() {
  const navigate = useNavigate();

  const [userRole] = useState(() => localStorage.getItem("role") || "consumer");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState(emptyFormData);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const lowerRole = userRole.toLowerCase();

  // Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Address Modal State
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(emptyAddressState);

  // Settings Modal State
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Fetch Data using apiClient
  const fetchProfileAndAddresses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [profileRes, addressRes] = await Promise.allSettled([
        apiClient.get("profiles/"),
        apiClient.get("address/")
      ]);

      if (profileRes.status === "fulfilled") {
        const profileObj = getProfileObject(profileRes.value.data);
        const allAddresses = addressRes.status === "fulfilled"
          ? (Array.isArray(addressRes.value.data) ? addressRes.value.data : addressRes.value.data?.results || [])
          : [];

        setAddresses(allAddresses);

        if (profileObj) {
          const primaryAddr = allAddresses[0] || {};
          setFormData({
            farm_name: profileObj.farm_name || "",
            farm_description: profileObj.farm_description || "",
            full_name: primaryAddr.full_name || profileObj.full_name || "",
            phone: primaryAddr.phone || profileObj.phone || "",
            addressLine: primaryAddr.address_line || primaryAddr.addressLine || "",
            taluka: primaryAddr.taluka || "",
            district: primaryAddr.district || "",
            state: primaryAddr.state || "",
            pincode: primaryAddr.pincode || "",
            email: profileObj.email || "",
            altPhone: profileObj.alternate_phone || "",
            dob: profileObj.dob || "",
            gender: profileObj.gender || "Male",
            language: profileObj.language || "English"
          });
        }
      }
    } catch (err) {
      console.error("Fetch profile error:", err);
      setError("Unable to synchronize profile data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfileAndAddresses();
  }, [fetchProfileAndAddresses]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressFormChange = (e) => {
    const { name, value } = e.target;
    setAddressForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenAddressModal = (address = null) => {
    if (address) {
      setSelectedAddressId(address.id);
      setAddressForm({
        full_name: address.full_name || "",
        phone: address.phone || "",
        address_line: address.address_line || "",
        taluka: address.taluka || "",
        district: address.district || "",
        state: address.state || "",
        pincode: address.pincode || "",
      });
    } else {
      setSelectedAddressId(null);
      setAddressForm(emptyAddressState);
    }
    setIsAddressModalOpen(true);
  };

  const handleSaveAddressFromModal = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);

      if (selectedAddressId) {
        await apiClient.patch(`address/${selectedAddressId}/`, addressForm);
        setSuccessMessage("Address updated successfully!");
      } else {
        await apiClient.post("address/", addressForm);
        setSuccessMessage("New address added successfully!");
      }

      setIsAddressModalOpen(false);
      await fetchProfileAndAddresses();
    } catch (err) {
      console.error("Address save error:", err);
      setError("Failed to save address changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const payload = {
        full_name: formData.full_name,
        phone: formData.phone,
        alternate_phone: formData.altPhone,
        dob: formData.dob,
        gender: formData.gender,
        language: formData.language
      };

      if (lowerRole === "farmer") {
        payload.farm_name = formData.farm_name;
        payload.farm_description = formData.farm_description;
      }

      await apiClient.put("profiles/", payload);

      const addressPayload = {
        full_name: formData.full_name,
        phone: formData.phone,
        address_line: formData.addressLine,
        taluka: formData.taluka,
        district: formData.district,
        state: formData.state,
        pincode: formData.pincode,
      };

      if (addresses.length > 0) {
        await apiClient.patch(`address/${addresses[0].id}/`, addressPayload);
      } else {
        await apiClient.post("address/", addressPayload);
      }

      setSuccessMessage("Profile synchronized successfully!");
      setEditMode(false);
      await fetchProfileAndAddresses();
    } catch (err) {
      console.error("Profile save error:", err);
      setError("An error occurred during verification operations.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      await apiClient.post("change-password/", {
        old_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword
      });
      setSuccessMessage("Password updated successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError("Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="text-sm font-semibold text-slate-500 animate-pulse">Loading profile records...</div>
      </div>
    );
  }

  const primaryAddr = addresses[0] || {};

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-800 font-sans p-4 sm:p-6 lg:p-8">
      <main className="w-full">

        {/* Notifications */}
        {successMessage && (
          <div className="mb-4 p-4 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 text-xs font-medium text-red-800 bg-red-50 rounded-xl border border-red-200">
            {error}
          </div>
        )}

        {/* Hero Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mb-6 w-full">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="relative shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-slate-100 shadow-sm bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=crop&w=300&h=300"
                    alt="Profile Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button 
                  type="button"
                  className="absolute bottom-1 right-1 bg-emerald-600 text-white p-2 rounded-full border-2 border-white shadow-sm hover:bg-emerald-700 transition"
                >
                  <Camera size={14} />
                </button>
              </div>

              <div className="text-center sm:text-left space-y-1 mt-1">
                <div className="flex items-center justify-center sm:justify-start gap-2.5">
                  <h2 className="text-xl font-bold text-slate-900">
                    {formData.full_name || "Rahul Patil"}
                  </h2>
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                    <UserCheck size={12} />
                    Verified Seller
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-500">
                  {formData.farm_name || "Fresh Farm Store"}
                </p>

                <p className="text-xs text-slate-500 flex items-center justify-center sm:justify-start gap-1 pt-1">
                  <MapPin size={13} className="text-emerald-600 shrink-0" />
                  <span>
                    {primaryAddr.district ? `${primaryAddr.district}, ${primaryAddr.state}, India` : "Pune, Maharashtra, India"}
                  </span>
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6 border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Member Since</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">12 Mar 2024</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Total Products</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">48</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-500 shrink-0">
                  <Sprout size={18} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Store Rating</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">4.7 <span className="text-[10px] text-slate-400 font-normal">(128)</span></p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <CreditCard size={18} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Total Earnings</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">₹1,28,450</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
          
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm w-full">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <User className="text-emerald-600" size={18} />
                  <h3 className="text-sm font-bold text-slate-900">Personal Information</h3>
                </div>

                {!editMode ? (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition flex items-center gap-1.5"
                  >
                    <Edit2 size={13} />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setEditMode(false); fetchProfileAndAddresses(); }}
                      disabled={saving}
                      className="bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-semibold px-3 py-2 rounded-lg transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition"
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    disabled={!editMode}
                    value={formData.full_name}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all ${
                      editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    disabled={!editMode}
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all ${
                      editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    disabled={!editMode}
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all ${
                      editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Alternate Phone</label>
                  <input
                    type="text"
                    name="altPhone"
                    disabled={!editMode}
                    value={formData.altPhone}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all ${
                      editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Date of Birth</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="dob"
                      placeholder="DD/MM/YYYY"
                      disabled={!editMode}
                      value={formData.dob}
                      onChange={handleChange}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all pr-9 ${
                        editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                      }`}
                    />
                    <Calendar size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Gender</label>
                  <select
                    name="gender"
                    disabled={!editMode}
                    value={formData.gender}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs border transition-all ${
                      editMode ? "bg-white border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none" : "bg-slate-50 border-slate-200/80 text-slate-600"
                    }`}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm w-full">
              <div className="flex items-center gap-2 mb-6">
                <Lock className="text-emerald-600" size={18} />
                <h3 className="text-sm font-bold text-slate-900">Change Password</h3>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        name="currentPassword"
                        placeholder="Enter current password"
                        value={passwordForm.currentPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200/80 bg-slate-50 focus:bg-white focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none pr-9 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      >
                        {showCurrentPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        name="newPassword"
                        placeholder="Enter new password"
                        value={passwordForm.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200/80 bg-slate-50 focus:bg-white focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none pr-9 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm new password"
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200/80 bg-slate-50 focus:bg-white focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 outline-none pr-9 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm w-full">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Store className="text-emerald-600" size={18} />
                  <h3 className="text-sm font-bold text-slate-900">Store Information</h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenAddressModal(null)}
                  className="text-[11px] font-semibold text-emerald-600 hover:underline"
                >
                  Manage Address
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-medium flex items-center gap-2">
                    <Store size={14} /> Store Name
                  </span>
                  <span className="font-semibold text-slate-800 text-right">
                    {formData.farm_name || "Fresh Farm Store"}
                  </span>
                </div>

                <div className="flex items-start justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-medium flex items-center gap-2 shrink-0">
                    <MapPin size={14} /> Business Address
                  </span>
                  <span className="font-semibold text-slate-800 text-right pl-4 leading-relaxed">
                    {primaryAddr.address_line 
                      ? `${primaryAddr.address_line}, ${primaryAddr.taluka}, ${primaryAddr.district}, ${primaryAddr.state} - ${primaryAddr.pincode}`
                      : "123, Green Park Society, Kothrud, Pune, Maharashtra - 411038"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm w-full">
              <div className="flex items-center gap-2 mb-5">
                <Home className="text-emerald-600" size={18} />
                <h3 className="text-sm font-bold text-slate-900">Bank Information</h3>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Bank Name</span>
                  <span className="font-semibold text-slate-800">State Bank of India</span>
                </div>
                <div className="flex items-start justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Account Number</span>
                  <span className="font-semibold text-slate-800">XXXX XXXX 7890</span>
                </div>
                <div className="flex items-start justify-between py-1">
                  <span className="text-slate-400 font-medium">IFSC Code</span>
                  <span className="font-semibold text-slate-800">SBIN0001234</span>
                </div>
              </div>
            </div>

            <div className="bg-rose-50/50 rounded-2xl p-6 border border-rose-100/80 text-center space-y-2 w-full">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(true)}
                className="text-rose-600 hover:text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 w-full transition"
              >
                <AlertTriangle size={15} />
                <span>Deactivate Account</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Address Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">
                {selectedAddressId ? "Modify Address Entry" : "Register New Location"}
              </h3>
              <button onClick={() => setIsAddressModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveAddressFromModal} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  name="full_name"
                  placeholder="Full Name"
                  required
                  value={addressForm.full_name}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
                <input
                  type="text"
                  name="phone"
                  placeholder="Phone Number"
                  required
                  value={addressForm.phone}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
              </div>

              <input
                type="text"
                name="address_line"
                placeholder="Street Address"
                required
                value={addressForm.address_line}
                onChange={handleAddressFormChange}
                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  name="taluka"
                  placeholder="Taluka"
                  required
                  value={addressForm.taluka}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
                <input
                  type="text"
                  name="district"
                  placeholder="District"
                  required
                  value={addressForm.district}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  required
                  value={addressForm.state}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
                <input
                  type="text"
                  name="pincode"
                  placeholder="Pincode"
                  required
                  value={addressForm.pincode}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-xs text-white bg-emerald-600 hover:bg-emerald-700"
                >
                  {saving ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings / Deactivate Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Deactivate Profile</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to deactivate your profile? You will lose access to your dashboard and active listings.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  alert("Account deactivation requested.");
                  setIsSettingsModalOpen(false);
                }}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}