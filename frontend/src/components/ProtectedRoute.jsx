import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const ProtectedRoute = ({ children, requiredUltimateAccess = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[calc(100dvh-60px)] bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-700 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Checking your access...</p>
        </div>
      </div>
    );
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
