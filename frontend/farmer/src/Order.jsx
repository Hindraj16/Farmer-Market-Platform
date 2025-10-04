import React from "react";

const Order = () => {
  // Example mock order data (replace with API call later)
  const order = {
    id: "ORD-12345",
    date: "2025-09-09",
    status: "Shipped",
    total: 1499,
    paymentMethod: "UPI",
    transactionId: "TXN9837298123",
    address: {
      full_name: "Rahul Sharma",
      phone: "+91 9876543210",
      line1: "221B Baker Street",
      line2: "Near Metro Station",
      city: "Delhi",
      state: "Delhi",
      postal_code: "110001",
      country: "India",
    },
    items: [
      {
        id: 1,
        name: "Fresh Organic Mangoes",
        quantity: 2,
        price: 499,
        image: "/images/Products/marketplace01.jpg",
      },
      {
        id: 2,
        name: "Basmati Rice (5kg)",
        quantity: 1,
        price: 501,
        image: "/images/Products/marketplace01.jpg",
      },
    ],
  };

  const handleTrackOrder = () => {
    alert("Tracking order: " + order.id);
    // In a real application, you would navigate to a tracking page
    // or open a tracking modal here.
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white shadow rounded-2xl p-6 mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Order Details - {order.id}
          </h1>
          <p className="text-gray-500">Placed on {order.date}</p>
        </div>
        <button
          onClick={handleTrackOrder}
          className="bg-purple-600 text-white font-semibold py-2 px-6 rounded-full hover:bg-purple-700 transition-colors"
        >
          Track Order
        </button>
      </div>

      {/* Order Status */}
      <div className="bg-white shadow rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">Status:</span>
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              order.status === "Pending"
                ? "bg-yellow-100 text-yellow-600"
                : order.status === "Confirmed"
                ? "bg-blue-100 text-blue-600"
                : order.status === "Shipped"
                ? "bg-purple-100 text-purple-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white shadow rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Items</h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between border-b pb-4 last:border-none"
            >
              <div className="flex items-center space-x-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-xl"
                />
                <div>
                  <p className="font-semibold text-gray-800">{item.name}</p>
                  <p className="text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
              <p className="font-semibold text-gray-700">
                ₹{item.price * item.quantity}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-white shadow rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Payment Information</h2>
        <p>
          <span className="font-semibold">Method: </span>
          {order.paymentMethod}
        </p>
        <p>
          <span className="font-semibold">Transaction ID: </span>
          {order.transactionId}
        </p>
        <p className="mt-2 text-lg font-bold">Total: ₹{order.total}</p>
      </div>

      {/* Shipping Address */}
      <div className="bg-white shadow rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
        <p className="font-semibold">{order.address.full_name}</p>
        <p>{order.address.phone}</p>
        <p>{order.address.line1}</p>
        <p>{order.address.line2}</p>
        <p>
          {order.address.city}, {order.address.state} -{" "}
          {order.address.postal_code}
        </p>
        <p>{order.address.country}</p>
      </div>

      {/* Refund/Exchange Section */}
      <div className="bg-white shadow rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Refund or Exchange</h2>
        <p className="text-gray-600 mb-4">
          Need to return or exchange an item? Please review our policy.
        </p>
        <button
          onClick={() => alert("Redirecting to the refund policy page.")}
          className="w-full bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-xl hover:bg-gray-300 transition-colors"
        >
          View Refund & Exchange Policy
        </button>
      </div>
    </div>
  );
};

export default Order;