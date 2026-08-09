import React, { useState, useEffect } from "react";
import apiClient from "../utils/apiClient"; // Axios instance configured with Auth Token header
import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle,
  Search,
  Calendar,
  Filter,
  X,
  MapPin,
  Download,
  Printer,
  PhoneCall,
  User,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from "lucide-react";

// Helper to normalize DRF image paths to absolute media URLs
const getImageUrl = (item) => {
  if (!item) return null;
  const rawImage =
    item.product_image ||
    item.image ||
    item.product?.image ||
    item.product_details?.image ||
    item.product_details?.images?.[0]?.image;

  if (!rawImage) return null;
  if (rawImage.startsWith("http://") || rawImage.startsWith("https://")) return rawImage;

  const baseURL = apiClient.defaults?.baseURL || "http://127.0.0.1:8000";
  const cleanBase = baseURL.replace(/\/api\/?$/, "").replace(/\/$/, "");
  return `${cleanBase}${rawImage.startsWith("/") ? "" : "/"}${rawImage}`;
};

export default function OrdersReceived() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, processing: 0, shipped: 0, delivered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [paymentFilter, setPaymentFilter] = useState("All Payment Status");

  // Selected order state for side panel
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Status update dropdown state inside side drawer
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchFarmerOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, statsRes] = await Promise.allSettled([
        apiClient.get("seller-orders/"), // Endpoint filtered on Django backend by request.user (Farmer ID)
        apiClient.get("seller-orders/statistics/")
      ]);

      if (ordersRes.status === "fulfilled") {
        const orderData = ordersRes.value.data.results || ordersRes.value.data || [];
        setOrders(orderData);
        if (orderData.length > 0) {
          setSelectedOrder(orderData[0]);
        }
      } else {
        throw ordersRes.reason;
      }

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data);
      }
    } catch (err) {
      console.error("Farmer Orders Fetch Error:", err);
      setError(err.response?.data?.detail || "Failed to load seller sales orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarmerOrders();
  }, []);

  // Filter Logic
  const filteredOrders = orders.filter((order) => {
    const matchesID =
      !searchQuery ||
      order.id?.toString().includes(searchQuery) ||
      `#ORD${order.id}`.toLowerCase().includes(searchQuery.toLowerCase());

    const customerName =
      order.customer_name ||
      order.user?.full_name ||
      order.shipping_address?.full_name ||
      "";

    const matchesCustomer =
      !customerFilter ||
      customerName.toLowerCase().includes(customerFilter.toLowerCase());

    const matchesStatus =
      statusFilter === "All Status" ||
      order.status?.toLowerCase() === statusFilter.toLowerCase();

    const matchesPayment =
      paymentFilter === "All Payment Status" ||
      order.payment_status?.toLowerCase() === paymentFilter.toLowerCase();

    return matchesID && matchesCustomer && matchesStatus && matchesPayment;
  });

  // Handle Order Status update by Farmer
  const handleStatusChange = async (newStatus) => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      await apiClient.patch(`farmer/orders/${selectedOrder.id}/update-status/`, {
        status: newStatus
      });
      
      // Update local state dynamically
      const updatedList = orders.map((ord) =>
        ord.id === selectedOrder.id ? { ...ord, status: newStatus } : ord
      );
      setOrders(updatedList);
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    } catch (err) {
      alert("Failed to update status: " + (err.response?.data?.detail || err.message));
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[600px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 text-rose-700 rounded-2xl max-w-4xl mx-auto my-8 border border-rose-200 flex items-center gap-3">
        <ShieldAlert size={20} />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* MAIN LEFT SECTION: TABLE & FILTERS */}
        <div className={`${selectedOrder ? "lg:col-span-8" : "lg:col-span-12"} space-y-5 transition-all duration-300`}>

          {/* 1. TOP METRIC STATS CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Orders</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.total || orders.length}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">All time orders</p>
              </div>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <ShoppingBag size={18} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.pending || 0}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">New orders</p>
              </div>
              <div className="p-2 bg-amber-50 text-amber-500 rounded-xl">
                <Clock size={18} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Processing</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.processing || 0}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Being prepared</p>
              </div>
              <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                <PackageCheck size={18} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Shipped</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.shipped || 0}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">On the way</p>
              </div>
              <div className="p-2 bg-blue-50 text-blue-500 rounded-xl">
                <Truck size={18} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Delivered</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.delivered || 0}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Completed</p>
              </div>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle size={18} />
              </div>
            </div>
          </div>

          {/* 2. FILTERS & SEARCH CONTROL BAR */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Search Order ID</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Enter Order ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Customer Name</label>
              <input
                type="text"
                placeholder="Filter by customer..."
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Date Range</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Select date range"
                  readOnly
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Order Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
              >
                <option value="All Status">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Payment Status</label>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
              >
                <option value="All Payment Status">All Payment Status</option>
                <option value="paid">Paid</option>
                <option value="cod">COD (Cash on Delivery)</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchQuery("");
                  setCustomerFilter("");
                  setStatusFilter("All Status");
                  setPaymentFilter("All Payment Status");
                }}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 py-1.5 px-3 rounded-xl text-xs font-semibold transition"
              >
                <Filter size={14} />
                Reset Filter
              </button>
            </div>
          </div>

          {/* 3. ORDERS TABLE */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 text-slate-400 border-b border-slate-100 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Order ID</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Your Items (Qty)</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Delivery Status</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-12 text-center text-slate-400 font-medium">
                        No customer sales orders found for your account.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const items = order.items || order.order_items || [];
                      const firstItem = items[0] || {};
                      const customerName =
                        order.customer_name ||
                        order.user?.full_name ||
                        order.shipping_address?.full_name ||
                        "Customer";
                      const customerPhone =
                        order.customer_phone ||
                        order.shipping_address?.phone ||
                        "No phone";

                      const farmerTotalAmount = items.reduce(
                        (sum, i) => sum + (Number(i.price || 0) * Number(i.quantity || 1)),
                        0
                      );

                      const isSelected = selectedOrder?.id === order.id;

                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className={`hover:bg-slate-50/80 transition cursor-pointer ${
                            isSelected ? "bg-slate-50/90 font-medium" : ""
                          }`}
                        >
                          {/* ORDER ID & ITEM COUNT */}
                          <td className="py-4 px-4 font-bold text-slate-800">
                            <div>#ORD{order.id}</div>
                            <div className="text-[10px] text-slate-400 font-normal">
                              {items.length} {items.length === 1 ? "Item" : "Items"}
                            </div>
                          </td>

                          {/* CUSTOMER */}
                          <td className="py-4 px-4">
                            <div className="font-bold text-slate-800">{customerName}</div>
                            <div className="text-[10px] text-slate-400">{customerPhone}</div>
                          </td>

                          {/* DATE */}
                          <td className="py-4 px-4 text-slate-600">
                            <div>
                              {order.created_at
                                ? new Date(order.created_at).toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric"
                                  })
                                : "18 May 2025"}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {order.created_at
                                ? new Date(order.created_at).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                  })
                                : "10:30 AM"}
                            </div>
                          </td>

                          {/* YOUR ITEMS (QTY) */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2.5">
                              {getImageUrl(firstItem) ? (
                                <img
                                  src={getImageUrl(firstItem)}
                                  alt="Product"
                                  className="w-9 h-9 object-cover rounded-xl border border-slate-200"
                                />
                              ) : (
                                <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">
                                  📦
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-slate-800 line-clamp-1">
                                  {firstItem.product_name || firstItem.product?.name || "Product"}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {firstItem.quantity || 1} kg
                                  {items.length > 1 && ` (+${items.length - 1} more)`}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* AMOUNT (Calculated specifically for logged-in Farmer's items) */}
                          <td className="py-4 px-4 font-black text-slate-900">
                            ₹{farmerTotalAmount.toFixed(2)}
                          </td>

                          {/* PAYMENT */}
                          <td className="py-4 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block ${
                                order.payment_status?.toLowerCase() === "paid"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {order.payment_status || "Paid"}
                            </span>
                            <div className="text-[10px] text-slate-400 uppercase mt-0.5">
                              {order.payment_method || "UPI"}
                            </div>
                          </td>

                          {/* STATUS */}
                          <td className="py-4 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize inline-block ${
                                order.status?.toLowerCase() === "confirmed"
                                  ? "bg-blue-50 text-blue-600 border border-blue-100"
                                  : order.status?.toLowerCase() === "processing"
                                  ? "bg-purple-50 text-purple-600 border border-purple-100"
                                  : order.status?.toLowerCase() === "shipped"
                                  ? "bg-indigo-50 text-indigo-600 border border-indigo-100"
                                  : order.status?.toLowerCase() === "delivered"
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                  : "bg-amber-50 text-amber-600 border border-amber-100"
                              }`}
                            >
                              {order.status || "Processing"}
                            </span>
                          </td>

                          {/* DELIVERY STATUS */}
                          <td className="py-4 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize inline-block ${
                                order.status?.toLowerCase() === "delivered"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : order.status?.toLowerCase() === "shipped"
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-amber-50/80 text-amber-600"
                              }`}
                            >
                              {order.status?.toLowerCase() === "delivered"
                                ? "Delivered"
                                : order.status?.toLowerCase() === "shipped"
                                ? "Out for Delivery"
                                : "Preparing"}
                            </span>
                          </td>

                          {/* ACTIONS */}
                          <td className="py-4 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOrder(order);
                                }}
                                className="px-3 py-1 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-lg text-xs font-bold transition"
                              >
                                View
                              </button>
                              <button className="text-slate-400 hover:text-slate-600 p-1">
                                <MoreVertical size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION FOOTER */}
            <div className="p-4 bg-slate-50/40 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <p>Showing 1 to {filteredOrders.length} of {orders.length} orders</p>
              <div className="flex items-center gap-1.5">
                <button className="w-7 h-7 border rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100">
                  <ChevronLeft size={14} />
                </button>
                <button className="w-7 h-7 bg-emerald-700 text-white rounded-lg font-bold">1</button>
                <button className="w-7 h-7 hover:bg-slate-100 rounded-lg font-medium">2</button>
                <button className="w-7 h-7 hover:bg-slate-100 rounded-lg font-medium">3</button>
                <span className="px-1 text-slate-300">...</span>
                <button className="w-7 h-7 hover:bg-slate-100 rounded-lg font-medium">18</button>
                <button className="w-7 h-7 border rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT SIDE PANEL: ORDER DETAILS DRAWER */}
        {selectedOrder && (
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-5 space-y-5 shadow-xs h-fit sticky top-6">
            
            {/* 1. DRAWER HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  Order #ORD{selectedOrder.id}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-600 capitalize">
                  {selectedOrder.status || "Processing"}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-[11px] text-slate-400 font-medium -mt-3">
              Placed on {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString() : "18 May 2025, 10:30 AM"}
            </p>

            {/* 2. CUSTOMER INFORMATION */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <User size={14} className="text-slate-400" />
                <span>Customer Information</span>
              </div>
              <div className="bg-slate-50/60 p-3 rounded-xl text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Name</span>
                  <span className="font-bold text-slate-800">
                    {selectedOrder.customer_name || selectedOrder.user?.full_name || selectedOrder.shipping_address?.full_name || "Amit Sharma"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Phone</span>
                  <span className="font-bold text-slate-800">
                    {selectedOrder.customer_phone || selectedOrder.shipping_address?.phone || "9876543210"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Email</span>
                  <span className="font-bold text-slate-800 truncate max-w-[180px]">
                    {selectedOrder.user?.email || "amit.sharma@email.com"}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. DELIVERY ADDRESS */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin size={14} className="text-slate-400" />
                <span>Delivery Address</span>
              </div>
              <div className="bg-slate-50/60 p-3 rounded-xl text-xs text-slate-600 leading-relaxed">
                {selectedOrder.shipping_address ? (
                  `${selectedOrder.shipping_address.address_line || ''}, ${selectedOrder.shipping_address.taluka || ''}, ${selectedOrder.shipping_address.district || ''}, ${selectedOrder.shipping_address.state || ''} - ${selectedOrder.shipping_address.pincode || ''}`
                ) : (
                  "123, Green Park Society, Kothrud, Pune, Maharashtra - 411038 India"
                )}
              </div>
            </div>

            {/* 4. ORDER ITEMS (YOUR PRODUCTS ONLY) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ShoppingBag size={14} className="text-slate-400" />
                <span>Order Items (Your Products)</span>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {(selectedOrder.items || selectedOrder.order_items || []).map((item, idx) => {
                  const itemTotal = Number(item.price || 0) * Number(item.quantity || 1);
                  return (
                    <div key={idx} className="flex items-center justify-between bg-slate-50/60 p-2.5 rounded-xl text-xs">
                      <div className="flex items-center gap-2.5">
                        {getImageUrl(item) ? (
                          <img
                            src={getImageUrl(item)}
                            alt={item.product_name}
                            className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">📦</div>
                        )}
                        <div>
                          <p className="font-bold text-slate-800">{item.product_name || item.product?.name || "Tomatoes"}</p>
                          <p className="text-[10px] text-slate-400">{item.quantity || 1} kg</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900">₹{itemTotal.toFixed(2)}</p>
                        <p className="text-[10px] text-slate-400">₹{item.price || 130}/kg</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-xs font-extrabold text-slate-900">
                <span>Total (Your Items)</span>
                <span className="text-emerald-600">
                  ₹{(selectedOrder.items || selectedOrder.order_items || [])
                    .reduce((sum, i) => sum + (Number(i.price || 0) * Number(i.quantity || 1)), 0)
                    .toFixed(2)}
                </span>
              </div>
            </div>

            {/* 5. PAYMENT SUMMARY */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-800 block">Payment Summary</span>
              <div className="bg-slate-50/60 p-3 rounded-xl text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Method</span>
                  <span className="font-bold text-slate-800 uppercase">{selectedOrder.payment_method || "UPI"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Payment Status</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded">
                    {selectedOrder.payment_status || "Paid"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction ID</span>
                  <span className="font-mono text-slate-600 text-[11px]">
                    {selectedOrder.transaction_id || "UPI/512345678901"}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 font-bold">
                  <span className="text-slate-800">Paid Amount</span>
                  <span className="text-slate-900">₹{selectedOrder.total_amount || "650.00"}</span>
                </div>
              </div>
            </div>

            {/* 6. ORDER TIMELINE */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-800 block">Order Timeline</span>
              <div className="space-y-2.5 pl-2 text-xs relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                <div className="flex items-center justify-between relative pl-6">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute left-1" />
                  <span className="font-bold text-slate-800">Order Placed</span>
                  <span className="text-[10px] text-slate-400">18 May 2025, 10:30 AM</span>
                </div>
                <div className="flex items-center justify-between relative pl-6">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute left-1" />
                  <span className="font-bold text-slate-800">Confirmed</span>
                  <span className="text-[10px] text-slate-400">18 May 2025, 10:35 AM</span>
                </div>
                <div className="flex items-center justify-between relative pl-6">
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-600 absolute left-1 ring-4 ring-purple-100" />
                  <span className="font-bold text-purple-600">Processing</span>
                  <span className="text-[10px] text-slate-400">18 May 2025, 10:50 AM</span>
                </div>
                <div className="flex items-center justify-between relative pl-6">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-300 absolute left-1" />
                  <span className="text-slate-400">Shipped</span>
                  <span className="text-[10px] text-slate-400">-</span>
                </div>
                <div className="flex items-center justify-between relative pl-6">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-300 absolute left-1" />
                  <span className="text-slate-400">Delivered</span>
                  <span className="text-[10px] text-slate-400">-</span>
                </div>
              </div>
            </div>

            {/* 7. ACTION BUTTONS */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-2 gap-2">
                <select
                  disabled={updatingStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  value={selectedOrder.status || "processing"}
                  className="w-full bg-emerald-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl focus:outline-none transition cursor-pointer"
                >
                  <option value="pending" className="bg-white text-slate-800">Mark Pending</option>
                  <option value="confirmed" className="bg-white text-slate-800">Mark Confirmed</option>
                  <option value="processing" className="bg-white text-slate-800">Mark Processing</option>
                  <option value="shipped" className="bg-white text-slate-800">Mark Shipped</option>
                  <option value="delivered" className="bg-white text-slate-800">Mark Delivered</option>
                </select>

                <button className="flex items-center justify-center gap-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 py-2.5 rounded-xl text-xs font-bold transition">
                  <PhoneCall size={14} />
                  Contact Customer
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button className="flex items-center justify-center gap-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 py-2 rounded-xl text-xs font-bold transition">
                  <Printer size={14} />
                  Print Invoice
                </button>
                <button className="flex items-center justify-center gap-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 py-2 rounded-xl text-xs font-bold transition">
                  <Download size={14} />
                  Download Invoice
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}