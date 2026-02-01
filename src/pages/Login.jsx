import { useState } from "react";
import { motion } from "framer-motion";
import { login } from "../services/auth";
import { Lock, User, AlertCircle, ArrowRight } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login({ username, password });
      if (res) {
        window.location.href = "/home";
      }
    } catch (err) {
      setError("Invalid username or password");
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
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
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

      {/* LOGIN CARD */}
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
            <Lock className="w-6 h-6 text-green-400" />
          </motion.div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Welcome Back
          </h2>
          <p className="text-slate-400 text-sm">
            Sign in to ChatSphere
          </p>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs py-3 px-4 rounded-lg mb-6 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.form onSubmit={handleSubmit} className="space-y-4" variants={itemVariants}>
          {/* Username Input */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-2">
              Username
            </label>
            <motion.div className="relative group" whileFocus="focus">
              <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-500 group-focus-within:text-green-400 transition-colors" />
              <input
                type="text"
                placeholder="Enter your username"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Password Input */}
          <div>
            <label className="text-xs font-semibold text-slate-400 ml-1 block mb-2">
              Password
            </label>
            <motion.div className="relative group" whileFocus="focus">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-500 group-focus-within:text-green-400 transition-colors" />
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </motion.div>
          </div>

          {/* Login Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(139,92,246,0.4)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full relative py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Authenticating...
              </>
            ) : (
              <>
                Login
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </motion.form>

        {/* Footer */}
        <motion.p
          className="text-sm text-center mt-6 text-slate-400"
          variants={itemVariants}
        >
          Don't have an account?{" "}
          <a
            href="/signup"
            className="text-green-400 font-bold hover:text-violet-300 transition-colors"
          >
            Sign up
          </a>
        </motion.p>
      </motion.div>
    </div>
  );
}

function AnimatePresence({ children }) {
  return children;
}