import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import axios from "axios";
import {
  User,
  Mail,
  Camera,
  ArrowLeft,
  Save,
  Loader,
} from "lucide-react";

export default function EditProfile() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    profilePhoto: "",
  });

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/user/profile`,
          { withCredentials: true }
        );
        setUser(res.data);
        setFormData({
          fullName: res.data.fullName,
          email: res.data.email,
          username: res.data.username,
          profilePhoto: res.data.profilePhoto,
        });
        setPreviewImage(res.data.profilePhoto);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch user info:", error);
        setLoading(false);
      }
    };
    fetchUserInfo();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData({ ...formData, profilePhoto: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/v1/user/profile`,
        formData,
        { withCredentials: true }
      );
      navigate("/home");
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const bgClass = isDark
    ? "bg-gradient-to-br from-slate-950 via-green-950 to-slate-950"
    : "bg-gradient-to-br from-slate-50 via-green-50 to-slate-50";
  const cardBgClass = isDark
    ? "bg-slate-900/50 border-slate-700/50"
    : "bg-white border-slate-200";
  const textClass = isDark ? "text-slate-200" : "text-slate-800";

  if (loading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <Loader className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgClass} p-4 sm:p-8`}>
      <div className="max-w-2xl mx-auto">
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
            Edit Profile
          </h1>
        </motion.div>

        {/* Profile Photo Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8 mb-6`}
        >
          <h2 className={`text-xl font-bold ${textClass} mb-6`}>
            Profile Picture
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* Image Preview */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative group"
            >
              <img
                src={previewImage}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-green-500/30 shadow-lg"
              />
              <label className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                <Camera className="w-8 h-8 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </motion.div>

            <div className="flex-1 text-center sm:text-left">
              <p className={`${textClass} font-semibold mb-2`}>
                Change Profile Picture
              </p>
              <p
                className={`text-sm ${
                  isDark ? "text-slate-400" : "text-slate-600"
                } mb-4`}
              >
                Click the image above to upload a new photo (JPG, PNG)
              </p>
              <label className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer transition-all inline-block">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </motion.div>

        {/* User Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${cardBgClass} border backdrop-blur-xl rounded-2xl p-6 sm:p-8 mb-6`}
        >
          <h2 className={`text-xl font-bold ${textClass} mb-6`}>
            Account Information
          </h2>

          <div className="space-y-5">
            {/* Full Name */}
            <div>
              <label className={`text-sm font-semibold ${
                isDark ? "text-slate-400" : "text-slate-600"
              } block mb-2`}>
                Full Name
              </label>
              <div className="relative">
                <User className={`absolute left-3 top-3 w-4 h-4 ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`} />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2.5 ${
                    isDark
                      ? "bg-slate-800/40 border-slate-700/50 text-white"
                      : "bg-white/40 border-slate-300/50 text-slate-900"
                  } border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all`}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className={`text-sm font-semibold ${
                isDark ? "text-slate-400" : "text-slate-600"
              } block mb-2`}>
                Email Address
              </label>
              <div className="relative">
                <Mail className={`absolute left-3 top-3 w-4 h-4 ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2.5 ${
                    isDark
                      ? "bg-slate-800/40 border-slate-700/50 text-white"
                      : "bg-white/40 border-slate-300/50 text-slate-900"
                  } border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all`}
                />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className={`text-sm font-semibold ${
                isDark ? "text-slate-400" : "text-slate-600"
              } block mb-2`}>
                Username
              </label>
              <div className="relative">
                <User className={`absolute left-3 top-3 w-4 h-4 ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`} />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  disabled
                  className={`w-full pl-10 pr-4 py-2.5 ${
                    isDark
                      ? "bg-slate-800/20 border-slate-700/50 text-slate-500"
                      : "bg-slate-200/20 border-slate-300/50 text-slate-600"
                  } border rounded-lg cursor-not-allowed opacity-60`}
                />
              </div>
              <p className={`text-xs mt-1 ${
                isDark ? "text-slate-500" : "text-slate-600"
              }`}>
                Username cannot be changed
              </p>
            </div>
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.button
          onClick={handleSave}
          disabled={saving}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
