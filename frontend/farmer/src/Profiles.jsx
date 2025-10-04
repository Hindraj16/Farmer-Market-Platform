import { useEffect, useState } from "react";
import Header from "./Header";

const statesOfIndia = [
  { value: 'Andhra Pradesh', label: 'Andhra Pradesh' },
  { value: 'Arunachal Pradesh', label: 'Arunachal Pradesh' },
  { value: 'Assam', label: 'Assam' },
  { value: 'Bihar', label: 'Bihar' },
  { value: 'Chhattisgarh', label: 'Chhattisgarh' },
  { value: 'Goa', label: 'Goa' },
  { value: 'Gujarat', label: 'Gujarat' },
  { value: 'Haryana', label: 'Haryana' },
  { value: 'Himachal Pradesh', label: 'Himachal Pradesh' },
  { value: 'Jharkhand', label: 'Jharkhand' },
  { value: 'Karnataka', label: 'Karnataka' },
  { value: 'Kerala', label: 'Kerala' },
  { value: 'Madhya Pradesh', label: 'Madhya Pradesh' },
  { value: 'Maharashtra', label: 'Maharashtra' },
  { value: 'Manipur', label: 'Manipur' },
  { value: 'Meghalaya', label: 'Meghalaya' },
  { value: 'Mizoram', label: 'Mizoram' },
  { value: 'Nagaland', label: 'Nagaland' },
  { value: 'Odisha', label: 'Odisha' },
  { value: 'Punjab', label: 'Punjab' },
  { value: 'Rajasthan', label: 'Rajasthan' },
  { value: 'Sikkim', label: 'Sikkim' },
  { value: 'Tamil Nadu', label: 'Tamil Nadu' },
  { value: 'Telangana', label: 'Telangana' },
  { value: 'Tripura', label: 'Tripura' },
  { value: 'Uttar Pradesh', label: 'Uttar Pradesh' },
  { value: 'Uttarakhand', label: 'Uttarakhand' },
  { value: 'West Bengal', label: 'West Bengal' },
];

