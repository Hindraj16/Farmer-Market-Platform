import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getUser, logoutUser, getRole as getAuthRole } from "../../utils/auth";
import { 
  ShoppingCart, 
  ShoppingBag, 
  User, 
  LogOut, 
  LayoutDashboard, 
  PlusCircle, 
  Package, 
  Users, 
  Settings, 
  BarChart3, 
  LogIn, 
  UserPlus,
  ClipboardList,
  Home as HomeIcon,
  ShoppingBag as ProductsIcon,
  Menu,
  X
} from "lucide-react";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [user, setUser] = useState(() => getUser());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setUser(getUser());
    };

    syncAuth();

    window.addEventListener("local-auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("local-auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  // Close mobile menu on path change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const logout = () => {
    logoutUser();
    setUser(null);
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const getRole = () => {
    const storedRole = getAuthRole();
    if (storedRole) {
      return storedRole.toLowerCase();
    }
    if (user?.role) {
      return user.role.toLowerCase();
    }
    return "public";
  };

  const role = getRole();

  const getRoleHeaderBadge = () => {
    switch(role) {
      case "admin":
        return { text: "Admin View", bg: "bg-rose-50 text-rose-700 border-rose-200", indicator: "bg-rose-500" };
      case "seller":
      case "farmer": 
        return { text: "Seller View", bg: "bg-amber-50 text-amber-700 border-amber-200", indicator: "bg-amber-500" };
      case "user":
      case "consumer":
        return { text: "User View", bg: "bg-blue-50 text-blue-700 border-blue-200", indicator: "bg-blue-500" };
      default:
        return { text: "Guest View", bg: "bg-slate-50 text-slate-600 border-slate-200", indicator: "bg-slate-400" };
    }
  };

  const badge = getRoleHeaderBadge();

  // Smart active state checking for index and sub-routes
  const isActive = (path) => {
    if (path === "/farmer-dashboard") {
      return location.pathname === "/farmer-dashboard" || location.pathname === "/farmer-dashboard/";
    }
    return location.pathname === path;
  };

  const navLinkClass = (path) => `
    px-3 py-2 rounded-xl text-xs lg:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap
    ${isActive(path) ? "bg-emerald-100 text-emerald-800 shadow-xs" : "text-slate-600 hover:bg-slate-100 hover:text-emerald-600"}
  `;

  const renderMenuItems = () => {
    // ─── ADMIN MENU ───
    if (role === "admin") {
      return (
        <>
          <Link to="/admin-dashboard" className={navLinkClass("/admin-dashboard")}><LayoutDashboard size={16} /> Dashboard</Link>
          <Link to="/users" className={navLinkClass("/users")}><Users size={16} /> Users</Link>
          <Link to="/manage-products" className={navLinkClass("/manage-products")}><Package size={16} /> Products</Link>
          <Link to="/seller-request" className={navLinkClass("/seller-request")}><ClipboardList size={16} /> Requests</Link>
          <Link to="/reports" className={navLinkClass("/reports")}><BarChart3 size={16} /> Reports</Link>
          <Link to="/settings" className={navLinkClass("/settings")}><Settings size={16} /> Settings</Link>
          <button onClick={logout} className="px-3 py-2 text-rose-600 font-bold hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1.5 text-xs lg:text-sm cursor-pointer whitespace-nowrap">
            <LogOut size={16} /> Logout
          </button>
        </>
      );
    }

    // ─── SELLER / FARMER MENU ───
    if (role === "seller" || role === "farmer") {
      return (
        <>
          <Link to="/" className={navLinkClass("/")}><HomeIcon size={16} /> Home</Link>
          <Link to="/farmer-dashboard" className={navLinkClass("/farmer-dashboard")}><LayoutDashboard size={16} /> Dashboard</Link>
          <Link to="/productlist" className={navLinkClass("/productlist")}><ProductsIcon size={16} /> Products</Link>
          <Link to="/farmer-dashboard/add-product" className={navLinkClass("/farmer-dashboard/add-product")}><PlusCircle size={16} /> Add Product</Link>
          <Link to="/farmer-dashboard/my-products" className={navLinkClass("/farmer-dashboard/my-products")}><Package size={16} /> Inventory</Link>
          <Link to="/farmer-dashboard/order" className={navLinkClass("/farmer-dashboard/order")}><ShoppingBag size={16} /> Order</Link>
          <Link to="/farmer-dashboard/profiles" className={navLinkClass("/farmer-dashboard/profiles")}><User size={16} /> Profile</Link>
          <button onClick={logout} className="px-3 py-2 text-rose-600 font-bold hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1.5 text-xs lg:text-sm cursor-pointer whitespace-nowrap">
            <LogOut size={16} /> Logout
          </button>
        </>
      );
    }

    // ─── CONSUMER / USER MENU ───
    if (role === "user" || role === "consumer") {
      return (
        <>
          <Link to="/" className={navLinkClass("/")}><HomeIcon size={16} /> Home</Link>
          <Link to="/productlist" className={navLinkClass("/productlist")}><ProductsIcon size={16} /> Product List</Link>
          <Link to="/cart" className={navLinkClass("/cart")}><ShoppingCart size={16} /> Cart</Link>
          <Link to="/order" className={navLinkClass("/order")}><ShoppingBag size={16} /> Order</Link>
          <Link to="/profile" className={navLinkClass("/profile")}><User size={16} /> Profile</Link>
          <button onClick={logout} className="px-3 py-2 text-rose-600 font-bold hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1.5 text-xs lg:text-sm cursor-pointer whitespace-nowrap">
            <LogOut size={16} /> Logout
          </button>
        </>
      );
    }

    // ─── GUEST MENU ───
    return (
      <>
        <Link to="/" className={navLinkClass("/")}><HomeIcon size={16} /> Home</Link>
        <Link to="/productlist" className={navLinkClass("/productlist")}><ProductsIcon size={16} /> Products</Link>
        <Link to="/cart" className={navLinkClass("/cart")}><ShoppingCart size={16} /> Cart</Link>
        <Link to="/login" className={navLinkClass("/login")}><LogIn size={16} /> Login</Link>
        <Link to="/register" className="px-4 py-2 bg-slate-900 text-white font-bold text-xs lg:text-sm rounded-xl hover:bg-emerald-600 transition-all flex items-center gap-1.5 whitespace-nowrap">
          <UserPlus size={16} /> Register
        </Link>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs w-full">
      {/* UPDATED: Changed 'max-w-7xl mx-auto' to 'w-full' with minimal side padding */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Role Badge */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/" className="flex items-center gap-1.5 sm:gap-2 group shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg sm:rounded-xl bg-emerald-600 flex items-center justify-center shadow-xs group-hover:rotate-6 transition-all duration-300">
                <span className="text-white font-black italic text-xs sm:text-sm md:text-base">FM</span>
              </div>
              
              <h1 className="text-base sm:text-lg md:text-xl font-black tracking-tight text-slate-800">
                FARM<span className="text-emerald-600">MARKET'S</span>
              </h1>
            </Link>

            <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${user ? "animate-pulse" : ""} ${badge.indicator}`}></span>
              {badge.text}
            </div>
          </div>

          {/* Desktop Links */}
          <nav className="hidden xl:flex items-center gap-1 lg:gap-1.5">
            {renderMenuItems()}
          </nav>

          {/* Mobile Right Bar (Badge + Hamburger) */}
          <div className="flex items-center gap-2 xl:hidden">
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${badge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${badge.indicator}`}></span>
              {badge.text}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 text-slate-700 hover:text-emerald-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-4 space-y-1 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="flex flex-col gap-1">
            {renderMenuItems()}
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;