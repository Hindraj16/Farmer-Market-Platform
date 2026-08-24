import React, { useState, useEffect } from "react";
import apiClient from "../utils/apiClient";
import {
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  Search,
  Calendar,
  Filter,
  X,
  MapPin,
  Download,
  RotateCcw,
  MoreVertical,
  ChevronRight,
  ChevronLeft
} from "lucide-react";

// 1. Helper to extract the array of order items from any DRF serializer structure
const getOrderItems = (order) => {
  if (!order) return [];

  const rawItems =
    order.items ||
    order.order_items ||
    order.order_items_details ||
    order.products ||
    order.cart_items ||
    order.orderitem_set ||
    [];

  if (typeof rawItems === "string") {
    try {
      return JSON.parse(rawItems);
    } catch (e) {
      return [];
    }
  }

  return Array.isArray(rawItems) ? rawItems : [];
};

// 2. Helper to extract product name safely
const getProductName = (item) => {
  if (!item) return "Product";
  if (typeof item === "string") return item;

  return (
    item.product_name ||
    item.name ||
    item.title ||
    item.product?.name ||
    item.product?.title ||
    item.product_details?.name ||
    item.product_details?.title ||
    (item.product && typeof item.product === "object" ? item.product.name : null) ||
    `Product #${item.product || item.id || ""}`
  );
};

