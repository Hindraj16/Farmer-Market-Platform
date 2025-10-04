import React from "react";
import { Link } from "react-router-dom";

function OrderConfirmation() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-green-50 px-6">
      {/* Card */}
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-lg w-full text-center">
        
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 p-4 rounded-full">
            <svg
              className="w-12 h-12 text-green-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-green-700 mb-2">
          Order Confirmed 🎉
        </h1>
        <p className="text-gray-600 mb-6">
          Thank you for shopping with us! Your order has been successfully placed.  
          You’ll receive a confirmation email shortly.
        </p>

        {/* Order Details */}
        <div className="bg-gray-50 border rounded-lg p-4 mb-6 text-left">
          <h2 className="font-semibold text-gray-800 mb-2">Order Summary</h2>
          <ul className="text-gray-600 text-sm space-y-1">
            <li>📦 Order ID: <span className="font-medium">#123456</span></li>
            <li>👤 Name: <span className="font-medium">John Doe</span></li>
            <li>📍 Delivery: <span className="font-medium">Mumbai, India</span></li>
            <li>💳 Payment: <span className="font-medium">Paid (UPI)</span></li>
            <li>🚚 Status: <span className="font-medium text-green-600">Processing</span></li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/orders"
            className="px-6 py-3 bg-green-700 text-white rounded-lg shadow hover:bg-green-800"
          >
            View Orders
          </Link>
          <Link
            to="/products"
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg shadow hover:bg-gray-300"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
