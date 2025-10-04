import { useEffect, useState } from "react";

// It's a good practice to define static data outside the component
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

function Profileinformation() {
  const [userProfile, setUserProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    phone: "",
    email: "",
    address: {
      addressLine: "shirpur",
      taluka: "",
      district: "",
      state: "",
      pincode: "",
    },
    locality: "",
    city: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const username = localStorage.getItem("username");

  useEffect(() => {
    if (!username) {
      setError("No user found in localStorage.");
      setIsLoading(false);
      return;
    }

    const fetchUserProfile = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/profiles/${username}/`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            // The Authorization header has been removed as per your request.
            // Note: This is not a secure practice for a real-world application.
          },
        });

        if (!res.ok) {
          throw new Error("Failed to fetch profile.");
        }

        const data = await res.json();
        setUserProfile(data);
        // Safely merge the fetched data with the initial state structure
        setFormData({
          ...formData,
          ...data,
          // Ensure nested address object exists before merging
          address: { ...formData.address, ...data.address }
        });
      } catch (err) {
        console.error("Fetch Error:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, [username]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Check if formData.address exists and is an object before checking its properties
    if (formData.address && name in formData.address) {
      setFormData({
        ...formData,
        address: { ...formData.address, [name]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/profiles/${username}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          // The Authorization header has been removed as per your request
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Update failed.");
      }

      const updatedProfile = await res.json();
      setUserProfile(updatedProfile);
      setFormData(updatedProfile);
      setIsEditing(false);
      // alert("Profile updated successfully!"); // Using alert() is not recommended in an iframe
      console.log("Profile updated successfully!",updatedProfile);
    } catch (err) {
      console.error("Update Error:", err);
      setError("Error updating profile. Please try again.");
    }
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setIsEditing(false);
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">Loading profile...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500 mt-20">{error}</div>;
  }

  const { full_name, phone, address } = userProfile || {};
  const { addressLine, taluka, district, state, pincode } = address || {};

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <div className="w-64 bg-white p-4 shadow-md">
        <div className="flex items-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {full_name ? full_name.substring(0, 2).toUpperCase() : "NA"}
          </div>
          <div>
            <p className="font-semibold text-gray-800">Hello,</p>
            <p className="text-sm text-gray-600">{full_name || "User"}</p>
          </div>
        </div>

        {/* Navigation and Logout sections */}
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
        <div className="mt-8 pt-4 border-t border-gray-200">
          <a href="#" className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-gray-700">
            <span>Logout</span>
          </a>
        </div>
      </div>

      <div className="flex-1 p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Profile Information</h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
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
              name="role"
              value={formData.role || ""}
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
              placeholder="Full Name"
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              name="phone"
              value={formData.phone || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="10-digit mobile number"
              className="p-3 border rounded-md"
            />
            {/* Added optional chaining `?.` for safety */}
            <input
              type="text"
              name="pincode"
              value={formData.address?.pincode || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Pincode"
              className="p-3 border rounded-md"
            />
            <input
              type="text"
              name="locality"
              value={formData.locality || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Locality"
              className="p-3 border rounded-md"
            />
            {/* Added optional chaining `?.` for safety */}
            <input
              type="text"
              name="addressLine"
              value={formData.address?.addressLine || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Address (Area and Street)"
              className="p-3 border rounded-md col-span-1 md:col-span-2"
            />
            <input
              type="text"
              name="city"
              value={formData.city || ""}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="City/District/Town"
              className="p-3 border rounded-md"
            />
            {/* Added optional chaining `?.` for safety */}
            <select
              className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!isEditing}
              name="state"
              value={formData.address?.state || ""}
              onChange={handleChange}
            >
              <option value="">--Select State--</option>
              {statesOfIndia.map(state => (
                <option key={state.value} value={state.value}>
                  {state.label}
                </option>
              ))}
            </select>
            <input type="text" placeholder="Landmark (Optional)" className="p-3 border rounded-md" disabled={!isEditing} />
            <input type="text" placeholder="Alternate Phone (Optional)" className="p-3 border rounded-md" disabled={!isEditing} />
          </div>

          <div className="flex items-center space-x-4 mb-6">
            <p className="text-gray-600">Address Type</p>
            <label className="flex items-center space-x-2">
              <input type="radio" name="addressType" className="form-radio text-blue-500" disabled={!isEditing} />
              <span className="text-gray-700">Home</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="radio" name="addressType" className="form-radio text-blue-500" disabled={!isEditing} />
              <span className="text-gray-700">Work</span>
            </label>
          </div>

          <div className="flex justify-end gap-4 mt-8">
            {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Update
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
                onClick={handleCancel}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </>
            )}
          </div>
        </div>

        {/* Existing Addresses */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          {userProfile && (
            <>
              <div className="flex items-center justify-between border-b pb-2 mb-2">
                <span className="text-xs font-semibold uppercase text-gray-500 px-2 py-1 bg-gray-200 rounded-md">Home</span>
              </div>
              <p className="font-semibold text-gray-800">{full_name} <span className="text-gray-600 font-normal">{phone}</span></p>
              <p className="text-sm text-gray-600 mt-1">
                {addressLine}, {taluka}, {district}, {state} - <span className="font-bold">{pincode}</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profileinformation;
