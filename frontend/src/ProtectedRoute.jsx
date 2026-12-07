import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");

  // if token is missing or invalid → redirect to login
  if (!token || token === "undefined" || token === "null") {
    return <Navigate to="/login" replace />;
  }

   const role = localStorage.getItem("role");
  if(requiredRole && role !== requiredRole){
    return <Navigate to="/charging" />
  }

  // if token exists → grant access
  return children;
}
