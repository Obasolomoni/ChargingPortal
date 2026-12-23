import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import ChangePassword from "./pages/ChangePassword/ChangePassword";
import Charging from "./pages/Charging/Charging";
import StartSession from "./pages/StartSession/StartSession";
import RegisteredUser from "./pages/RegisteredUsers/RegisteredUsers";
import Dashboard from "./pages/Dashboard/DashboardStats";
import ProtectedRoute from "./ProtectedRoute"; // ✅ Ensure this matchess your file name
import "./index.css";
import ForgotPassword from "./pages/ForgotPasword/forgotPassword";
import ResetPassword from "./pages/ResetPassword/resetPassword";

export default function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/create" element={<StartSession />} />
          <Route path="/registeredUser" element={<RegisteredUser />} />
          <Route path="/adminDashboard" requiredRole="admin" element={<ProtectedRoute> <Dashboard /> </ProtectedRoute>}/>
          <Route path="/changePassword" element={<ChangePassword />} />
          <Route path="/forgotPassword" element={<ForgotPassword />} />
          <Route path="/resetPassword/:token" element={<ResetPassword />} />

          {/* Protected Route */}
          <Route
            path="/charging"
            element={
              <ProtectedRoute>
                <Charging />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </>
  );
}
