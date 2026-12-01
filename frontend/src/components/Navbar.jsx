import { Link, useNavigate } from "react-router-dom";
import {
  House,
  Gamepad2,
  History,
  UserRound,
  LogOut,
  LogIn,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout failed", error);
      toast.error("Logout failed, please try again");
    }
  };
  return (
    <nav
      className="sticky top-0 z-50 bg-gray-950 border-b border-gray-800 px-4 sm:px-6
     py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <Link
        to="/"
        className="text-lg sm:text-2xl whitespace-nowrap font-bold text-cyan-400"
      >
        HavenPlay
      </Link>

      <div className="flex items-center justify-around sm:justify-end gap-2 sm:gap-6 w-full sm:w-auto">
        {!loading && user && (
          <Link
            to="/profile"
            title="View Profile"
            className="flex items-center gap-2"
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover border-2 border-cyan-400"
              />
            ) : (
              <UserRound
                size={18}
                className="flex items-center gap-2 text-gray-300 hover:text-cyan-400
              transition-colors duration-200 font-me"
              />
            )}
            <span className="text-gray-300 font-medium hidden sm:inline hover:text-cyan-400">
              Account Settings
            </span>
          </Link>
        )}
        <Link
          to={"/"}
          className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors duration-200 font-medium"
        >
          <House size={18} />
          <span className="hidden sm:inline">Home</span>
        </Link>

        <Link
          to={"/play"}
          className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors duration-200 font-medium"
        >
          <Gamepad2 size={18} />
          <span className="hidden sm:inline">Play</span>
        </Link>

        <Link
          to={"/history"}
          className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors duration-200 font-medium"
        >
          <History size={18} />
          <span className="hidden sm:inline">History</span>
        </Link>

        {!loading &&
          (user ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-300 hover:text-red-400 transition-colors duration-200 font-medium"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <Link
              to="/account"
              className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors duration-200 font-medium"
            >
              <LogIn size={18} />
              <span className="hidden sm:inline">Login</span>
            </Link>
          ))}
      </div>
    </nav>
  );
};

export default Navbar;
