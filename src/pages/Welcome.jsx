import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle, Users, Zap } from "lucide-react";

export default function Welcome() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const floatingVariants = {
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const features = [
    {
      icon: MessageCircle,
      title: "Real-time Chat",
      description: "Send and receive messages instantly",
    },
    {
      icon: Users,
      title: "Find Friends",
      description: "Discover and connect with users",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Built for speed and reliability",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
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

      <motion.div
        className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-[128px] opacity-50"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 6, repeat: Infinity }}
      />

      {/* Main Content */}
      <motion.div
        className="relative z-10 w-full max-w-md"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div
          className="mb-8 flex justify-center"
          variants={itemVariants}
        >
          <motion.div
            className="h-16 w-16 bg-gradient-to-tr from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.6)]"
            variants={floatingVariants}
            initial="initial"
            animate="animate"
          >
            <MessageCircle className="w-8 h-8 text-white" />
          </motion.div>
        </motion.div>

        {/* Heading */}
        <motion.div className="text-center mb-6" variants={itemVariants}>
          <h1 className="text-4xl sm:text-5xl font-black text-white drop-shadow-lg mb-3">
            Welcome to{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400">
              ChatSphere
            </span>
          </h1>
          <p className="text-slate-300 text-lg sm:text-xl leading-relaxed font-light">
            Connect instantly. Share freely. Chat{" "}
            <span className="text-white font-semibold">beautifully.</span>
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div className="grid grid-cols-1 gap-4 mb-10" variants={itemVariants}>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4 hover:border-green-500/50 transition-all"
                whileHover={{
                  borderColor: "rgba(139, 92, 246, 0.5)",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.6 }}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-white text-sm">
                      {feature.title}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Button Group */}
        <motion.div className="flex flex-col gap-4" variants={itemVariants}>
          {/* Sign Up Button */}
          <motion.button
            onClick={() => navigate("/signup")}
            className="group relative w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-lg shadow-lg border border-white/10 overflow-hidden"
            whileHover={{
              scale: 1.02,
              boxShadow: "0 0 30px rgba(79, 70, 229, 0.6)",
            }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Create Account
              <motion.span
                className="transition-transform"
                whileHover={{ x: 5 }}
              >
                <ArrowRight className="w-5 h-5" />
              </motion.span>
            </span>
            <motion.div
              className="absolute inset-0 h-full w-full rounded-xl opacity-0 group-hover:opacity-10"
              whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
            />
          </motion.button>

          {/* Login Button */}
          <motion.button
            onClick={() => navigate("/login")}
            className="group relative w-full py-3.5 px-6 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-lg shadow-lg border border-white/20 transition-all backdrop-blur-sm overflow-hidden"
            whileHover={{
              scale: 1.02,
              borderColor: "rgba(167, 139, 250, 0.5)",
            }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Sign In
              <motion.span
                className="transition-transform"
                whileHover={{ x: 5 }}
              >
                <ArrowRight className="w-5 h-5" />
              </motion.span>
            </span>
          </motion.button>
        </motion.div>

        {/* Footer Text */}
        <motion.p
          className="text-center text-slate-400 text-sm mt-8"
          variants={itemVariants}
        >
          No credit card required • Free forever • Join thousands of users
        </motion.p>
      </motion.div>
    </div>
  );
}