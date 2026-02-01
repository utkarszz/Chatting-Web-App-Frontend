import { useState } from "react";
import { motion } from "framer-motion";
import { register } from "../services/auth";
import { User, Mail, Lock, Users, AlertCircle, CheckCircle } from "lucide-react";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [gender, setGender] = useState("Male");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register({
        fullName,
        email,
        username,
        password,
        confirmPassword,
        gender,
      });
      setSuccess(res.message);
      setError("");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } catch (err) {
      setError("Signup failed. Please check your inputs.");
      setSuccess("");
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <motion.div
        className="absolute top-0 left-[-10%] w-72 h-72 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-[128px] opacity-70"
        animate={{
          x: [0, 30, 0],
          y: [0, -30, 0],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      <motion.div
        className="absolute bottom-0 right-[-10%] w-72 h-72 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-[128px] opacity-70"
        animate={{
          x: [0, -30, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
      />

      {/* SIGNUP CARD */}
      <motion.div
        className="relative z-10 w-full max-w-sm bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-6 sm:p-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center mb-8" variants={itemVariants}>
          <motion.div
            className="inline-block p-3 rounded-lg bg-gradient-to-tr from-violet-500/20 to-fuchsia-500/20 border border-green-500/30 mb-4"
            whileHover={{ scale: 1.1, rotate: 10 }}
          >
            <Users className="w-6 h-6 text-green-400" />
          </motion.div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Join ChatSphere
          </h2>
          <p className="text-slate-400 text-sm">
            Create your account and start chatting
          </p>
        </motion.div>

        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-lg mb-4 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-500/10 border border-green-500/50 text-green-400 text-xs p-3 rounded-lg mb-4 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            {success}
          </motion.div>
        )}

        <motion.form onSubmit={handleSubmit} className="space-y-3.5" variants={itemVariants}>
          {/* Full Name */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Full Name
            </label>
            <motion.div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Email
            </label>
            <motion.div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="john@example.com"
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Username */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Username
            </label>
            <motion.div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="johndoe"
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all appearance-none cursor-pointer"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Password
            </label>
            <motion.div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-1.5">
              Confirm Password
            </label>
            <motion.div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="Confirm password"
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Sign Up Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(139,92,246,0.4)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full relative py-2.5 sm:py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Creating Account...
              </>
            ) : (
              <>
                Sign Up
                <Users className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </motion.form>

        {/* Footer */}
        <motion.p
          className="text-sm text-center mt-6 text-slate-400"
          variants={itemVariants}
        >
          Already have an account?{" "}
          <a
            href="/login"
            className="text-green-400 font-bold hover:text-violet-300 transition-colors"
          >
            Login
          </a>
        </motion.p>
      </motion.div>
    </div>
  );
}