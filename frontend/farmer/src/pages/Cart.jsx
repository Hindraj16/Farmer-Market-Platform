import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import apiClient from "../utils/apiClient";
import { 
  ArrowLeft, ShieldCheck, CreditCard, Landmark, 
  Pencil, Trash2, Plus, X, ShoppingBag, History, Calendar,
  Leaf, Box, AlertTriangle, Tag, CheckCircle2, AlertCircle, Loader2
} from "lucide-react";

export default function Cart() {
  const location = useLocation();
  const navigate = useNavigate();

  // --- API & DATA STATES ---
  const [activeCartItems, setActiveCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  
  const [historyOrders, setHistoryOrders] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  // --- MODAL & FORM STATES ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null); 
  const [formFields, setFormFields] = useState({ 
    fullName: "", 
    phone: "", 
    addressLine: "",
    taluka: "",
    district: "",
    state: "",
    pincode: ""
  });

  // --- FEATURE STATES ---
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [packagingOption, setPackagingOption] = useState("eco");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // --- TOAST NOTIFICATION SYSTEM ---
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 4000);
  };

  // --- FETCH ACTIVE CART (using apiClient) ---
  const fetchActiveCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const res = await apiClient.get('/cart/');
      const data = res.data;

      let items = [];
      if (Array.isArray(data)) {
        items = data;
      } else if (data && typeof data === "object") {
        items = data.items || data.cart_items || data.cartitem_set || data.results || [];
      }

      setActiveCartItems(items);
    } catch (_err) {
      console.error("Cart sync error:", _err.response?.data || _err.message);
      // Fallback to local storage on network/server failure
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      setActiveCartItems(localCart);
    } finally {
      setCartLoading(false);
    }
  }, []);


  // --- QUANTITY UPDATE (+ / -) (using apiClient) ---
  const handleUpdateQuantity = async (cartItemId, productId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;

    // Optimistic UI update
    setActiveCartItems(prev =>
      prev.map(item => item.id === cartItemId ? { ...item, quantity: newQty } : item)
    );

    try {
      await apiClient.post('/cart/add_item/', {
        product_id: productId,
        quantity: delta
      });
    } catch (err) {
      console.error("Failed updating quantity:", err.response?.data || err.message);
      // Re-sync with backend if optimistic update failed
      fetchActiveCart();
    }
  };


  // --- DELETE ITEM FROM CART (using apiClient) ---
  const handleDeleteCartItem = async (cartItemId, productId) => {
    // Optimistic UI and Local Storage update
    setActiveCartItems(prev => prev.filter(item => item.id !== cartItemId));

    const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
    localStorage.setItem("cart", JSON.stringify(localCart.filter(item => item.id !== cartItemId)));

    try {
      await apiClient.post('/cart/remove_item/', {
        product_id: productId
      });
    } catch (err) {
      console.error("Failed removing item:", err.response?.data || err.message);
      // Re-sync with backend on failure
      fetchActiveCart();
    }
  };


  // --- FETCH ADDRESSES (using apiClient) ---
  const loadAddresses = useCallback(async () => {
    try {
      const res = await apiClient.get('/address/');
      const data = res.data;

      const addressList = Array.isArray(data) ? data : (data.results || []);

      const normalized = addressList.map(addr => ({
        id: addr.id,
        fullName: addr.full_name || "",
        phone: addr.phone || "",
        address: [addr.address_line, addr.taluka, addr.district, addr.state]
          .filter(Boolean)
          .join(", ") + (addr.pincode ? ` - ${addr.pincode}` : ""),
        addressLine: addr.address_line || "",
        taluka: addr.taluka || "",
        district: addr.district || "",
        state: addr.state || "",
        pincode: addr.pincode || ""
      }));

      setAddresses(normalized);

      // Keep selected address active if still present, otherwise select the first available
      if (normalized.length > 0) {
        setSelectedAddress(prev => normalized.some(a => a.id === prev) ? prev : normalized[0].id);
      } else {
        setSelectedAddress(null);
      }
    } catch (err) {
      console.error("Address error:", err.response?.data || err.message);
    }
  }, []);

  const loadOrderHistory = useCallback(async () => {
  setHistoryLoading(true);
  try {
    const res = await apiClient.get('/orders/');
    const data = res.data;
    const rawOrders = Array.isArray(data) ? data : (data.results || []);
    const formattedOrders = rawOrders.map(order => ({
      ...order,
      items: (order.items || []).map(item => ({
        ...item,
        product: { 
          ...item.product,
          name: item.product_name || item.product?.name || "Product" 
        }
      }))
    }));
    setHistoryOrders(formattedOrders);
  } catch (err) {
    console.error("Order history error:", err.response?.data || err.message);
  } finally {
    setHistoryLoading(false);
  }
}, []);

  useEffect(() => {
    fetchActiveCart();
    loadAddresses();
    loadOrderHistory();
  }, [fetchActiveCart, loadAddresses, loadOrderHistory]);

  // --- ADDRESS MODAL CONTROLS ---
  const handleOpenAddModal = () => {
    setEditingAddressId(null);
    setFormFields({ fullName: "", phone: "", addressLine: "", taluka: "", district: "", state: "", pincode: "" });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, addr) => {
    e.stopPropagation(); 
    setEditingAddressId(addr.id); 
    setFormFields({ 
      fullName: addr.fullName, phone: addr.phone, addressLine: addr.addressLine, 
      taluka: addr.taluka, district: addr.district, state: addr.state, pincode: addr.pincode 
    });
    setIsModalOpen(true);
  };   

  const handleDeleteAddress = async (e, addrObj) => {
    e.stopPropagation(); 
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      // 1. Send DELETE request via apiClient with relative URL
      await apiClient.delete(`/address/${addrObj.id}/`);

      // 2. Axios automatically resolves for 200/204 status codes
      showToast("Address removed successfully", "success");

      // 3. Reset selection if deleted address was currently selected
      if (
        selectedAddress === addrObj.id || 
        (typeof selectedAddress === 'object' && selectedAddress?.id === addrObj.id)
      ) {
        setSelectedAddress(null);
      }

      // 4. Refresh address list
      await loadAddresses();

    } catch (err) {
      console.error("Delete address error:", err.response?.data || err.message);
      const errorMessage = err.response?.data?.detail || "Failed to delete address";
      showToast(errorMessage, "error");
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        full_name: formFields.fullName,
        phone: formFields.phone,
        address_line: formFields.addressLine,
        taluka: formFields.taluka,
        district: formFields.district,
        state: formFields.state,
        pincode: formFields.pincode
      };

      // 1. Determine endpoint and HTTP method dynamically
      const endpoint = editingAddressId 
        ? `/address/${editingAddressId}/` 
        : '/address/';

      // 2. Make API call using apiClient
      const res = editingAddressId 
        ? await apiClient.patch(endpoint, payload)
        : await apiClient.post(endpoint, payload);

      // 3. Handle success feedback and UI state updates
      showToast(`Address ${editingAddressId ? "updated" : "added"} successfully!`, "success");
      
      await loadAddresses(); 
      setIsModalOpen(false);
      setEditingAddressId(null);

    } catch (err) {
      console.error("Save address error:", err.response?.data || err.message);
      
      // Extract DRF field validation errors if available
      const serverErrors = err.response?.data;
      let errorMessage = "Failed to save address";

      if (serverErrors && typeof serverErrors === 'object') {
        errorMessage = Object.entries(serverErrors)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join(' | ');
      } else if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      }

      showToast(errorMessage, "error");
    }
  };

  // --- COUPON HANDLER ---
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === "FARM10") {
      setDiscountPercent(10);
      setCouponApplied(true);
      showToast("Coupon FARM10 applied! 10% discount added.", "success");
    } else if (couponCode.trim().toUpperCase() === "FRESH20") {
      setDiscountPercent(20);
      setCouponApplied(true);
      showToast("Coupon FRESH20 applied! 20% discount added.", "success");
    } else {
      showToast("Invalid promo code. Try FARM10 or FRESH20.", "error");
    }
  };

  // --- ORDER CALCULATIONS ---
  const itemsSubtotal = activeCartItems.reduce((acc, item) => {
    const prod = typeof item.product === "object" ? item.product : item;
    const price = prod?.discount_price || prod?.price || item.price || 0;
    return acc + (Number(price) * Number(item.quantity || 1));
  }, 0);

  const deliveryFee = activeCartItems.length > 0 ? 30 : 0;
  const packagingFee = packagingOption === "thermal" ? 15 : 0; 
  const discountAmount = (itemsSubtotal * discountPercent) / 100;
  const grandTotal = Math.max(0, itemsSubtotal + deliveryFee + packagingFee - discountAmount);


  const handlePlaceOrder = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!selectedAddress) {
      showToast("Please select a delivery address first.", "error");
      return;
    }

    setIsSubmittingOrder(true);
    try {
      const payload = {
        address: selectedAddress,
        payment_method: paymentMethod ? paymentMethod.toUpperCase() : "COD", 
        total_amount: grandTotal,
        delivery_instructions: deliveryNotes || null,
        packaging_style: packagingOption,
        discount_applied: discountAmount
      };

      const res = await apiClient.post('/orders/', payload);
      showToast("Order placed successfully! Redirecting...", "success");

      setTimeout(() => {
        navigate("/orders", { replace: true });
      }, 1500);

    } catch (err) {
      console.error("Place Order Error Details:", err.response?.data || err.message);
      showToast("Failed to place order.", "error");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-700 font-sans antialiased relative">
      <div className="w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 xl:grid-cols-3 gap-8 pt-6">
        {/* LEFT COLUMN: ACTIVE CART & HISTORY */}
        <div className="xl:col-span-2 space-y-8">
          {/* ACTIVE CART */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Active Checkout Cart</h2>
                <p className="text-xs text-slate-400 font-medium">Items ready for purchase</p>
              </div>
            </div>

            {cartLoading ? (
              <div className="flex items-center justify-center py-10 gap-2 text-xs font-bold text-slate-400">
                <Loader2 size={16} className="animate-spin text-emerald-600" />
                <span>Loading cart...</span>
              </div>
            ) : activeCartItems.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <p className="text-sm text-slate-400 font-semibold">Your cart is empty</p>
                <button
                  onClick={() => navigate("/")}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
                >
                  Explore Farm Products
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4 divide-y divide-slate-100">
                  {activeCartItems.map((item, idx) => {
                    const prod = typeof item.product === "object" ? item.product : item;
                    const productId = prod?.id || item.product_id || item.product;
                    const unitPrice = Number(prod?.discount_price || prod?.price || item.price || 0);
                    const calculatedLineCost = unitPrice * (item.quantity || 1);

                    return (
                      <div key={item.id || idx} className="flex items-center justify-between pt-4 first:pt-0">
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={prod?.image || "/placeholder.png"}
                            alt={prod?.name || "Product"}
                            className="w-14 h-14 rounded-xl object-cover border shrink-0 bg-slate-50"
                          />
                          <div>
                            <h3 className="font-extrabold text-slate-800 text-sm truncate">{prod?.name || "Product"}</h3>
                            <p className="text-xs text-slate-400 font-bold">₹{unitPrice} / item</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, productId, item.quantity, -1)}
                              disabled={item.quantity <= 1}
                              className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 disabled:opacity-30 font-bold text-xs"
                            >
                              -
                            </button>
                            <span className="px-3 text-xs font-black text-slate-800">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, productId, item.quantity, 1)}
                              className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 font-bold text-xs"
                            >
                              +
                            </button>
                          </div>

                          <p className="font-black text-slate-900 text-sm w-16 text-right">₹{calculatedLineCost}</p>

                          <button
                            type="button"
                            onClick={() => handleDeleteCartItem(item.id, productId)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* COUPON CODE FIELD */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                  <div className="relative flex-1">
                    <Tag size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter promo code (e.g. FARM10)"
                      className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 uppercase font-bold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition"
                  >
                    Apply
                  </button>
                </form>

                {/* COST BREAKDOWN */}
                <div className="border-t border-slate-100 pt-4 space-y-2 text-xs font-semibold text-slate-600 bg-slate-50/60 p-4 rounded-xl border">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal</span>
                    <span className="font-bold text-slate-900">₹{itemsSubtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Delivery Charges</span>
                    <span className="font-bold text-slate-900">₹{deliveryFee}</span>
                  </div>
                  {packagingFee > 0 && (
                    <div className="flex justify-between text-blue-600">
                      <span>Thermal Packaging</span>
                      <span className="font-bold">+₹{packagingFee}</span>
                    </div>
                  )}
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Promo Discount ({discountPercent}%)</span>
                      <span>-₹{discountAmount.toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 text-base font-black text-slate-900 border-t border-dashed border-slate-200">
                    <span>Grand Total</span>
                    <span className="text-emerald-600">₹{grandTotal.toFixed(0)}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* PACKAGING PREFERENCE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Packaging Preference</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                onClick={() => setPackagingOption("eco")}
                className={`border p-4 rounded-xl cursor-pointer block relative transition-all ${
                  packagingOption === "eco"
                    ? "border-emerald-600 bg-emerald-50/20 ring-2 ring-emerald-600/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs flex items-start gap-3">
                  <div
                    className={`p-1.5 rounded-lg border ${
                      packagingOption === "eco" ? "bg-emerald-600 text-white" : "bg-white text-slate-500"
                    }`}
                  >
                    <Leaf size={14} />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-800 mb-0.5">Eco Wrap</p>
                    <p className="font-medium text-slate-400">Biodegradable mesh bags (Free)</p>
                  </div>
                </div>
              </label>

              <label
                onClick={() => setPackagingOption("thermal")}
                className={`border p-4 rounded-xl cursor-pointer block relative transition-all ${
                  packagingOption === "thermal"
                    ? "border-emerald-600 bg-emerald-50/20 ring-2 ring-emerald-600/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs flex items-start gap-3">
                  <div
                    className={`p-1.5 rounded-lg border ${
                      packagingOption === "thermal" ? "bg-emerald-600 text-white" : "bg-white text-slate-500"
                    }`}
                  >
                    <Box size={14} />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-800 mb-0.5">Thermal Shield</p>
                    <p className="font-medium text-slate-400">Insulated protection (+₹15)</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* PAST ORDERS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <History size={18} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Order History</h2>
                <p className="text-xs text-slate-400 font-medium">Your past farm purchases</p>
              </div>
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-6 gap-2 text-xs font-bold text-slate-400">
                <Loader2 size={16} className="animate-spin text-blue-600" />
                <span>Syncing order history...</span>
              </div>
            ) : historyOrders.length === 0 ? (
              <div className="text-center py-6 text-xs font-medium text-slate-400">No previous orders found.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
                {historyOrders.map((order, index) => (
                  <div
                    key={order.id || index}
                    className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-3 flex flex-col justify-between text-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-slate-700 bg-white border px-2 py-0.5 rounded-md text-[11px] font-black">
                          Order #{order.id}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black tracking-wider ${
                            order.status === "delivered"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {order.status || "Completed"}
                        </span>
                      </div>
                      <div className="text-slate-400 flex items-center gap-1 font-bold">
                        <Calendar size={12} /> {order.created_at ? new Date(order.created_at).toLocaleDateString() : "N/A"}
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-100 space-y-1 font-medium text-slate-600">
                        {(order.items || []).map((it, itIdx) => (
                          <div key={itIdx} className="flex justify-between gap-2">
                            <span className="truncate max-w-[140px]">{it.product?.name || "Product"}</span>
                            <span className="shrink-0 text-slate-400 text-[11px]">Qty: {it.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-200/60 font-black text-slate-800">
                      <span>Total Paid</span>
                      <span className="text-emerald-600 text-sm">₹{order.total_amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: ADDRESS & PAYMENT */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 h-fit shadow-xs">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Delivery & Payment</h2>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Select Address</h3>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="text-emerald-600 hover:text-emerald-700 font-bold text-xs flex items-center gap-1"
              >
                <Plus size={14} /> Add Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="border border-dashed text-center p-6 rounded-xl text-slate-400 text-xs font-semibold">
                No delivery address saved. Click 'Add Address' to proceed.
              </div>
            ) : (
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {addresses.map((addr) => {
                  const isSelected = selectedAddress === addr.id;

                  const formattedAddress = [
                    addr.address_line || addr.addressLine,
                    addr.taluka,
                    addr.district,
                    addr.state,
                    addr.pincode ? `PIN - ${addr.pincode}` : null,
                  ]
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <label
                      key={addr.id}
                      className={`block border p-4 rounded-xl cursor-pointer transition-all relative group ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/20 ring-2 ring-emerald-600/5"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        className="hidden"
                        checked={isSelected}
                        onChange={() => setSelectedAddress(addr.id)}
                      />

                      <div className="pr-8 break-words text-xs">
                        <p className="font-extrabold text-slate-800 mb-0.5">
                          {addr.full_name || addr.fullName || "Name Not Stated"}
                        </p>
                        <p className="font-bold text-slate-400 mb-1">{addr.phone || "No phone provided"}</p>
                        <p className="text-slate-500 leading-normal font-medium">
                          {formattedAddress || "No detail address provided"}
                        </p>
                      </div>

                      <div className="absolute right-2 top-2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => handleOpenEditModal(e, addr)}
                          className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteAddress(e, addr)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Delivery Instructions</h3>
            <textarea
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="e.g. Call before delivery, drop at gate..."
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 resize-none h-20 focus:outline-none focus:border-emerald-600 transition"
              maxLength={250}
            />
          </div>

          <div className="flex items-start gap-2 p-3 bg-amber-50/60 border border-amber-100 rounded-xl text-[11px]">
            <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
            <p className="text-amber-700 font-medium leading-normal">
              Farm produce is harvested fresh daily. Dispatch timelines depend on farm weather conditions.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">Payment Option</h3>
            <div className="grid grid-cols-1 gap-2">
              <label
                className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer ${
                  paymentMethod === "cod" ? "border-slate-900 bg-slate-50 font-bold" : "border-slate-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-slate-900 h-4 w-4"
                />
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Landmark size={14} /> Cash on Delivery (COD)
                </span>
              </label>
              <label
                className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer ${
                  paymentMethod === "online" ? "border-slate-900 bg-slate-50 font-bold" : "border-slate-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="accent-slate-900 h-4 w-4"
                />
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <CreditCard size={14} /> Online Payment
                </span>
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={!selectedAddress || activeCartItems.length === 0 || isSubmittingOrder}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider shadow-xs hover:bg-emerald-700 transition disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSubmittingOrder ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Processing Order...</span>
              </>
            ) : !selectedAddress ? (
              "Select Delivery Address"
            ) : (
              "Place Order Securely"
            )}
          </button>
        </div>
      </div>

      {/* ADDRESS MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h4 className="text-sm font-black text-slate-900">
                {editingAddressId ? "Edit Address" : "New Delivery Address"}
              </h4>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formFields.fullName}
                  onChange={(e) => setFormFields((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formFields.phone}
                  onChange={(e) => setFormFields((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Address Line</label>
                <input
                  type="text"
                  value={formFields.addressLine}
                  onChange={(e) => setFormFields((p) => ({ ...p, addressLine: e.target.value }))}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                  placeholder="Flat No, House/Street Name"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Taluka / City</label>
                  <input
                    type="text"
                    value={formFields.taluka}
                    onChange={(e) => setFormFields((p) => ({ ...p, taluka: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">District</label>
                  <input
                    type="text"
                    value={formFields.district}
                    onChange={(e) => setFormFields((p) => ({ ...p, district: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">State</label>
                  <input
                    type="text"
                    value={formFields.state}
                    onChange={(e) => setFormFields((p) => ({ ...p, state: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Pincode</label>
                  <input
                    type="text"
                    value={formFields.pincode}
                    onChange={(e) => setFormFields((p) => ({ ...p, pincode: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 text-white hover:bg-emerald-700 transition"
                >
                  {editingAddressId ? "Save Changes" : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}