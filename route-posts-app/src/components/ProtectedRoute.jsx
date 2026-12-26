import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("topost_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}