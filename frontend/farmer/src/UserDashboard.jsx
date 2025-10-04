import React from "react";
import { Link } from "react-router-dom";

function UserDashboard({ user }) {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Welcome Section */}
      <div className="bg-white shadow-md rounded-2xl p-6 mb-6">
        <h1 className="text-2xl font-bold text-green-700">
          Welcome, {user.fullName || "User"} 👋
        </h1>
        <p className="text-gray-600">Role: <span className="font-medium capitalize">{user.role}</span></p>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Orders Card */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:shadow-lg">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">📦 My Orders</h2>
          <p className="text-gray-500 mb-4">View your past and current orders.</p>
          <Link
            to="/orders"
            className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
          >
            View Orders
          </Link>
        </div>

        {/* Profile Card */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:shadow-lg">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">👤 Profile</h2>
          <p className="text-gray-500 mb-4">Update your personal details.</p>
          <Link
            to="/profile"
            className="px-4 py-2 bg-yellow-400 text-black rounded-lg shadow hover:bg-yellow-500"
          >
            Edit Profile
          </Link>
        </div>

        {/* Cart Card */}
        {user.role === "consumer" && (
          <div className="bg-white shadow-md rounded-2xl p-6 hover:shadow-lg">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">🛒 My Cart</h2>
            <p className="text-gray-500 mb-4">Check your saved items before purchase.</p>
            <Link
              to="/cart"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
            >
              Go to Cart
            </Link>
          </div>
        )}

        {/* Farmer Products */}
        {user.role === "farmer" && (
          <div className="bg-white shadow-md rounded-2xl p-6 hover:shadow-lg">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">🌾 My Products</h2>
            <p className="text-gray-500 mb-4">Manage and add your farm products.</p>
            <Link
              to="/farmer/products"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700"
            >
              Manage Products
            </Link>
          </div>
        )}

        {/* Admin Dashboard */}
        {user.role === "admin" && (
          <div className="bg-white shadow-md rounded-2xl p-6 hover:shadow-lg">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">⚙️ Admin Panel</h2>
            <p className="text-gray-500 mb-4">Monitor users, products, and orders.</p>
            <Link
              to="/admin"
              className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700"
            >
              Go to Admin
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
