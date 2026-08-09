import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Truck, CreditCard, Landmark, Pencil, Trash2, Plus, X } from "lucide-react";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  // --- Dynamic State Fetching (Cart payload logic) ---
  const { cart = [], cartTotal = 0 } = location.state || {};

  const staticBackupItems = [
    { id: 1, name: "Fresh Mango", price: 150, quantity: 2, image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=200" },
    { id: 2, name: "Organic Rice", price: 500, quantity: 1, image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200" },
  ];

  const activeCartItems = cart.length > 0 ? cart : staticBackupItems;
  
  const total = cart.length > 0 
    ? cartTotal 
    : staticBackupItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const deliveryFee = activeCartItems.length > 0 ? 30 : 0;
  const grandTotal = total + deliveryFee;

  // --- Interactive Address States ---
  const [addresses, setAddresses] = useState([
    { id: 1, fullName: "Rahul Sharma", phone: "9876543210", address: "123, Green Street, Pune, Maharashtra" },
    { id: 2, fullName: "Jane Smith", phone: "9876500000", address: "45, Market Road, Mumbai, Maharashtra" },
  ]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  // --- Modal Form management configurations ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null); 
  const [formFields, setFormFields] = useState({ fullName: "", phone: "", address: "" });

  const handleOpenAddModal = () => {
    setEditingAddressId(null);
    setFormFields({ fullName: "", phone: "", address: "" });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, addr) => {
    e.stopPropagation(); 
    setEditingAddressId(addr.id);
    setFormFields({ fullName: addr.fullName, phone: addr.phone, address: addr.address });
    setIsModalOpen(true);
  };

  const handleDeleteAddress = (e, targetId) => {
    e.stopPropagation(); 
    if (selectedAddress === targetId) {
      setSelectedAddress(null);
    }
    setAddresses(addresses.filter((addr) => addr.id !== targetId));
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!formFields.fullName || !formFields.phone || !formFields.address) {
      alert("Please complete all address detail entry points.");
      return;
    }

    if (editingAddressId !== null) {
      setAddresses(addresses.map(addr => 
        addr.id === editingAddressId ? { ...addr, ...formFields } : addr
      ));
    } else {
      const newAddress = {
        id: Date.now(), 
        ...formFields
      };
      setAddresses([...addresses, newAddress]);
      setSelectedAddress(newAddress.id); 
    }
    setIsModalOpen(false);
  };

  // --- Places Order & Dynamically Routes State Payload to Order.jsx ---
  const handlePlaceOrder = () => {
    if (!selectedAddress) {
      alert("Please select a delivery address before placing your order.");
      return;
    }

    const chosenAddressDetails = addresses.find(a => a.id === selectedAddress);

    // Dynamic order payload matched to expected structures inside Order.jsx
    const orderPayload = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`, 
      date: new Date().toISOString().split('T')[0], 
      status: "Shipped",
      total: grandTotal,
      deliveryFee: deliveryFee,
      paymentMethod: paymentMethod === "cod" ? "COD" : "UPI",
      transactionId: paymentMethod === "cod" ? "N/A" : `TXN${Date.now()}`,
      address: {
        full_name: chosenAddressDetails.fullName,
        phone: chosenAddressDetails.phone,
        line1: chosenAddressDetails.address,
        line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "India",
      },
      items: activeCartItems.map((item, index) => ({
        id: item.id || index,
        name: item.name,
        quantity: item.quantity,
        price: item.discount_price || item.price,
        image: item.img || item.image
      }))
    };

    alert(`Order placed successfully for ${chosenAddressDetails.fullName} via ${paymentMethod.toUpperCase()} ✅`);
    
    // Imperative redirection routing data explicitly forward
    navigate("/order", { state: { orderData: orderPayload } });
  };

  return (
    <div className="min-h-screen bg-[#fbfcf9] pb-12 relative text-slate-800 antialiased">
      
      {/* ACTION HEADER BAR */}
      <nav className="h-16 bg-white border-b border-slate-100 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-xs mb-4 sm:mb-6">
        <button 
          onClick={() => navigate(-1)} 
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-green-600 transition"
        >
          <ArrowLeft size={16} /> <span>Return to Store</span>
        </button>
        <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-400 flex items-center gap-1">
          <ShieldCheck size={14} className="text-green-600" /> Secure Checkout
        </span>
      </nav>

      {/* CORE WRAPPER GRID LAYOUT */}
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:grid md:grid-cols-3 gap-6">
        
        {/* PANEL: Live Cart Summary Matrix */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-4 sm:p-6 space-y-4 sm:space-y-6 md:col-span-2">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Your Cart Collection ({activeCartItems.length} items)
          </h2>
          
          <div className="space-y-4 divide-y divide-slate-100">
            {activeCartItems.map((item, idx) => (
              <div key={item.id || idx} className="flex items-center justify-between pt-4 first:pt-0">
                <div className="flex items-center gap-4 min-w-0">
                  <img 
                    src={item.img || item.image} 
                    alt={item.name} 
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50" 
                  />
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-slate-800 text-sm sm:text-base truncate">{item.name}</h3>
                    <p className="text-xs text-slate-400 font-semibold mt-0.5">Qty: {item.quantity}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-slate-900 text-sm sm:text-base">₹{(item.discount_price || item.price) * item.quantity}</p>
                  <p className="text-[10px] text-slate-400 font-medium">₹{item.discount_price || item.price} / unit</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Detailed Invoice Math */}
          <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs sm:text-sm text-slate-600">
            <div className="flex justify-between font-semibold">
              <span>Items Subtotal</span>
              <span className="font-bold text-slate-900">₹{total}</span>
            </div>
            <div className="flex justify-between items-center font-semibold">
              <span className="flex items-center gap-1"><Truck size={13} /> Delivery Handling Fee</span>
              <span className="font-bold text-slate-900">₹{deliveryFee}</span>
            </div>
            <div className="flex justify-between pt-3 text-base sm:text-lg font-black text-slate-900 border-t border-dashed border-slate-200">
              <span>Grand Total</span>
              <span className="text-lg sm:text-xl text-green-600">₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* PANEL: Checkout Operations Panel */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-4 sm:p-6 space-y-5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">Delivery & Payment</h2>

          {/* Address Selection Section */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Select Delivery Address</h3>
              <button 
                onClick={handleOpenAddModal}
                className="inline-flex items-center gap-1 text-xs text-green-600 font-bold hover:text-green-700 transition"
              >
                <Plus size={14} /> Add New
              </button>
            </div>
            
            {addresses.length === 0 ? (
              <div className="border border-dashed border-slate-200 text-center p-6 rounded-xl text-slate-400 text-xs font-semibold">
                No delivery addresses found. Add one to continue checkout.
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`block border p-3.5 rounded-xl cursor-pointer transition-all relative group ${
                      selectedAddress === addr.id 
                        ? "border-green-600 bg-green-50/30 ring-2 ring-green-600/5" 
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="hidden"
                      checked={selectedAddress === addr.id}
                      onChange={() => setSelectedAddress(addr.id)}
                    />
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0 flex-1 pr-12">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-extrabold text-slate-800 text-sm truncate">{addr.fullName}</p>
                          {selectedAddress === addr.id && (
                            <span className="h-2 w-2 rounded-full bg-green-600 ring-4 ring-green-100 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">{addr.phone}</p>
                        <p className="text-xs text-slate-400 font-medium mt-1.5 leading-normal break-words">{addr.address}</p>
                      </div>
                    </div>

                    {/* Action Panel Panel Buttons */}
                    <div className="absolute right-2 top-2 flex items-center gap-0.5 bg-white sm:bg-transparent rounded-lg p-0.5 sm:p-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleOpenEditModal(e, addr)}
                        className="p-1.5 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteAddress(e, addr.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Option Elements */}
          <div className="space-y-3 pt-1">
            <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Payment Method</h3>
            <div className="grid grid-cols-1 gap-2">
              <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                paymentMethod === "cod" ? "border-slate-900 bg-slate-50/80 font-bold" : "border-slate-200 hover:bg-slate-50/40"
              }`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-slate-900 h-4 w-4 shrink-0"
                />
                <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Landmark size={15} className="shrink-0 text-slate-500" /> Cash on Delivery (COD)
                </span>
              </label>

              <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                paymentMethod === "online" ? "border-slate-900 bg-slate-50/80 font-bold" : "border-slate-200 hover:bg-slate-50/40"
              }`}>
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="accent-slate-900 h-4 w-4 shrink-0"
                />
                <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <CreditCard size={15} className="shrink-0 text-slate-500" /> Online Payment (UPI / Card)
                </span>
              </label>
            </div>
          </div>

          {/* Action Trigger Button */}
          <button
            onClick={handlePlaceOrder}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider shadow-md hover:bg-green-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-98 mt-2"
            disabled={!selectedAddress}
          >
            {selectedAddress ? "Place Your Order" : "Select Address to Continue"}
          </button>
        </div>

      </div>

      {/* --- FORM MODAL OVERLAY --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md shadow-xl border border-slate-100 flex flex-col overflow-hidden max-h-[92vh]">
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100">
              <h4 className="text-sm sm:text-base font-black text-slate-900">
                {editingAddressId ? "Modify Address Details" : "Add New Shipping Destination"}
              </h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="p-4 sm:p-5 space-y-4 overflow-y-auto pb-8 sm:pb-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={formFields.fullName}
                  onChange={(e) => setFormFields({ ...formFields, fullName: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-green-600 focus:outline-hidden transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Contact Phone Number</label>
                <input 
                  type="tel" 
                  value={formFields.phone}
                  onChange={(e) => setFormFields({ ...formFields, phone: e.target.value })}
                  placeholder="10 digit mobile number"
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-green-600 focus:outline-hidden transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Complete Address</label>
                <textarea 
                  value={formFields.address}
                  onChange={(e) => setFormFields({ ...formFields, address: e.target.value })}
                  placeholder="House No, Building, Street name, Area, City, State"
                  rows="3"
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-green-600 focus:outline-hidden transition resize-none"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 border border-slate-200 text-slate-600 font-bold text-xs py-3 rounded-xl hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white font-bold text-xs py-3 rounded-xl hover:bg-green-700 shadow-xs transition"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}