import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import LoadingScreen from "./LoadingScreen";

const ProtectedRoute = ({ children, requiredUltimateAccess = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen message="Checking your access" />;
  }

  if (!user) {
    return (
      <Navigate to="/account" state={{ from: location.pathname }} replace />
    );
  }

  if (requiredUltimateAccess && !user.hasUltimateAccess) {
    return <Navigate to="/ultimate-purchase" replace />;
  }

  return children;
};

export default ProtectedRoute;
