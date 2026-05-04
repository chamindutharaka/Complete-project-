// import { useState } from "react";
// import { useAuth } from "../context/AuthContext";
// import { useNavigate } from "react-router-dom";
// import { Mail, Lock, ShieldCheck } from "lucide-react";

// function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState(false); // Added to handle bad logins

//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError(false);
  
//     try {
  
//       const res = await fetch("http://127.0.0.1:5001/api/auth/login", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           email,
//           password
//         })
//       });
  
//       const data = await res.json();
  
//       if (res.ok) {
//         login({ email: data.user });
//         navigate("/");
//       } else {
//         setError(true);
//       }
  
//     } catch (err) {
//       console.error(err);
//       setError(true);
//     }
//   };
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans px-4">
//       <div className="max-w-md w-full">
        
//         {/* Logo & Header */}
//         <div className="text-center mb-8">
//           <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-500/20 transform rotate-3 hover:rotate-0 transition-transform duration-300">
//             <ShieldCheck size={36} />
//           </div>
//           <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
//             Cattle AI Platform
//           </h2>
//           <p className="text-slate-500">
//             Welcome back! Please enter your credentials.
//           </p>
//         </div>

//         {/* Login Card */}
//         <form
//           onSubmit={handleSubmit}
//           className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
//         >
//           <div className="space-y-5">
            
//             {/* Email Input */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 mb-2">
//                 Email Address
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Mail className="h-5 w-5 text-slate-400" />
//                 </div>
//                 <input
//                   type="email"
//                   placeholder="admin@gmail.com"
//                   className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                 />
//               </div>
//             </div>

//             {/* Password Input */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 mb-2">
//                 Password
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Lock className="h-5 w-5 text-slate-400" />
//                 </div>
//                 <input
//                   type="password"
//                   placeholder="••••••••"
//                   className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />
//               </div>
//             </div>

//             {/* Error Message */}
//             {error && (
//               <p className="text-red-600 text-sm font-medium text-center bg-red-50 p-3 rounded-xl border border-red-100">
//                 Invalid email or password.
//               </p>
//             )}

//             {/* Submit Button */}
//             <button 
//               type="submit"
//               className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 mt-2"
//             >
//               Sign In
//             </button>

//           </div>
//         </form>

//         <p className="text-sm text-center mt-6">
//           Don't have an account? 
//           <span
//           onClick={()=>navigate("/register")}
//           className="text-emerald-600 cursor-pointer ml-1"
//           >
//           Register
//           </span>
//           </p>

//         {/* Footer Text */}
//         <p className="text-center text-sm text-slate-400 mt-8">
//           Secured by Cattle Skin Disease Monitoring System
//         </p>

//       </div>
//     </div>
//   );
// }

// export default Login;

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, ShieldCheck, ArrowRight } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(false);
    setIsLoading(true);
  
    try {
      const res = await fetch("http://127.0.0.1:5001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
  
      const data = await res.json();
  
      if (res.ok) {
        login({ email: data.user });
        navigate("/");
      } else {
        setError(true);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 to-slate-950 font-sans px-4">
      <div className="max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto mb-6 shadow-xl shadow-emerald-900/20 transform rotate-3 hover:rotate-0 transition-transform duration-300">
            <ShieldCheck size={36} />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
            Cattle AI Platform
          </h2>
          <p className="text-slate-400 text-sm">
            Welcome back! Please enter your credentials.
          </p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-800 relative overflow-hidden"
        >
          {/* Subtle top highlight */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50"></div>

          <div className="space-y-5">
            
            {/* Email Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="email"
                  placeholder="admin@veterinary.local"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors text-white placeholder-slate-600 shadow-inner"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors text-white placeholder-slate-600 shadow-inner"
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium p-3 rounded-xl flex items-center justify-center animate-in fade-in">
                Invalid email or password.
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white font-medium py-3.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-900/50 focus:outline-none flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>

          </div>
        </form>

        <p className="text-sm text-center text-slate-400 mt-8">
          Don't have an account? 
          <span
            onClick={() => navigate("/register")}
            className="text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer ml-2 transition-colors"
          >
            Create one now
          </span>
        </p>

        {/* Footer Text */}
        <p className="text-center text-xs text-slate-600 mt-8 uppercase tracking-widest font-semibold">
          Secured by Cattle Skin Disease Monitoring System
        </p>

      </div>
    </div>
  );
}

export default Login;