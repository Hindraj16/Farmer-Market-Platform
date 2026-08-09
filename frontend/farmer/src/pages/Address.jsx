// import { useState } from "react";

// export default function Address() {
//   const [address, setAddress] = useState({
//     name: "",
//     mobile: "",
//     pincode: "",
//     locality: "",
//     address: "",
//     city: "",
//     state: "",
//     landmark: "",
//     altPhone: "",
//     type: "Home",
//   });

//   const handleChange = (e) => {
//     setAddress({ ...address, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Address Saved:", address);
//     alert("Address Saved Successfully!");
//   };

//   return (
//     <div className="p-6 max-w-4xl mx-auto">
//       <h2 className="text-2xl font-semibold mb-4">Manage Addresses</h2>

//       {/* Add New Address */}
//       <form
//         onSubmit={handleSubmit}
//         className="bg-blue-50 p-6 rounded-lg shadow-md"
//       >
//         <h3 className="text-lg font-semibold mb-4">Add a New Address</h3>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <input
//             type="text"
//             name="name"
//             placeholder="Name"
//             value={address.name}
//             onChange={handleChange}
//             className="p-2 border rounded"
//             required
//           />
//           <input
//             type="text"
//             name="mobile"
//             placeholder="10-digit mobile number"
//             value={address.mobile}
//             onChange={handleChange}
//             className="p-2 border rounded"
//             required
//           />

//           <input
//             type="text"
//             name="pincode"
//             placeholder="Pincode"
//             value={address.pincode}
//             onChange={handleChange}
//             className="p-2 border rounded"
//             required
//           />
//           <input
//             type="text"
//             name="locality"
//             placeholder="Locality"
//             value={address.locality}
//             onChange={handleChange}
//             className="p-2 border rounded"
//           />

//           <input
//             type="text"
//             name="address"
//             placeholder="Address (Area and Street)"
//             value={address.address}
//             onChange={handleChange}
//             className="p-2 border rounded col-span-2"
//             required
//           />

//           <input
//             type="text"
//             name="city"
//             placeholder="City/District/Town"
//             value={address.city}
//             onChange={handleChange}
//             className="p-2 border rounded"
//           />
//           <select
//             name="state"
//             value={address.state}
//             onChange={handleChange}
//             className="p-2 border rounded"
//             required
//           >
//             <option value="">--Select State--</option>
//             <option value="Maharashtra">Maharashtra</option>
//             <option value="Gujarat">Gujarat</option>
//             <option value="Madhya Pradesh">Madhya Pradesh</option>
//           </select>

//           <input
//             type="text"
//             name="landmark"
//             placeholder="Landmark (Optional)"
//             value={address.landmark}
//             onChange={handleChange}
//             className="p-2 border rounded"
//           />
//           <input
//             type="text"
//             name="altPhone"
//             placeholder="Alternate Phone (Optional)"
//             value={address.altPhone}
//             onChange={handleChange}
//             className="p-2 border rounded"
//           />
//         </div>

//         {/* Address Type */}
//         <div className="flex gap-6 mt-4">
//           <label className="flex items-center gap-2">
//             <input
//               type="radio"
//               name="type"
//               value="Home"
//               checked={address.type === "Home"}
//               onChange={handleChange}
//             />
//             Home
//           </label>
//           <label className="flex items-center gap-2">
//             <input
//               type="radio"
//               name="type"
//               value="Work"
//               checked={address.type === "Work"}
//               onChange={handleChange}
//             />
//             Work
//           </label>
//         </div>

//         {/* Buttons */}
//         <div className="flex gap-4 mt-6">
//           <button
//             type="submit"
//             className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
//           >
//             Save
//           </button>
//           <button
//             type="reset"
//             className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400"
//             onClick={() =>
//               setAddress({
//                 name: "",
//                 mobile: "",
//                 pincode: "",
//                 locality: "",
//                 address: "",
//                 city: "",
//                 state: "",
//                 landmark: "",
//                 altPhone: "",
//                 type: "Home",
//               })
//             }
//           >
//             Cancel
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }/

// Profile.jsx
import React from "react";
import { FiLogOut, FiUser, FiCreditCard, FiGift } from "react-icons/fi";

export default function Profile() {
  const user = {
    name: "Madhukar Koli",
    address: {
      name: "HINDRAJ KOLI",
      phone: "9158351186",
      addressLine: "New Londhre post varul, shirpur dhule",
      taluka: "Londhre tal. Shirpur dist Dhule",
      district: "Dhule District",
      state: "Maharashtra",
      pincode: "425427",
    },
    giftCards: 0,
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md">
        <div className="p-4 flex items-center gap-2">
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-xl font-bold">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="text-gray-500 text-sm">Hello,</p>
            <p className="font-semibold">{user.name}</p>
          </div>
        </div>

        <div className="mt-6">
          <div className="text-gray-400 uppercase px-4 text-xs">My Orders</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2">
            <FiUser /> My Orders
          </div>

          <div className="text-gray-400 uppercase px-4 text-xs mt-4">
            Account Settings
          </div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Profile Information</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-blue-500 font-semibold">
            Manage Addresses
          </div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">PAN Card Information</div>

          <div className="text-gray-400 uppercase px-4 text-xs mt-4">Payments</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex justify-between">
            Gift Cards <span className="text-green-500">₹{user.giftCards}</span>
          </div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Saved UPI</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Saved Cards</div>

          <div className="text-gray-400 uppercase px-4 text-xs mt-4">My Stuff</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">My Coupons</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">My Reviews & Ratings</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">All Notifications</div>
          <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">My Wishlist</div>

          <div className="px-4 py-2 mt-4 hover:bg-gray-100 cursor-pointer flex items-center gap-2 text-red-500">
            <FiLogOut /> Logout
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h2 className="text-lg font-semibold mb-4">Manage Addresses</h2>

        <button className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          + Add a New Address
        </button>

        <div className="bg-white p-4 rounded shadow-md flex flex-col gap-2">
          <span className="text-xs uppercase text-gray-400 bg-gray-100 px-2 py-1 rounded w-max">Home</span>
          <p className="font-semibold">
            {user.address.name} &nbsp; {user.address.phone}
          </p>
          <p className="text-gray-600 text-sm">
            {user.address.addressLine}, {user.address.taluka}, {user.address.district}, {user.address.state} - <strong>{user.address.pincode}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

