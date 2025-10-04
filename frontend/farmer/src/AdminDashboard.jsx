import React from "react";
import { Link } from "react-router-dom";
import Header from "./Header"; // 1. Import the Header component

const adminFunctions = [
  {
    title: "Add User",
    description: "Create a new user account for the system.",
    href: "/admin/add-user",
    icon: "👤",
  },
  {
    title: "All User",
    description: "View and manage all users.",
    href: "/admin/all-users",
    icon: "👥",
  },
  {
    title: "Manage User",
    description: "Delete and update user information. Role management.",
    href: "/admin/all-users",
    icon: "🛠️"
  },
  {
    title: "Add Product",
    description: "Add a new product to the market catalog.",
    href: "/admin/add-product",
    icon: "🍎",
  },
  {
    title: "All Products",
    description: "View and manage all products.",
    href: "/admin/all-products",
    icon: "🛒",
  },
  {
    title: "View Orders",
    description: "Check and analyze customer orders.",
    href: "/admin/view-orders",
    icon: "📦",
  },
];

function AdminDashboard() {
  return (
    // 2. Corrected 'dev' to 'div'
    <div> 
      <Header />
      <div className="min-h-screen bg-gray-100 p-6">
        <h1 className="text-3xl font-bold text-green-700 mb-6 text-center">
          Admin Dashboard
        </h1>
        {/* 3. Removed redundant nesting and simplified structure */}
        <div className="max-w-6xl mx-auto py-12 px-4">
          <h2 className="text-2xl font-bold text-blue-700 mb-8 text-center">Admin Functionalities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {adminFunctions.map((func, idx) => (
              <Link
                key={idx}
                to={func.href}
                className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-2xl hover:-translate-y-1 transition transform duration-200 group"
              >
                <div className="text-5xl mb-4 group-hover:scale-110 transition">{func.icon}</div>
                <h3 className="text-lg font-bold text-blue-600 mb-2">{func.title}</h3>
                <p className="text-gray-600 text-sm">{func.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;