// 3. Helper to extract image URL safely and construct standard base URL
const getImageUrl = (item) => {
  if (!item) return null;

  let rawImage =
    item.product_image ||
    item.image ||
    item.product_image_url ||
    item.product?.image ||
    item.product?.product_image ||
    item.product_details?.image ||
    item.product_details?.images?.[0]?.image ||
    item.product_details?.images?.[0] ||
    (item.images && item.images[0]?.image) ||
    (typeof item.product === "string" && item.product.startsWith("http") ? item.product : null);

  if (!rawImage) return null;

  if (typeof rawImage === "string" && (rawImage.startsWith("http://") || rawImage.startsWith("https://"))) {
    return rawImage;
  }

  const baseURL = apiClient.defaults?.baseURL || "http://127.0.0.1:8000";
  const cleanBase = baseURL.replace(/\/api\/?$/, "").replace(/\/$/, "");
  return `${cleanBase}${rawImage.startsWith("/") ? "" : "/"}${rawImage}`;
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total_purchases: 0, pending: 0, shipped: 0, delivered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState("All Orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [paymentFilter, setPaymentFilter] = useState("All Payments");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrderData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, statsRes] = await Promise.allSettled([
        apiClient.get("orders/"),
        apiClient.get("orders/statistics/")
      ]);

      if (ordersRes.status === "fulfilled") {
        const orderData = ordersRes.value.data.results || ordersRes.value.data || [];
        setOrders(orderData);
        if (orderData.length > 0) setSelectedOrder(orderData[0]);
      } else {
        console.error("Orders fetch failed:", ordersRes.reason);
      }

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data);
      } else {
        console.warn("Stats fetch failed, using fallback calculations.");
      }
    } catch (err) {
      console.error("Order fetch error:", err);
      setError(err.response?.data?.detail || "Failed to fetch purchase history.");
    } finally { // Fixed typo here (was fontFinally)
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id?.toString().includes(searchQuery) ||
      `ORD${order.id}`.toLowerCase().includes(searchQuery.toLowerCase());

    const statusMatch =
      activeTab === "All Orders"
        ? statusFilter === "All Status" || order.status?.toLowerCase() === statusFilter.toLowerCase()
        : order.status?.toLowerCase() === activeTab.toLowerCase();

    const paymentMatch =
      paymentFilter === "All Payments" ||
      order.payment_method?.toLowerCase() === paymentFilter.toLowerCase();

    return matchesSearch && statusMatch && paymentMatch;
  });

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === "delivered") {
      return <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-700">Delivered</span>;
    }
    if (s === "shipped") {
      return <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-700">Shipped</span>;
    }
    if (s === "pending") {
      return <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-100 text-amber-700">Pending</span>;
    }
    if (s === "cancelled") {
      return <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-100 text-rose-700">Cancelled</span>;
    }
    return <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">{status || "Pending"}</span>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[500px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-rose-50 text-rose-600 rounded-lg max-w-4xl mx-auto my-6 border border-rose-200">
        {error}
      </div>
    );
  }

  const selectedItems = selectedOrder ? getOrderItems(selectedOrder) : [];

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6 text-slate-800">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: STATS + FILTERS + TABLE */}
        <div className={`${selectedOrder ? "lg:col-span-8" : "lg:col-span-12"} space-y-6 transition-all`}>
          
          {/* STATS CARDS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
              <div>
                <p className="text-xs font-medium text-slate-500">Total Orders</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.total_purchases || orders.length}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">All time orders</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <ShoppingBag size={22} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
              <div>
                <p className="text-xs font-medium text-slate-500">Pending</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.pending || 0}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Waiting for delivery</p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                <Clock size={22} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
              <div>
                <p className="text-xs font-medium text-slate-500">Shipped</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.shipped || 0}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">On the way</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
                <Truck size={22} />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
              <div>
                <p className="text-xs font-medium text-slate-500">Delivered</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.delivered || 0}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Successfully delivered</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle size={22} />
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="flex border-b border-slate-200 space-x-6 text-xs font-bold text-slate-500 pt-2">
            {["All Orders", "Pending", "Shipped", "Delivered", "Cancelled"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 relative transition-all ${
                  activeTab === tab ? "text-emerald-600 font-extrabold border-b-2 border-emerald-600" : "hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* FILTER AND SEARCH CONTROLS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-center">
            {/* SEARCH */}
            <div className="md:col-span-2 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* DATE RANGE */}
            <div className="relative">
              <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Select date range"
                readOnly
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-600 cursor-pointer"
              />
            </div>

            {/* STATUS FILTER */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full py-2 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-medium outline-none"
              >
                <option value="All Status">All Status</option>
                <option value="pending">Pending</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* PAYMENT FILTER & FILTER BUTTON */}
            <div className="flex gap-2">
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full py-2 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-medium outline-none"
              >
                <option value="All Payments">All Payments</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cod">COD</option>
              </select>

              <button className="p-2 border border-slate-200 bg-white rounded-lg text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5 text-xs font-medium">
                <Filter size={15} /> Filter
              </button>
            </div>
          </div>

          {/* MAIN ORDERS TABLE */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Order Details</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const items = getOrderItems(order);
                      const firstItemImg = getImageUrl(items[0]);

                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                            selectedOrder?.id === order.id ? "bg-slate-50/80" : ""
                          }`}
                        >
                          {/* ORDER DETAILS */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                                {firstItemImg ? (
                                  <img src={firstItemImg} alt="Product" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-base">📦</span>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800">Order #ORD{order.id}</p>
                                <p className="text-[11px] text-slate-400 font-medium">
                                  {items.length} {items.length === 1 ? "Item" : "Items"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* DATE */}
                          <td className="py-4 px-4 text-slate-600 font-medium">
                            <p className="font-semibold text-slate-800">
                              {order.created_at
                                ? new Date(order.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                                : "N/A"}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {order.created_at
                                ? new Date(order.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
                                : ""}
                            </p>
                          </td>

                          {/* AMOUNT */}
                          <td className="py-4 px-4 font-bold text-slate-900">
                            ₹{Number(order.total_amount || order.subtotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </td>

                          {/* PAYMENT */}
                          <td className="py-4 px-4">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded uppercase">
                              Paid
                            </span>
                            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                              {order.payment_method || "UPI"}
                            </p>
                          </td>

                          {/* STATUS */}
                          <td className="py-4 px-4">
                            {getStatusBadge(order.status)}
                            <p className="text-[10px] text-slate-400 font-medium mt-1">
                              {order.status?.toLowerCase() === "delivered" ? "13 May 2025" : "Expected soon"}
                            </p>
                          </td>

                          {/* ACTIONS */}
                          <td className="py-4 px-4 text-center">
                            <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="px-3 py-1.5 border border-emerald-500 text-emerald-600 hover:bg-emerald-50 rounded-lg text-xs font-semibold transition"
                              >
                                View Details
                              </button>
                              <button className="p-1 text-slate-400 hover:text-slate-600">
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
            <div className="py-3 px-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
              <span>Showing 1 to {filteredOrders.length} of {orders.length} orders</span>
              <div className="flex items-center gap-1">
                <button className="w-7 h-7 flex items-center justify-center bg-emerald-600 text-white rounded font-bold">1</button>
                <button className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-50">2</button>
                <button className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-50">3</button>
                <span className="px-1">...</span>
                <button className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-50">5</button>
                <button className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-50 text-slate-400">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: SELECTED ORDER DETAILS PANEL */}
        {selectedOrder && (
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-5 sticky top-6">
            
            {/* SIDEBAR HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Order #ORD{selectedOrder.id}
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* STATUS BADGE AND DATE */}
            <div className="flex items-center gap-2">
              {getStatusBadge(selectedOrder.status)}
              <span className="text-xs text-slate-400 font-medium">
                on {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "13 May 2025"}
              </span>
            </div>

            {/* DELIVERY ADDRESS */}
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <MapPin size={14} className="text-slate-500" />
                <span>Delivery Address</span>
              </div>
              <div className="pl-5 text-slate-600 space-y-0.5">
                <p className="font-semibold text-slate-800">
                  {selectedOrder.shipping_address?.full_name || selectedOrder.customer_name || "Rahul Patil"}
                </p>
                <p className="text-slate-500">
                  {selectedOrder.shipping_address?.address || "At Post - Kothrud, Near Karve Nagar,"}
                </p>
                <p className="text-slate-500">
                  {selectedOrder.shipping_address?.city || "Pune, Maharashtra - 411038"}
                </p>
                <p className="text-slate-500">
                  Phone: {selectedOrder.shipping_address?.phone || selectedOrder.customer_phone || "9876543210"}
                </p>
              </div>
            </div>

            {/* ORDER ITEMS LIST */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Order Items</h4>
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {selectedItems.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No item breakdown available.</p>
                ) : (
                  selectedItems.map((item, idx) => {
                    const imgUrl = getImageUrl(item);
                    return (
                      <div key={idx} className="flex items-center justify-between text-xs border-b border-slate-50 pb-2.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-100 shrink-0">
                            {imgUrl ? (
                              <img src={imgUrl} alt="Item" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs">📦</div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{getProductName(item)}</p>
                            <p className="text-[11px] text-slate-400">{item.unit || "1 kg"}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">₹{item.price || "40.00"}</p>
                          <p className="text-[11px] text-slate-400">Qty: {item.quantity || 1}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* BILLING BREAKDOWN */}
            <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800">
                  ₹{Number(selectedOrder.subtotal || selectedOrder.total_amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-semibold text-slate-800">₹40.00</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Discount</span>
                <span className="font-semibold">- ₹50.00</span>
              </div>

              <div className="border-t border-slate-100 pt-3 flex justify-between items-center font-bold text-sm text-slate-900">
                <span>Total Amount</span>
                <span className="text-base text-slate-900">
                  ₹{Number(selectedOrder.total_amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* SIDEBAR ACTION BUTTONS */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button className="flex items-center justify-center gap-1.5 py-2.5 px-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition">
                <Download size={14} /> Download Invoice
              </button>
              <button className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-xs">
                <ShoppingBag size={14} /> Order Again
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}