import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Monitoring from "./pages/Monitoring";
import Charts from "./pages/Charts";
import Diagnosis from "./pages/Diagnosis";
import Severity from "./pages/Severity";
import AdvancedDiagnosis from "./pages/AdvancedDiagnosis";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import RealtimeData from "./pages/RealtimeData";
import HistoryData from "./pages/HistoryData";

function App() {
  return (
    <AuthProvider>
      <Routes>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

         {/* Public route with layout */}
         <Route element={<DashboardLayout />}>
          <Route path="/realtime-data" element={<RealtimeData />} />
          <Route path="/history" element={<HistoryData />} />
        </Route>


        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          
          
          <Route path="/profile" element={<Profile />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/monitoring" element={<Monitoring />} />
          <Route path="/charts" element={<Charts />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/severity" element={<Severity />} />
          <Route path="/advanced-diagnosis" element={<AdvancedDiagnosis />} />
        </Route>

      </Routes>
    </AuthProvider>
  );
}

export default App;