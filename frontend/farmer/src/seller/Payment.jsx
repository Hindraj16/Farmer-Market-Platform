import React, { useState } from "react";

export default function Payment() {
  const [form, setForm] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    method: "card",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Payment submitted:", form);
    alert("✅ Payment successful!");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-white shadow-xl rounded-2xl p-8">
        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
          💳 Secure Payment
        </h2>

        {/* Payment Options */}
        <div className="flex gap-4 mb-6 justify-center">
          <button
            className={`px-4 py-2 rounded-xl border ${
              form.method === "card"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300"
            }`}
            onClick={() => setForm({ ...form, method: "card" })}
          >
            Credit / Debit Card
          </button>
          <button
            className={`px-4 py-2 rounded-xl border ${
              form.method === "upi"
                ? "bg-green-600 text-white border-green-600"
                : "bg-white text-gray-700 border-gray-300"
            }`}
            onClick={() => setForm({ ...form, method: "upi" })}
          >
            UPI
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {form.method === "card" ? (
            <>
              {/* Card Holder Name */}
              <div>
                <label className="block text-gray-600 mb-1">Card Holder Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Card Number */}
              <div>
                <label className="block text-gray-600 mb-1">Card Number</label>
                <input
                  type="text"
                  name="cardNumber"
                  value={form.cardNumber}
                  onChange={handleChange}
                  required
                  maxLength="16"
                  placeholder="1234 5678 9012 3456"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Expiry & CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 mb-1">Expiry Date</label>
                  <input
                    type="text"
                    name="expiry"
                    value={form.expiry}
                    onChange={handleChange}
                    required
                    placeholder="MM/YY"
                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 mb-1">CVV</label>
                  <input
                    type="password"
                    name="cvv"
                    value={form.cvv}
                    onChange={handleChange}
                    required
                    maxLength="3"
                    placeholder="***"
                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* UPI Payment */}
              <div>
                <label className="block text-gray-600 mb-1">Enter UPI ID</label>
                <input
                  type="text"
                  name="upiId"
                  value={form.upiId || ""}
                  onChange={handleChange}
                  required
                  placeholder="example@upi"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Pay Button */}
          <button
            type="submit"
            className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all"
          >
            Pay ₹999
          </button>
        </form>

        {/* Footer */}
        <p className="text-xs text-gray-500 text-center mt-4">
          🔒 Your payment is 100% secure and encrypted.
        </p>
      </div>
    </div>
  );
}
