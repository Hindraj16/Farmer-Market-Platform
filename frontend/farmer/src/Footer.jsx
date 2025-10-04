import React from "react";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";

function Footer() {
  return (
    <footer className="bg-gray-800 text-white pt-10 mt-12 border-t border-gray-700">
      <div className="container mx-auto px-6">
        
        {/* Newsletter & CTA Section */}
        <div className="flex flex-col md:flex-row items-center justify-between pb-8 border-b border-gray-700 mb-8">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <h2 className="text-2xl font-bold text-green-400">Join Our Newsletter</h2>
            <p className="text-gray-400">Get updates on our latest products and exclusive offers.</p>
          </div>
          <div className="flex w-full md:w-auto">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full px-4 py-2 rounded-l-lg border-none text-gray-800 focus:outline-none" 
            />
            <button 
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-r-lg font-semibold transition-colors"
            >
              Subscribe
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10">
          
          {/* Company Info */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-green-400">
              <span role="img" aria-label="market">🌽</span> Farmer's Market
            </h2>
            <p className="text-gray-400">
              Delivering the freshest organic produce directly from our farms to your home. Quality and sustainability are our promise.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-semibold mb-4 text-green-400">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="/" className="hover:text-green-300 transition-colors">Home</a></li>
              <li><a href="/products" className="hover:text-green-300 transition-colors">Our Products</a></li>
              <li><a href="/services" className="hover:text-green-300 transition-colors">Services</a></li>
              <li><a href="/contact" className="hover:text-green-300 transition-colors">Contact Us</a></li>
            </ul>
          </div>
          
          {/* Legal & Policies */}
          <div>
            <h3 className="text-xl font-semibold mb-4 text-green-400">Legal</h3>
            <ul className="space-y-2">
              <li><a href="/privacy" className="hover:text-green-300 transition-colors">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-green-300 transition-colors">Terms of Service</a></li>
              <li><a href="/shipping" className="hover:text-green-300 transition-colors">Shipping & Returns</a></li>
              <li><a href="/faq" className="hover:text-green-300 transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Contact Info & Socials */}
          <div>
            <h3 className="text-xl font-semibold mb-4 text-green-400">Follow Us</h3>
            <div className="flex space-x-5">
              <a href="#" aria-label="Facebook" className="text-gray-400 hover:text-green-400 transition-colors text-2xl">
                <FaFacebook />
              </a>
              <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-green-400 transition-colors text-2xl">
                <FaTwitter />
              </a>
              <a href="#" aria-label="Instagram" className="text-gray-400 hover:text-green-400 transition-colors text-2xl">
                <FaInstagram />
              </a>
              <a href="#" aria-label="LinkedIn" className="text-gray-400 hover:text-green-400 transition-colors text-2xl">
                <FaLinkedin />
              </a>
            </div>
            <p className="text-gray-400 mt-4">
              123 Farm Rd, Harvest City, Country
            </p>
            <p className="text-gray-400">
              contact@farmersmarket.com
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 text-center py-5 text-sm text-gray-400">
        © {new Date().getFullYear()} Farmer's Market. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;