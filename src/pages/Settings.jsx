import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { logout, deleteAccount } from "../services/auth";
import axios from "axios";
import { Moon, Sun, LogOut, Trash2, User, Mail, ArrowLeft, Palette } from "lucide-react";

export default function Settings() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/user/profile`,
          { withCredentials: true }
        );
        setUser(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch user info:", error);
        setLoading(false);
      }
    };
    fetchUserInfo();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Are you sure? This action cannot be undone. All your data will be permanently deleted."
      )
    ) {
      try {
        setDeleting(true);
        await deleteAccount();
        navigate("/login");
      } catch (error) {
        console.error("Failed to delete account:", error);
        alert("Failed to delete account. Please try again.");
        setDeleting(false);
      }
    }
  };

  const isDark = theme === "dark";
  const bgClass = isDark
    ? "bg-gradient-to-br from-slate-950 via-green-950 to-slate-950"
    : "bg-gradient-to-br from-slate-50 via-green-50 to-slate-50";
  const cardBgClass = isDark
    ? "bg-slate-900/50 border-slate-700/50"
    : "bg-white border-slate-200";
  const textClass = isDark ? "text-slate-200" : "text-slate-800";
  const mutedTextClass = isDark ? "text-slate-400" : "text-slate-600";

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  const themeOptions = [
    {
      id: "dark",
      name: "Dark",
      icon: Moon,
      gradient: "from-slate-800 to-slate-900",
      description: "Easy on the eyes",
    },
    {
      id: "light",
      name: "Light",
      icon: Sun,
      gradient: "from-slate-100 to-slate-200",
      description: "Bright and clean",
    },
  ];

  return (
    <div className={`min-h-screen ${bgClass} p-4 sm:p-8`}>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <button
            onClick={() => navigate("/home")}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? "hover:bg-slate-800 text-slate-400"
                : "hover:bg-slate-200 text-slate-600"
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1
            className={`text-3xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-400`}
          >
            Settings
          </h1>
        </motion.div>

        {/* Main Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div
              className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
                isDark ? "border-green-400" : "border-green-600"
              }`}
            ></div>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* User Info Section */}
            <motion.div
              variants={itemVariants}
              className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8 overflow-hidden relative`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-transparent to-indigo-500/10 pointer-events-none"></div>
              <div className="relative z-10">
                <h2 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                  <User className="w-5 h-5 text-green-400" />
                  Account Information
                </h2>

                <div className="space-y-4">
                  {/* Profile Picture with Info */}
                  <div className="flex items-start gap-4">
                    <img
                      src={user?.profilePhoto}
                      alt={user?.fullName}
                      className="w-20 h-20 rounded-full object-cover border-2 border-green-400/30"
                    />
                    <div className="flex-1">
                      <h3 className={`text-lg font-bold ${textClass} mb-1`}>
                        {user?.fullName || "N/A"}
                      </h3>
                      <p className={`text-sm ${mutedTextClass} mb-1`}>
                        @{user?.username || "N/A"}
                      </p>
                      <p className={`text-sm ${mutedTextClass} mb-3`}>
                        {user?.email || "N/A"}
                      </p>
                      <button
                        onClick={() => navigate("/profile")}
                        className="text-sm font-semibold bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg transition-all"
                      >
                        Edit Profile
                      </button>
                    </div>
                  </div>

                  {/* Theme Section Below */}
                </div>
              </div>
            </motion.div>

            {/* Theme Section */}
            <motion.div
              variants={itemVariants}
              className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8 overflow-hidden relative`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-transparent to-indigo-500/10 pointer-events-none"></div>
              <div className="relative z-10">
                <h2 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                  <Palette className="w-5 h-5 text-green-400" />
                  Appearance
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isActive = theme === option.id;
                    return (
                      <motion.button
                        key={option.id}
                        onClick={() => {
                          if (theme !== option.id) toggleTheme();
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          isActive
                            ? "border-green-500 bg-violet-500/10 shadow-lg shadow-green-500/20"
                            : isDark
                            ? "border-slate-700/50 bg-slate-800/30 hover:border-slate-600"
                            : "border-slate-300/50 bg-slate-200/30 hover:border-slate-400"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg bg-gradient-to-br ${option.gradient} flex items-center justify-center`}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="text-left">
                            <p className={`font-semibold ${textClass}`}>
                              {option.name}
                            </p>
                            <p className={`text-xs ${mutedTextClass}`}>
                              {option.description}
                            </p>
                          </div>
                          {isActive && (
                            <div className="ml-auto w-2 h-2 rounded-full bg-violet-400"></div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Logout Section */}
            <motion.div
              variants={itemVariants}
              className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-amber-500/20">
                    <LogOut className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className={`text-lg font-semibold ${textClass}`}>
                      Logout
                    </p>
                    <p className={`text-sm ${mutedTextClass}`}>
                      Sign out from your account
                    </p>
                  </div>
                </div>

                <motion.button
                  onClick={handleLogout}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 rounded-lg font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 transition-all"
                >
                  Logout
                </motion.button>
              </div>
            </motion.div>

            {/* Delete Account Section */}
            <motion.div
              variants={itemVariants}
              className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-red-500/20">
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className={`text-lg font-semibold ${textClass}`}>
                      Delete Account
                    </p>
                    <p className={`text-sm ${mutedTextClass}`}>
                      Permanently delete your account and all data
                    </p>
                  </div>
                </div>

                <motion.button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 rounded-lg font-semibold bg-red-500/20 hover:bg-red-500/30 text-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
