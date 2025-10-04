import React, { useState } from "react";

export default function Checkout() {
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod"); // default COD

  const cartItems = [
    { id: 1, name: "Fresh Mango", price: 150, quantity: 2, image: "https://via.placeholder.com/100" },
    { id: 2, name: "Organic Rice", price: 500, quantity: 1, image: "https://via.placeholder.com/100" },
  ];

  const addresses = [
    { id: 1, fullName: "John Doe", phone: "9876543210", address: "123, Green Street, Pune, Maharashtra" },
    { id: 2, fullName: "Jane Smith", phone: "9876500000", address: "45, Market Road, Mumbai, Maharashtra" },
  ];

  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handlePlaceOrder = () => {
    alert(`Order placed with ${paymentMethod.toUpperCase()} ✅`);
    // TODO: API call -> create order in backend
  };

  return (
    <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Cart Summary */}
      <div className="md:col-span-2 bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Your Cart</h2>
        <div className="space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-4">
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
                <div>
                  <h3 className="font-semibold text-lg">{item.name}</h3>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
              <p className="font-semibold">₹{item.price * item.quantity}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-6 text-xl font-bold">
          <span>Total</span>
          <span>₹{total}</span>
        </div>
      </div>

      {/* Checkout Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <h2 className="text-2xl font-bold mb-4">Checkout</h2>

        {/* Address Selection */}
        <div>
          <h3 className="font-semibold mb-2">Select Address</h3>
          <div className="space-y-3">
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`block border p-3 rounded-lg cursor-pointer ${
                  selectedAddress === addr.id ? "border-green-500 bg-green-50" : "border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="address"
                  className="hidden"
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)}
                />
                <p className="font-semibold">{addr.fullName}</p>
                <p className="text-sm text-gray-600">{addr.phone}</p>
                <p className="text-sm text-gray-500">{addr.address}</p>
              </label>
            ))}
          </div>
        </div>

        {/* Payment Selection */}
        <div>
          <h3 className="font-semibold mb-2">Payment Method</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="w-4 h-4"
              />
              <span>Cash on Delivery (COD)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="payment"
                value="online"
                checked={paymentMethod === "online"}
                onChange={() => setPaymentMethod("online")}
                className="w-4 h-4"
              />
              <span>Online Payment (UPI / Card)</span>
            </label>
          </div>
        </div>

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition"
          disabled={!selectedAddress}
        >
          Place Order
        </button>
      </div>
    </div>
  );
}
