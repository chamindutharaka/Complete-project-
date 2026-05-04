import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { Outlet } from "react-router-dom";

function DashboardLayout() {
  return (
    // 1. Changed bg-slate-50 to bg-slate-950
    // 2. Changed text-slate-900 to text-slate-200 for default dark mode text
    <div className="flex h-screen overflow-hidden bg-slate-950 font-sans text-slate-200">
      
      <Sidebar />

      <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-950">
        
        <Navbar />

        {/* 3. Removed p-8 so the pages can touch the edges */}
        <main className="flex-1 overflow-y-auto bg-slate-950">
          {/* 4. Removed the max-w-7xl wrapper. Your individual pages will now handle their own width and padding! */}
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;