import React, { useState, useEffect } from "react";
import { Truck, Package, CheckCircle, Clock } from "lucide-react";

function Delivery() {
  const [delivery, setDelivery] = useState({
    orderId: "ORD123456",
    product: "Fresh Organic Mangoes",
    deliveryPerson: "Rahul Sharma",
    vehicleNumber: "MH12 AB 4567",
    status: "out_for_delivery", // can be pending, out_for_delivery, delivered
    estimatedTime: "2:30 PM",
    trackingSteps: [
      { label: "Order Confirmed", completed: true },
      { label: "Packed", completed: true },
      { label: "Out for Delivery", completed: true },
      { label: "Delivered", completed: false },
    ],
  });

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      {/* Header */}
      <h1 className="text-3xl font-bold mb-6 text-green-700">Delivery Tracking</h1>

      {/* Order Info */}
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-3xl mb-6">
        <h2 className="text-xl font-semibold mb-2">Order ID: {delivery.orderId}</h2>
        <p className="text-gray-600">Product: {delivery.product}</p>
        <p className="text-gray-600">Delivery Person: {delivery.deliveryPerson}</p>
        <p className="text-gray-600">Vehicle No: {delivery.vehicleNumber}</p>
        <p className="text-gray-600">
          Estimated Delivery Time:{" "}
          <span className="font-semibold text-green-600">{delivery.estimatedTime}</span>
        </p>
      </div>

      {/* Tracking Progress */}
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-3xl">
        <h2 className="text-xl font-semibold mb-4">Tracking Status</h2>
        <div className="flex flex-col space-y-4">
          {delivery.trackingSteps.map((step, index) => (
            <div key={index} className="flex items-center space-x-4">
              {step.completed ? (
                <CheckCircle className="text-green-500 w-6 h-6" />
              ) : (
                <Clock className="text-gray-400 w-6 h-6" />
              )}
              <span
                className={`text-lg ${
                  step.completed ? "text-green-700 font-medium" : "text-gray-500"
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Status Card */}
      <div className="mt-6 bg-green-50 border border-green-300 rounded-2xl shadow p-6 w-full max-w-3xl flex items-center space-x-4">
        {delivery.status === "out_for_delivery" ? (
          <Truck className="text-green-600 w-10 h-10" />
        ) : delivery.status === "delivered" ? (
          <Package className="text-blue-600 w-10 h-10" />
        ) : (
          <Clock className="text-yellow-500 w-10 h-10" />
        )}
        <div>
          <h3 className="text-lg font-semibold">Current Status</h3>
          <p className="text-gray-700 capitalize">{delivery.status.replace(/_/g, " ")}</p>
        </div>
      </div>
    </div>
  );
}

export default Delivery;