function Profiles() {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const userId = storedUser?.id;  // use ID instead of username
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    phone: "",
    email: "",
    role: "",
    address: "", // Initialize address as null
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) {
      setError("Profile not found. Please login.");
      return;
    }

    // No authorization header, as per your request
    fetch(`http://127.0.0.1:8000/profiles/${userId}/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Please login. Profile not found");
        return res.json();
      })
      .then((data) => {
        console.log("Fetch Profile data", data);
        setUser(data);
        setFormData(data);
      })
      .catch((err) => {
        console.log("Fetch Error", err);
        setError("Profile not found. Please login.", err);
      });
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Check if the property exists in the nested address object
    if (formData.address && name in formData.address) {
      setFormData({
        ...formData,
        address: { ...formData.address, [name]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleUpdate = () => {
    const updateData = {
      full_name: formData.full_name,
      phone: formData.phone,
      email: formData.email,
    };

    if (formData.password && formData.password.trim() !== "") {
      updateData.password = formData.password;
    }
    
    // No authorization header, as per your request
    fetch(`http://127.0.0.1:8000/profiles/${user.id}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Update failed");
        return res.json();
      })
      .then(() => {
        alert("Profile updated successfully!");
        setUser({
          username: formData.username || "",
          password: "",
          full_name: formData.full_name || "",
          phone: formData.phone || "",
          email: formData.email || "",
          role: formData.role || "",
          ...updateData
        });
        setFormData({
          username: formData.username || "",
          password: "",
          full_name: formData.full_name || "",
          phone: formData.phone || "",
          email: formData.email || "",
          role: formData.role || "",
          ...updateData
        });
        setIsEditing(false);
      })
      .catch((err) => {
        alert("Error updating profile");
        console.error(err);
      });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-white p-8 rounded shadow text-center text-red-600 text-lg font-semibold">
          {error}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-white p-8 rounded shadow text-center text-gray-600 text-lg font-semibold">
          Loading profile...
        </div>
      </div>
    );
  }

  const toggleForm = () => {
    setIsFormOpen(!isFormOpen);
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-white p-4 shadow-md">
        {/* Profile Info */}
        <div className="flex items-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {user?.full_name?.substring(0, 2).toUpperCase() || "NA"}
          </div>
          <div>
            <p className="font-semibold text-gray-800">Hello,</p>
            <p className="text-sm text-gray-600">{user?.full_name || "User"}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-4">
          <div>
            <h2 className="text-xs font-semibold uppercase text-gray-400 mb-2">My Orders</h2>
            <a href="#" className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>My Orders</span>
              <span className="ml-auto text-gray-400">{' > '}</span>
            </a>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase text-gray-400 mb-2">Account Settings</h2>
            <a href="/profileinformation" className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>Profile Information</span>
            </a>
            <a href="#" className="flex items-center space-x-2 p-2 rounded-md bg-blue-50 text-blue-600 font-semibold">
              <span>Manage Addresses</span>
            </a>
            <a href="#" className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>PAN Card Information</span>
            </a>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase text-gray-400 mb-2">Payments</h2>
            <a href="#" className="flex justify-between items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>Gift Cards</span>
              <span className="text-green-500">₹0</span>
            </a>
            <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>Saved UPI</span>
            </a>
            <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>Saved Cards</span>
            </a>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase text-gray-400 mb-2">My Stuff</h2>
            <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>My Coupons</span>
            </a>
            <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>My Reviews & Ratings</span>
            </a>
            <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>All Notifications</span>
            </a>
            <a href="/wishlist" className="flex items-center p-2 rounded-md hover:bg-gray-100 text-gray-700">
              <span>My Wishlist</span>
            </a>
          </div>
        </nav>

        {/* Logout */}
        <div className="mt-8 pt-4 border-t border-gray-200">
          <a href="#" className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-gray-700">
            <span>Logout</span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Manage Addresses</h1>

        {/* Toggleable "ADD A NEW ADDRESS" button */}
        <div
          onClick={toggleForm}
          className="flex items-center justify-between p-4 mb-4 rounded-lg shadow-md cursor-pointer bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors"
        >
          <span>ADD A NEW ADDRESS</span>
          <svg
            className={`w-5 h-5 transition-transform duration-300 ${isFormOpen ? 'transform rotate-180' : ''}`}
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        {/* Address Form Section (Animated) */}
        <div
          className={`bg-white rounded-lg shadow-md overflow-hidden transition-all duration-500 ease-in-out ${
            isFormOpen ? 'max-h-screen p-6 mb-6' : 'max-h-0'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              name="username"
              value={formData.username || ""}
              onChange={handleChange}
              disabled
              className="w-full border rounded px-3 py-2 bg-gray-100"
            />
            <input
              type="text"
              name="full_name"
              value={formData.full_name || ""}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full border rounded px-3 py-2 bg-gray-100"
            />
            <input
              type="text"
              name="phone"
              value={formData.phone || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="10-digit mobile number"
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              name="pincode"
              value={formData?.address?.pincode || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Pincode"
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              name="locality"
              value={formData.locality || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Locality"
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              name="addressLine"
              value={formData?.address?.addressLine || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Address (Area and Street)"
              className="p-3 border rounded-md col-span-1 md:col-span-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              name="city"
              value={formData.city || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="City/District/Town"
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="state"
              value={formData?.address?.state || ""}
              onChange={handleChange}
              disabled={!isEditing}
            >
              <option value="">--Select State--</option>
              {statesOfIndia.map((state) => (
                <option key={state.value} value={state.value}>
                  {state.label}
                </option>
              ))}
            </select>
            <input type="text" placeholder="Landmark (Optional)" className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="text" placeholder="Alternate Phone (Optional)" className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="flex items-center space-x-4 mb-6">
            <p className="text-gray-600">Address Type</p>
            <label className="flex items-center space-x-2">
              <input type="radio" name="addressType" className="form-radio text-blue-500" />
              <span className="text-gray-700">Home</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="radio" name="addressType" className="form-radio text-blue-500" />
              <span className="text-gray-700">Work</span>
            </label>
          </div>
          <div className="flex justify-end gap-4 mt-8">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={handleUpdate}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setFormData(user);
                  }}
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {/* Existing Addresses */}
        <div className="bg-white p-6 rounded-lg shadow-md mt-6">
          <div className="flex items-center justify-between border-b pb-2 mb-2">
            <span className="text-xs font-semibold uppercase text-gray-500 px-2 py-1 bg-gray-200 rounded-md">Home</span>
            <button className="text-gray-500 hover:text-gray-700">
              &#x22EE;
            </button>
          </div>
          <p className="font-semibold text-gray-800">{user?.full_name} <span className="text-gray-600 font-normal">{user?.phone}</span></p>
          <p className="text-sm text-gray-600 mt-1">
            {user?.address?.addressLine}, {user?.address?.taluka}, {user?.address?.district}, {user?.address?.state} - <strong>{user?.address?.pincode}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Profiles;