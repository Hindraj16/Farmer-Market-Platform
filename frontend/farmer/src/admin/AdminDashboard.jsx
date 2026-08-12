import { useState, useEffect, useCallback, useMemo } from "react";
import { getAccessToken } from "../utils/auth";
import { API_BASE } from "../utils/apiClient"; 
import { 
  Users, UserCheck, Truck, ShoppingBag, Info, Layers, 
  FileText, ShoppingCart, Activity, CreditCard, MapPin, 
  Heart, Star, Bell, ShieldCheck, Search, Filter, Plus, Edit, Trash2, Menu, X, ArrowLeft 
} from "lucide-react";

function AdminDashboard() {
  const sidebarItems = useMemo(() => [
    { id: "users", name: "Users", icon: <Users size={16} />, category: "Core App Data" },
    { id: "farmer_profiles", name: "Farmer Profiles", icon: <UserCheck size={16} />, category: "Core App Data" },
    { id: "consumer_profiles", name: "Consumer Profiles", icon: <Users size={16} />, category: "Core App Data" },
    { id: "delivery_persons", name: "Delivery Persons", icon: <Truck size={16} />, category: "Core App Data" },
    
    { id: "products", name: "Products", icon: <ShoppingBag size={16} />, category: "Marketplace" },
    { id: "product_details", name: "Product Details", icon: <Info size={16} />, category: "Marketplace" },
    { id: "categories", name: "Categories", icon: <Layers size={16} />, category: "Marketplace" },
    
    { id: "order", name: "Orders", icon: <FileText size={16} />, category: "Sales & Logistics" },
    { id: "order-items", name: "Order Items", icon: <ShoppingCart size={16} />, category: "Sales & Logistics" },
    { id: "delivery_status", name: "Delivery Statuses", icon: <Activity size={16} />, category: "Sales & Logistics" },
    { id: "payments", name: "Payments", icon: <CreditCard size={16} />, category: "Sales & Logistics" },
    
    { id: "carts", name: "Carts", icon: <ShoppingCart size={16} />, category: "User Relations" },
    { id: "cart_items", name: "Cart Items", icon: <ShoppingCart size={16} />, category: "User Relations" },
    { id: "addresses", name: "Addresses", icon: <MapPin size={16} />, category: "User Relations" },
    { id: "wishlists", name: "Wishlists", icon: <Heart size={16} />, category: "User Relations" },
    { id: "reviews", name: "Reviews", icon: <Star size={16} />, category: "User Relations" },
    { id: "notifications", name: "Notifications", icon: <Bell size={16} />, category: "User Relations" },
    
    { id: "groups", name: "Groups (Auth)", icon: <ShieldCheck size={16} />, category: "Authentication" },
  ], []);

  const [activeTab, setActiveTab] = useState("users");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // FILTER CONFIGURATION STATES
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");

  // RECORD MODAL EDIT & CREATE STATES
  const [editingRecord, setEditingRecord] = useState(null); 
  const [editFormData, setEditFormData] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createFormData, setCreateFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Get latest authentication token
  const getValidToken = useCallback(() => {
    const token = getAccessToken();
    return token ? token.trim().replace(/^"|"$/g, "") : "";
  }, []);

  const getEndpoint = useCallback((tab) => {
    switch (tab) {
      case "users": return "user"; // or "users" depending on your urls.py
      case "farmer_profiles":
      case "consumer_profiles": return "userprofiles"; 
      case "delivery_persons": return "user"; 
      case "products":
      case "product_details": return "products"; 
      case "categories": return "categories";
      case "order": return "order"; // 👈 Explicitly check if plural "orders" matches your Django router
      case "order-items": return "order-items"; // Django default slugifies model names with hyphens
      case "delivery_status": return "deliverystatuses";
      case "payments": return "payments";
      case "carts": return "carts"; 
      case "cart_items": return "cart-items";
      case "addresses": return "addresses";
      case "wishlists": return "wishlists";
      case "reviews": return "reviews";
      case "notifications": return "notifications";
      case "groups": return "groups";
      default: return tab; 
    }
  }, []);

  // Helper function to build safe URLs without trailing slash conflicts
  const buildUrl = useCallback((endpoint, id = null) => {
    const cleanBase = (API_BASE || "").replace(/\/+$/, "");
    const cleanEndpoint = endpoint.replace(/^\/+|\/+$/g, "");
    return id ? `${cleanBase}/${cleanEndpoint}/${id}/` : `${cleanBase}/${cleanEndpoint}/`;
  }, []);

  // Memoized stable backend fetching function 
  const fetchDatabaseData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    setSelectedRecord(null); 
    
    const modelEndpoint = getEndpoint(activeTab);
    const token = getValidToken();

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch(buildUrl(modelEndpoint), {
        method: "GET",
        headers: headers
      });

      if (response.status === 401) {
        throw new Error("Unauthorized: Access token is expired or missing. Please log back in.");
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || `Server status code: ${response.status}`);
      }

      const data = await response.json();
      setTableData(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("API Fetch Error:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, getEndpoint, getValidToken, buildUrl]);

  useEffect(() => {
    fetchDatabaseData();
    setRoleFilter("all");
    setStaffFilter("all");
    setActiveFilter("all");
    setIsFilterMenuOpen(false);
  }, [fetchDatabaseData]);

  const categories = useMemo(() => [...new Set(sidebarItems.map(item => item.category))], [sidebarItems]);

  // SEARCH & FILTERS EVALUATION
  const filteredData = useMemo(() => {
    return tableData.filter((item) => {
      if (!item) return false;

      const valuesString = Object.values(item)
        .map((value) => {
          if (value === null || value === undefined) return "";
          if (typeof value === "object") {
            try { return JSON.stringify(value); } catch { return ""; }
          }
          return String(value);
        })
        .join(" ")
        .toLowerCase();

      if (!valuesString.includes(searchTerm.toLowerCase().trim())) return false;
      if (roleFilter !== "all" && String(item.role || "").toLowerCase() !== roleFilter) return false;

      if (staffFilter !== "all") {
        const isStaff = item.is_staff === true || item.is_staff === 1 || String(item.is_staff).toLowerCase() === "true";
        if (staffFilter === "yes" && !isStaff) return false;
        if (staffFilter === "no" && isStaff) return false;
      }

      if (activeFilter !== "all") {
        const isActive = item.is_active === true || item.is_active === 1 || String(item.is_active).toLowerCase() === "true";
        if (activeFilter === "yes" && !isActive) return false;
        if (activeFilter === "no" && isActive) return false;
      }

      return true;
    });
  }, [tableData, searchTerm, roleFilter, staffFilter, activeFilter]);

  // Unified core header deduction logic helper
  const extractTableHeaders = (targetData) => {
    if (!targetData || targetData.length === 0) return ["id"];
    const rawKeys = Object.keys(targetData[0]).filter(key => 
      targetData[0][key] !== null && (typeof targetData[0][key] !== "object" || Array.isArray(targetData[0][key]))
    );
    const priorityOrder = [
      "id", "full_name", "email", "phone", "role", "is_active", "is_staff", "is_superuser", "date_joined"
    ];
    return [...priorityOrder.filter(k => rawKeys.includes(k)), ...rawKeys.filter(k => !priorityOrder.includes(k))];
  };

  const tableHeaders = useMemo(() => extractTableHeaders(filteredData), [filteredData]);

  const parseBoolean = (value) => value === true || value === 1 || String(value).toLowerCase() === "true";

  const formatFieldValue = (key, val) => {
    if (val === null || val === undefined || val === "") return "—";
    if (Array.isArray(val)) return `${val.length} Items`;
    if (["date_joined", "last_login", "created_at", "updated_at"].includes(key.toLowerCase()) || (typeof val === "string" && val.includes("T") && !isNaN(Date.parse(val)))) {
      return new Date(val).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    }
    return String(val);
  };

  const handleEditClick = (record, event) => {
    if (event) event.stopPropagation();
    setEditingRecord(record);
    setEditFormData({ ...record });
  };

  const handleInputChange = (key, value) => {
    setEditFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Database Delete Row Transaction Handler
  const handleDelete = async (id, event) => {
    if (event) event.stopPropagation();
    if (!window.confirm("Are you absolutely sure you want to permanently delete this database record?")) return;

    const token = getValidToken();
    const modelEndpoint = getEndpoint(activeTab);

    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch(buildUrl(modelEndpoint, id), {
        method: "DELETE",
        headers: headers
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || "Failed to execute record removal.");
      }

      setTableData(prev => prev.filter(item => item.id !== id));
      if (selectedRecord && selectedRecord.id === id) setSelectedRecord(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Database Row Creation Handler
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");

    const token = getValidToken();
    const modelEndpoint = getEndpoint(activeTab);

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch(buildUrl(modelEndpoint), {
        method: "POST",
        headers: headers,
        body: JSON.stringify(createFormData)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || "Failed to compile and create model item row.");
      }

      const newRecord = await response.json();
      setTableData(prev => [newRecord, ...prev]);
      
      setShowCreateModal(false);
      setCreateFormData({});
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    
    const token = getValidToken();
    const modelEndpoint = getEndpoint(activeTab);
    const recordId = editingRecord.id;

    const payload = { ...editFormData };
    
    [
      "id", "password", "groups", "created_at", "updated_at", 
      "date_joined", "last_login", "user_permissions"
    ].forEach(field => delete payload[field]);

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch(buildUrl(modelEndpoint, recordId), {
        method: "PATCH",
        headers: headers,
        body: JSON.stringify(payload)
      });

      if (response.status === 401) {
        throw new Error("Unauthorized access token. Please log back in to renew your dashboard session.");
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || `Transaction failed. Status code: ${response.status}`);
      }

      const updatedRecord = await response.json();
      
      setTableData(prev => prev.map(item => item.id === recordId ? updatedRecord : item));
      if (selectedRecord && selectedRecord.id === recordId) setSelectedRecord(updatedRecord);
      
      setEditingRecord(null);
      setEditFormData({});
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-screen h-screen max-w-full bg-slate-50 flex relative overflow-x-hidden overflow-y-hidden font-sans antialiased">
      
      {/* MOBILE NAVIGATION BAR */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-100 flex items-center px-4 z-40 shadow-sm">
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition">
          {isSidebarOpen ? <X size={22} className="text-red-500" /> : <Menu size={22} className="text-emerald-600" />}
        </button>
        <span className="ml-3 font-black text-xs uppercase tracking-wider text-slate-800">Agrihub Admin</span>
      </div>

      {isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-45" />}

      {/* SIDEBAR NAVIGATION */}
      <aside className={`w-64 bg-white border-r border-slate-200 p-4 flex flex-col fixed lg:sticky left-0 top-0 bottom-0 z-50 h-full transition-transform duration-300 ease-in-out overflow-y-auto mask-scrollbar shrink-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="mb-6 px-2 flex items-center justify-between pb-4 border-b border-slate-100 pt-14 lg:pt-2">
          <div>
            <p className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">Agrihub Admin</p>
            <h2 className="text-xs font-bold text-slate-400">Control Center Panel</h2>
          </div>
        </div>

        <div className="space-y-5 flex-1 pb-6">
          {categories.map((cat) => (
            <div key={cat} className="space-y-1">
              <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 mb-1.5">{cat}</h3>
              <div className="space-y-0.5">
                {sidebarItems.filter(item => item.category === cat).map((item) => (
                  <button key={item.id} onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${activeTab === item.id ? "bg-emerald-50 text-emerald-600 shadow-xs" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                    <span className={activeTab === item.id ? "text-emerald-600" : "text-slate-400"}>
                      {item.icon}
                    </span>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 w-full min-w-0 h-full flex flex-col pt-16 lg:pt-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8">
        
        {/* Banner Error Messaging Notification Section */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex justify-between items-center animate-in fade-in">
            <span>⚠️ {error}</span>
            <button onClick={() => setError("")} className="text-red-500 hover:text-red-800"><X size={14}/></button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              {selectedRecord && (
                <button onClick={() => setSelectedRecord(null)} className="mr-1 p-1.5 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-lg shadow-2xs">
                  <ArrowLeft size={16} />
                </button>
              )}
              <h1 className="text-2xl font-black text-slate-900 tracking-tight capitalize">
                {selectedRecord ? `${selectedRecord.full_name || selectedRecord.email || "Record"} Info` : `${activeTab.replace(/_/g, " ")} Table`}
              </h1>
            </div>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Perform administrative database operations.</p>
          </div>
          {!selectedRecord && (
            <button onClick={() => { setCreateFormData({}); setShowCreateModal(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all shrink-0">
              <Plus size={14} /> Add New Entry
            </button>
          )}
        </div>

        {selectedRecord ? (
          /* SINGLE DATA CARD INSPECTION COMPONENT */
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs max-w-3xl w-full overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex justify-between items-center">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Inspect Model Row Values</span>
              <button onClick={() => setSelectedRecord(null)} className="text-xs font-bold text-emerald-600 hover:underline">Close View</button>
            </div>
            
            <div className="p-6 space-y-4 divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
              {extractTableHeaders([selectedRecord]).map((key) => {
                const val = selectedRecord[key];
                const isBool = ["is_active", "is_staff", "is_superuser"].includes(key.toLowerCase()) || typeof val === "boolean";
                return (
                  <div key={key} className="grid grid-cols-3 gap-4 pt-4 first:pt-0 items-start">
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-wide pt-1">{key.replace(/_/g, " ")}</span>
                    <div className="col-span-2 text-xs font-semibold text-slate-800 break-all">
                      {isBool ? (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${parseBoolean(val) ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-500"}`}>
                          {parseBoolean(val) ? "True" : "False"}
                        </span>
                      ) : formatFieldValue(key, val)}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="border-t border-slate-200 px-6 py-4 bg-slate-50/40 flex justify-end gap-2">
              <button onClick={(e) => handleEditClick(selectedRecord, e)} className="flex items-center gap-1.5 border border-slate-200 text-slate-600 bg-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-slate-50">
                <Edit size={14} /> Edit Entry
              </button>
              <button onClick={(e) => handleDelete(selectedRecord.id, e)} className="flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-4 py-2 rounded-xl hover:bg-red-100 transition-colors">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ) : (
          /* TABULAR DATAGRID MATRIX FRAME */
          <>
            <div className="bg-white border border-slate-100 p-3 rounded-2xl shadow-xs flex flex-col sm:flex-row gap-2 items-center justify-between mb-4 relative z-20">
              <div className="relative w-full sm:max-w-md group">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600" />
                <input type="text" placeholder="Query search data..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none text-xs font-semibold focus:bg-white focus:border-emerald-500"/>
              </div>
            
              <div className="relative w-full sm:w-auto">
                <button onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)} className={`w-full sm:w-auto flex items-center justify-center gap-1.5 border text-xs font-bold px-4 py-2 rounded-xl ${isFilterMenuOpen || roleFilter !== "all" || staffFilter !== "all" || activeFilter !== "all" ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-slate-200 text-slate-600"}`}>
                  <Filter size={14} /> Filters {(roleFilter !== "all" || staffFilter !== "all" || activeFilter !== "all") && " (Active)"}
                </button>

                {isFilterMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-4 space-y-3 z-30">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Table Filters</span>
                      <button onClick={() => { setRoleFilter("all"); setStaffFilter("all"); setActiveFilter("all"); }} className="text-[10px] font-bold text-red-500 hover:underline">Clear All</button>
                    </div>
                    {activeTab === "users" && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">By Role</label>
                        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500">
                          <option value="all">All Roles</option>
                          <option value="consumer">Consumer</option>
                          <option value="farmer">Farmer</option>
                          <option value="delivery">Delivery</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">By Is Staff</label>
                      <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500">
                        <option value="all">All Statuses</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">By Is Active</label>
                      <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500">
                        <option value="all">All States</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col flex-1 min-h-[300px] w-full max-w-full relative z-10">
              {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 animate-pulse">
                  <div className="w-8 h-8 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
                  <p className="text-xs font-bold text-slate-400">Streaming backend items...</p>
                </div>
              ) : filteredData.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-16 text-xs font-bold text-slate-400">No records found matching parameters.</div>
              ) : (
                <div className="overflow-x-auto w-full block flex-1 scrollbar-thin">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead>
                      <tr className="bg-slate-50/70 text-[10px] font-black uppercase text-slate-400 border-b border-slate-200 sticky top-0 bg-white z-10">
                        {tableHeaders.map((header) => (
                          <th key={header} className="py-3.5 px-4 bg-slate-50/80 backdrop-blur-xs">{header.replace(/_/g, " ")}</th>
                        ))}
                        <th className="py-3.5 px-4 text-right sticky right-0 bg-slate-50/90 border-b border-slate-200 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.05)]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                      {filteredData.map((row, idx) => (
                        <tr key={row?.id || idx} onClick={() => setSelectedRecord(row)} className="hover:bg-slate-50/50 cursor-pointer transition-colors group/row">
                          {tableHeaders.map((header) => {
                            const val = row?.[header];
                            if (["is_active", "is_staff", "is_superuser"].includes(header.toLowerCase())) {
                              return (
                                <td key={header} className="py-3.5 px-4 whitespace-nowrap">
                                  <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${parseBoolean(val) ? "bg-green-50 text-green-600 border border-green-100" : "bg-slate-100 text-slate-500 border border-slate-200"}`}>
                                    {parseBoolean(val) ? "True" : "False"}
                                  </span>
                                </td>
                              );
                            }
                            return (
                              <td key={header} className="py-3.5 px-4 max-w-[240px] truncate whitespace-nowrap group-hover/row:text-emerald-600 transition-colors">
                                {formatFieldValue(header, val)}
                              </td>
                            );
                          })}
                          
                          <td className="py-3.5 px-4 text-right sticky right-0 bg-white group-hover/row:bg-slate-50 shadow-[-8px_0_16px_-6px_rgba(0,0,0,0.06)]" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={(e) => handleEditClick(row, e)} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                                <Edit size={14} />
                              </button>
                              <button onClick={(e) => handleDelete(row.id, e)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="border-t border-slate-200 px-4 py-3 bg-slate-50/50 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs font-bold text-slate-400 mt-auto">
                <span>Showing {filteredData.length} entry items</span>
                <div className="flex gap-1.5 w-full sm:w-auto justify-end">
                  <button disabled className="flex-1 sm:flex-none text-center px-4 py-1.5 border border-slate-200 bg-white text-slate-300 rounded-xl cursor-not-allowed text-xs">Prev</button>
                  <button disabled className="flex-1 sm:flex-none text-center px-4 py-1.5 border border-slate-200 bg-white text-slate-300 rounded-xl cursor-not-allowed text-xs">Next</button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* 🛠️ POPUP EDIT DIALOG MODAL FRAME */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Edit Item Values</h3>
                <p className="text-[11px] font-bold text-slate-400">Modifying Row Object Identification ID: #{editingRecord.id}</p>
              </div>
              <button onClick={() => { setEditingRecord(null); setEditFormData({}); }} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {extractTableHeaders([editingRecord])
                .filter(key => !["id", "password", "groups", "created_at", "updated_at", "date_joined", "last_login", "user_permissions"].includes(key))
                .map((key) => {
                  const val = editFormData[key];
                  const isBooleanType = ["is_active", "is_staff", "is_superuser"].includes(key.toLowerCase()) || typeof val === "boolean";
                  
                  return (
                    <div key={key} className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">
                        {key.replace(/_/g, " ")}
                      </label>
                      
                      {isBooleanType ? (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleInputChange(key, true)} className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                              parseBoolean(val) === true 
                                ? "bg-green-50 border-green-500 text-green-700 font-black shadow-2xs" 
                                : "bg-slate-50 border-slate-200 text-slate-500"
                            }`}>
                            True
                          </button>
                          <button type="button" onClick={() => handleInputChange(key, false)} className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                              parseBoolean(val) === false 
                                ? "bg-red-50 border-red-400 text-red-700 font-black shadow-2xs" 
                                : "bg-slate-50 border-slate-200 text-slate-500"
                            }`}>
                            False
                          </button>
                        </div>
                      ) : key === "role" ? (
                        <select value={String(val || "").toLowerCase()} onChange={(e) => handleInputChange(key, e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 focus:bg-white focus:border-emerald-500 outline-none">
                          <option value="consumer">consumer</option>
                          <option value="farmer">farmer</option>
                          <option value="delivery">delivery</option>
                          <option value="admin">admin</option>
                        </select>
                      ) : (
                        <input type={key === "email" ? "email" : "text"} value={val === null || val === undefined ? "" : val} onChange={(e) => handleInputChange(key, e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none transition-all"/>
                      )}
                    </div>
                  );
                })}
              
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button type="button" onClick={() => { setEditingRecord(null); setEditFormData({}); }} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 border border-slate-200 rounded-xl transition">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 text-xs font-black bg-emerald-600 text-white rounded-xl shadow-md hover:bg-emerald-700 transition disabled:opacity-50">
                  {isSaving ? "Saving updates..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ➕ NEW RECORD INSERTION MODAL COMPONENT */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Create New Record</h3>
                <p className="text-[11px] font-bold text-slate-400">Appending entry inside data target: {activeTab}</p>
              </div>
              <button onClick={() => { setShowCreateModal(false); setCreateFormData({}); }} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {tableHeaders
                .filter(key => !["id", "password", "groups", "created_at", "updated_at", "date_joined", "last_login", "user_permissions"].includes(key))
                .map((key) => {
                  const val = createFormData[key];
                  const isBooleanType = ["is_active", "is_staff", "is_superuser"].includes(key.toLowerCase());
                  
                  return (
                    <div key={key} className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">{key.replace(/_/g, " ")}</label>
                      {isBooleanType ? (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setCreateFormData(prev => ({...prev, [key]: true}))} className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${createFormData[key] === true ? "bg-green-50 border-green-500 text-green-700" : "bg-slate-50 border-slate-200 text-slate-500"}`}>True</button>
                          <button type="button" onClick={() => setCreateFormData(prev => ({...prev, [key]: false}))} className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${createFormData[key] === false ? "bg-red-50 border-red-400 text-red-700" : "bg-slate-50 border-slate-200 text-slate-500"}`}>False</button>
                        </div>
                      ) : key === "role" ? (
                        <select value={String(val || "consumer")} onChange={(e) => setCreateFormData(prev => ({...prev, [key]: e.target.value}))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 outline-none">
                          <option value="consumer">consumer</option>
                          <option value="farmer">farmer</option>
                          <option value="delivery">delivery</option>
                          <option value="admin">admin</option>
                        </select>
                      ) : (
                        <input type={key === "email" ? "email" : "text"} value={val || ""} onChange={(e) => setCreateFormData(prev => ({...prev, [key]: e.target.value}))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 outline-none"/>
                      )}
                    </div>
                  );
                })}
              {activeTab === "users" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wide">Password</label>
                  <input type="password" value={createFormData.password || ""} onChange={(e) => setCreateFormData(prev => ({...prev, password: e.target.value}))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 outline-none" required/>
                </div>
              )}
              
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button type="button" onClick={() => { setShowCreateModal(false); setCreateFormData({}); }} className="px-4 py-2 text-xs font-bold text-slate-500 border border-slate-200 rounded-xl">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 text-xs font-black bg-emerald-600 text-white rounded-xl shadow-md disabled:opacity-50">
                  {isSaving ? "Creating..." : "Create Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`.mask-scrollbar::-webkit-scrollbar { display: none; } .mask-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } .scrollbar-thin::-webkit-scrollbar { height: 6px; } .scrollbar-thin::-webkit-scrollbar-track { background: #f8fafc; } .scrollbar-thin::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 99px; } .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }`}</style>
    </div>
  );
}

export default AdminDashboard;