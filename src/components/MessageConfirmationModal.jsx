import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";

export default function MessageConfirmationModal({
  isOpen,
  user,
  onConfirm,
  onCancel,
  isDark,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className={`${
              isDark
                ? "bg-slate-900/95 border-slate-700/50"
                : "bg-white border-slate-200"
            } border backdrop-blur-xl rounded-2xl p-6 sm:p-8 max-w-sm shadow-2xl`}
          >
            {/* Close Button */}
            <button
              onClick={onCancel}
              className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${
                isDark
                  ? "hover:bg-slate-700/50 text-slate-400"
                  : "hover:bg-slate-100 text-slate-600"
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
              className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6"
            >
              <MessageCircle className="w-8 h-8 text-violet-400" />
            </motion.div>

            {/* Content */}
            <h3
              className={`text-2xl font-black text-center mb-2 ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Message {user?.fullName}?
            </h3>

            {/* User Info */}
            <div
              className={`bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border ${
                isDark
                  ? "border-green-500/20"
                  : "border-green-400/30"
              } rounded-lg p-4 my-6`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={user?.profilePhoto}
                  alt={user?.fullName}
                  className="w-12 h-12 rounded-full object-cover border-2 border-green-500/30"
                />
                <div>
                  <p
                    className={`font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {user?.fullName}
                  </p>
                  <p
                    className={`text-sm ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    @{user?.username}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <p
              className={`text-center text-sm mb-8 ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Start a conversation with {user?.fullName} to share messages and files.
            </p>

            {/* Buttons */}
            <div className="flex gap-3">
              <motion.button
                onClick={onCancel}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-2.5 rounded-lg font-semibold transition-all ${
                  isDark
                    ? "bg-slate-800/50 hover:bg-slate-700/50 text-slate-200"
                    : "bg-slate-200/50 hover:bg-slate-300/50 text-slate-800"
                }`}
              >
                Cancel
              </motion.button>
              <motion.button
                onClick={onConfirm}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 py-2.5 rounded-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-violet-500 hover:to-indigo-500 text-white transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Message
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
