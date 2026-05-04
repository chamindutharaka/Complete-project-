import React from "react";
import { useAuth } from "../context/AuthContext";
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Stethoscope, 
  LogOut, 
  Edit3,
  CheckCircle2,
  Calendar
} from "lucide-react";

export default function Profile() {
  const { user } = useAuth();

  // Fallback for UI testing if user is null
  const userEmail = user?.email || "doctor@veterinary.local";
  const initial = userEmail.charAt(0).toUpperCase();

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-500 border border-blue-100 shrink-0">
            <User size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">User Profile</h2>
            <p className="text-slate-500 font-medium text-sm">Manage your account and system access</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-white hover:text-blue-600 hover:border-blue-300 active:scale-95 transition-all whitespace-nowrap">
            <Edit3 size={16} /> Edit Profile
          </button>
        </div>
      </div>

      {/* 2. Main Profile Card */}
      <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-100 relative">
        
        {/* Decorative Banner */}
        <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-500 relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 mix-blend-overlay"></div>
            {/* Optional subtle background element */}
            <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        </div>

        <div className="px-6 sm:px-10 pb-10">
          
          {/* Avatar & Title Group */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-12 mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 text-4xl font-black border-4 border-white shadow-lg shrink-0">
                {initial}
              </div>
              <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center text-white shadow-sm" title="Verified Account">
                <CheckCircle2 size={14} />
              </div>
            </div>
            
            <div className="text-center sm:text-left mb-1">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                {userEmail}
              </h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={14} /> Active User
                </span>
                <span className="bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Stethoscope size={14} /> Veterinarian
                </span>
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Email Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center gap-4 transition-all hover:bg-white hover:shadow-md hover:border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm shrink-0">
                <Mail size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Email Address</p>
                <p className="text-base font-bold text-slate-800 truncate">{userEmail}</p>
              </div>
            </div>

            {/* Role Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center gap-4 transition-all hover:bg-white hover:shadow-md hover:border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-500 shadow-sm shrink-0">
                <Stethoscope size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">System Role</p>
                <p className="text-base font-bold text-slate-800 truncate">Veterinary Doctor</p>
              </div>
            </div>

            {/* Account Status Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center gap-4 transition-all hover:bg-white hover:shadow-md hover:border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Account Status</p>
                <p className="text-base font-bold text-slate-800 truncate">Verified & Secure</p>
              </div>
            </div>
            
            {/* Member Since Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center gap-4 transition-all hover:bg-white hover:shadow-md hover:border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-500 shadow-sm shrink-0">
                <Calendar size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Member Since</p>
                <p className="text-base font-bold text-slate-800 truncate">October 2023</p>
              </div>
            </div>

          </div>

          {/* Footer Action */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
             <p className="text-xs font-bold text-slate-400">Secure session • Managed via Context</p>
             <button 
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-all px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm active:scale-95"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}