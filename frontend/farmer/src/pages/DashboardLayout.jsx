import React, { useEffect, useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Users,
  Truck,
  ShoppingBag,
  CreditCard,
  ClipboardList,
  PlusCircle,
  Sprout,
  HomeIcon,
  Settings,
  Menu,
  X
} from "lucide-react";

export default function DashboardLayout() {
  const location = useLocation();
  const currentPath = location.pathname;
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to parse user session storage layout:", err);
        setUser(null);
      }
    };

    loadUser();
    window.addEventListener("local-auth-change", loadUser);
    window.addEventListener("storage", loadUser);

    return () => {
      window.removeEventListener("local-auth-change", loadUser);
      window.removeEventListener("storage", loadUser);
    };
  }, []);

  const menuItems = [
    { name: "Dashboards", path: "/farmer-dashboard", icon: <LayoutDashboard size={16} /> },
    { name: "Home", path: "/", icon: <HomeIcon size={16} /> },
    { name: "Customers", path: "/farmer-dashboard/customers", icon: <User size={16} /> },
    { name: "My Product", path: "/farmer-dashboard/my-products", icon: <Sprout size={16} /> },
    { name: "Add Products", path: "/farmer-dashboard/add-product", icon: <PlusCircle size={16} /> },
    { name: "My Cart", path: "/farmer-dashboard/cart", icon: <CreditCard size={16} /> },
    { name: "My Orders", path: "/farmer-dashboard/order", icon: <ClipboardList size={16} /> },
    { name: "Orders Received", path: "/farmer-dashboard/order-receiver", icon: <ClipboardList size={16} /> },
    { name: "Payment History", path: "/farmer-dashboard/payments", icon: <Users size={16} /> },
    { name: "Delivery Person", path: "/farmer-dashboard/delivery", icon: <Truck size={16} /> },
    { name: "Setting", path: "/farmer-dashboard/settings/account", icon: <Settings size={16} /> },
    { name: "Logout", path: "/farmer-dashboard/products", icon: <ShoppingBag size={16} /> },
  ];

  const SidebarContent = () => (
    <>
      <div className="h-16 p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-black text-emerald-600 tracking-wider uppercase">FARMER DASHBOARDS</h1>
          <p className="text-[11px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">Control Center Panel</p>
        </div>
        <button 
          onClick={() => setIsMobileOpen(false)} 
          className="lg:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7">
        <div>
          <p className="px-3 text-[10px] font-black tracking-wider text-slate-400 uppercase mb-2">Core App Data</p>
          <div className="space-y-0.5">
            {menuItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs rounded-xl transition-all ${
                    isActive
                      ? "font-bold text-emerald-700 bg-emerald-50/60 border border-emerald-100/30"
                      : "font-semibold text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#f8fafc] text-slate-700 font-sans antialiased relative">      
      {/* DESKTOP SIDEBAR - Full Screen Height */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-100 flex-col shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* MOBILE DRAWER BACKDROP */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-50 lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      {/* MOBILE DRAWER PANEL */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out lg:hidden ${
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <SidebarContent />
      </aside>

      {/* WORKSPACE WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 w-full min-h-screen">
        
        {/* MOBILE SIDEBAR TRIGGER BAR */}
        <div className="lg:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between">
          <button 
            onClick={() => setIsMobileOpen(true)} 
            className="text-slate-600 p-2 hover:bg-slate-50 rounded-xl transition flex items-center gap-2 text-xs font-bold cursor-pointer"
          >
            <Menu size={20} />
            <span>Dashboard Menu</span>
          </button>
        </div>

        {/* WORKSPACE CONTENT ROUTE PANEL - EDITED FOR FULL WIDTH & UNCONSTRAINED EXPANSION */}
        <main className="flex-1 w-full overflow-y-auto bg-slate-50">
          <div className="w-full h-full p-2 sm:p-4">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
}