// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Mail, Lock, User } from "lucide-react";

// function Register() {

//   const [name,setName] = useState("");
//   const [email,setEmail] = useState("");
//   const [password,setPassword] = useState("");
//   const [error,setError] = useState("");
//   const [success,setSuccess] = useState("");

//   const navigate = useNavigate();


//   const handleSubmit = async (e) => {

//     e.preventDefault();

//     setError("");
//     setSuccess("");

//     try{

//       const res = await fetch("http://127.0.0.1:5001/api/auth/register",{

//         method:"POST",

//         headers:{
//           "Content-Type":"application/json"
//         },

//         body:JSON.stringify({
//           name,
//           email,
//           password
//         })

//       });

//       const data = await res.json();

//       if(res.ok){

//         setSuccess("Account created successfully!");

//         setTimeout(()=>{
//           navigate("/login")
//         },1500)

//       }else{

//         setError(data.error || "Registration failed")

//       }

//     }catch(err){

//       setError("Server error")

//     }

//   };


//   return (

// <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">

// <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow border">

// <h2 className="text-2xl font-bold mb-6 text-center">
// Create Account
// </h2>

// <form onSubmit={handleSubmit} className="space-y-5">

// {/* Name */}

// <div>

// <label className="text-sm">Full Name</label>

// <div className="relative">

// <User className="absolute left-3 top-3 text-slate-400"/>

// <input
// type="text"
// value={name}
// onChange={(e)=>setName(e.target.value)}
// className="w-full pl-10 py-3 border rounded-xl"
// required
// />

// </div>

// </div>

// {/* Email */}

// <div>

// <label className="text-sm">Email</label>

// <div className="relative">

// <Mail className="absolute left-3 top-3 text-slate-400"/>

// <input
// type="email"
// value={email}
// onChange={(e)=>setEmail(e.target.value)}
// className="w-full pl-10 py-3 border rounded-xl"
// required
// />

// </div>

// </div>

// {/* Password */}

// <div>

// <label className="text-sm">Password</label>

// <div className="relative">

// <Lock className="absolute left-3 top-3 text-slate-400"/>

// <input
// type="password"
// value={password}
// onChange={(e)=>setPassword(e.target.value)}
// className="w-full pl-10 py-3 border rounded-xl"
// required
// />

// </div>

// </div>

// {error && <p className="text-red-500 text-sm">{error}</p>}

// {success && <p className="text-green-500 text-sm">{success}</p>}

// <button
// type="submit"
// className="w-full bg-emerald-600 text-white py-3 rounded-xl"
// >
// Register
// </button>

// </form>

// </div>

// </div>

//   );
// }

// export default Register;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5001/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess("Account created successfully!");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError("Server error while connecting.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 to-slate-950 font-sans px-4 py-8">
      <div className="max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Logo & Header (Added to match Login) */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500/20 border border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-400 mx-auto mb-6 shadow-xl shadow-blue-900/20 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
            <ShieldCheck size={36} />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
            Create Account
          </h2>
          <p className="text-slate-400 text-sm">
            Join the Cattle AI platform to monitor your livestock.
          </p>
        </div>

        {/* Register Card */}
        <form 
          onSubmit={handleSubmit} 
          className="bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-800 relative overflow-hidden"
        >
          {/* Subtle top highlight */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>

          <div className="space-y-5">

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="text"
                  placeholder="Dr. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors text-white placeholder-slate-600 shadow-inner"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="email"
                  placeholder="doctor@veterinary.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors text-white placeholder-slate-600 shadow-inner"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors text-white placeholder-slate-600 shadow-inner"
                  required
                />
              </div>
            </div>

            {/* Error / Success Messages */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium p-3 rounded-xl flex items-center justify-center animate-in fade-in">
                {error}
              </div>
            )}
            
            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium p-3 rounded-xl flex items-center justify-center gap-2 animate-in fade-in">
                <CheckCircle2 size={16} /> {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-70 text-white font-medium py-3.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-blue-900/50 focus:outline-none flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : success ? (
                "Redirecting..."
              ) : (
                <>Register Account <ArrowRight size={18} /></>
              )}
            </button>

          </div>
        </form>

        <p className="text-sm text-center text-slate-400 mt-8">
          Already have an account? 
          <span
            onClick={() => navigate("/login")}
            className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer ml-2 transition-colors"
          >
            Sign in instead
          </span>
        </p>

      </div>
    </div>
  );
}

export default Register;