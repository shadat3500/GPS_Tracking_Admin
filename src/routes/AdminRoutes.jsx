/* eslint-disable react/prop-types */
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Matches exactly what the server stores in user.role
const ALLOWED_ROLES = ["admin", "superAdmin", "superadmin", "ADMIN"];

const AdminRoutes = ({ children }) => {
  const { token, user } = useSelector((state) => state.auth);

  // Also fallback to localStorage in case redux-persist hasn't rehydrated yet
  const storedToken = token || localStorage.getItem("token");
  const storedUser  = user  || (() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  })();

  if (!storedToken) {
    return <Navigate to="/auth/login" replace />;
  }

  // If user role data exists, check it; otherwise allow through (let server reject)
  if (storedUser?.role && !ALLOWED_ROLES.includes(storedUser.role)) {
    return <Navigate to="/auth/login" replace />;
  }

  return <>{children}</>;
};

export default AdminRoutes;
