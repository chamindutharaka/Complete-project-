import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, User, Settings } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-20 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-8 z-10 relative">
      
      {/* Title */}
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-white tracking-tight">
          Cattle Skin Disease Monitoring
        </h2>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">
        
        {/* Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full shadow-inner">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-sm font-medium text-emerald-400">
            Connected
          </span>
        </div>

        {/* Avatar & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold cursor-pointer hover:bg-slate-700 hover:text-emerald-300 transition-all shadow-lg"
          >
            {user?.email?.charAt(0).toUpperCase() || "D"}
          </div>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div className="absolute right-0 mt-3 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/50">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Signed in as</p>
                <p className="text-sm text-white font-semibold truncate">{user?.email || "Doctor"}</p>
              </div>

              <div className="p-1">
                <button
                  onClick={() => {
                    navigate("/profile");
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-slate-800 text-sm text-slate-300 transition-colors"
                >
                  <User size={16} className="text-slate-400" /> Profile
                </button>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-red-500/10 text-sm text-red-400 transition-colors mt-1"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;