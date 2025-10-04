import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // State to track user login status and role
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

 useEffect(() => {
  const storedUser = localStorage.getItem("user");
  const storedRole = localStorage.getItem("role");

  if (storedUser) {
    setUser(JSON.parse(storedUser));  //now user is an object
    setRole(storedRole);
  } else {
    setUser(null);
    setRole(null);
  }
}, [location.pathname]);

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setRole(null);
    navigate("/");
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setIsDropdownOpen(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Determine if the current page is a welcome or login/register page
  const isAuthPage = location.pathname === "/welcome" || location.pathname === "/" || location.pathname === "/login" || location.pathname === "/register";

  // Admin-specific links
  const adminLinks = (
    <>
      <Link to="/admin/dashboard" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Admin Dashboard</Link>
      <Link to="/admin/users" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Manage Users</Link>
      <Link to="/admin/products" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Manage Products</Link>
      <Link to="/admin/orders" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Manage Orders</Link>
    </>
  );

  // User-specific links
  const userLinks = (
    <>
      <Link to="/home" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Home</Link>
      <Link to="/about" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">About</Link>
      <Link to="/productlist" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">All Products</Link>
      <Link to="/cart" className="text-gray-700 hover:text-green-600 font-semibold transition-colors">Cart</Link>
    </>
  );

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/" className="text-2xl font-bold text-green-700 tracking-wide">
            Farmer's Market
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center space-x-6">
          {user ? (
            <>
              {role === "admin" ? adminLinks : userLinks}

              {/* User/Admin Dropdown Menu */}
              <div className="relative">
                <button
                  onClick={toggleDropdown}
                  className="flex items-center gap-1 font-semibold text-gray-700 hover:text-green-600 transition-colors"
                >
                  Welcome, {user.full_name || user.email} <span className="ml-1 text-xs">▼</span>
                </button>
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-20">
                    <Link to="/profiles" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={() => setIsDropdownOpen(false)}>My Profile</Link>
                    {role === "user" && <Link to="/orderitem" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={() => setIsDropdownOpen(false)}>My Orders</Link>}
                    <div className="border-t border-gray-200 my-1"></div>
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            isAuthPage && (
              <div className="space-x-4">
                <Link to="/login" className="px-4 py-2 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 rounded-lg font-semibold border border-green-600 text-green-600 hover:bg-green-50 transition-colors">
                  Register
                </Link>
              </div>
            )
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={toggleMobileMenu} className="text-gray-600 text-2xl">
            {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden ${isMobileMenuOpen ? 'block' : 'hidden'} bg-white shadow-md transition-all duration-300 ease-in-out`}>
        <div className="flex flex-col p-4 space-y-2">
          {user ? (
            <>
              {role === "admin" ? adminLinks : userLinks}
              <Link to="/profiles" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={toggleMobileMenu}>My Profile</Link>
              {role === "user" && <Link to="/orderitem" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={toggleMobileMenu}>My Orders</Link>}
              <div className="border-t border-gray-200 my-2"></div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            isAuthPage && (
              <div className="space-y-2 pt-2">
                <Link to="/login" className="block w-full text-center px-4 py-2 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors" onClick={toggleMobileMenu}>
                  Login
                </Link>
                <Link to="/register" className="block w-full text-center px-4 py-2 rounded-lg font-semibold border border-green-600 text-green-600 hover:bg-green-50 transition-colors" onClick={toggleMobileMenu}>
                  Register
                </Link>
              </div>
            )
          )}
        </div>
      </div>
    </nav>
  );
}

export default Header;