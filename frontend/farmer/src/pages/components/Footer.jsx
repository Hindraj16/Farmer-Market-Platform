import React from "react";
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  MapPin, 
  Phone, 
  Mail 
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="w-full bg-slate-900 border-t border-slate-800 text-slate-400 mt-auto py-6 px-6">
      <div className="space-y-3 max-w-xs">
          <div className="flex items-center gap-1.5">
            <div className="bg-[#00c853] p-0.5 rounded-sm">
              <div className="w-3 h-3 border border-black rounded-sm flex items-center justify-center">
                <div className="w-1 h-1 bg-black rotate-45" />
              </div>
            </div>
            <span className="text-white text-xs font-black tracking-tight uppercase">
              Farmer<span className="text-[#00c853]">Market</span>
            </span>
          </div>
          
        </div>  
    </footer>
  );
};

export default Footer;


