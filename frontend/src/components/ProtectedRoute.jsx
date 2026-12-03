import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const ProtectedRoute = ({ childern, requiredUltimateAccess = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/account" replace />;
  }

  if (requiredUltimateAccess && !user.hasUltimateAccess) {
    return <Navigate to="/ultimate-purchase" replace />;
  }


  return childern;
};

export default ProtectedRoute;
