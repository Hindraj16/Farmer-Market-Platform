import React from "react";

function OrderItem({ item }) {
  return (
    <div className="flex items-center justify-between bg-white shadow-sm rounded-lg p-4 mb-4">
      {/* Product Image */}
      <div className="flex items-center space-x-4">
        <img
          src={item.image || "/public/images/products/seed.jpg"}
          alt={item.name}
          className="w-16 h-16 object-cover rounded-lg border"
        />
        {/* Product Info */}
        <div>
          <h3 className="font-semibold text-gray-800">{item.name}</h3>
          <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
          <p className="text-sm text-green-600 font-medium">
            {item.unitPrice} ₹ each
          </p>
        </div>
      </div>

      {/* Price */}
      <div className="text-right">
        <p className="font-semibold text-gray-800">{item.totalPrice} ₹</p>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            item.status === "Delivered"
              ? "bg-green-100 text-green-700"
              : item.status === "Shipped"
              ? "bg-blue-100 text-blue-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {item.status}
        </span>
      </div>
    </div>
  );
}

export default OrderItem;
