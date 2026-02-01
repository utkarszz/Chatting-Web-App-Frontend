import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUsers } from "../hooks/useUsers";
import { useMessages } from "../hooks/useMessages";
import { useConversations } from "../hooks/useConversations";
import { sendMessage } from "../services/messages";
import { logout } from "../services/auth";
import { useSocket } from "../context/SocketContext";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import MessageConfirmationModal from "../components/MessageConfirmationModal";
import {
  Search,
  Send,
  Settings,
  X,
  MessageCircle,
  ArrowLeft,
  Paperclip,
  Image,
  File,
  Mic,
  Edit,
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const users = useUsers();
  const [selectedUser, setSelectedUser] = useState(null);
  const [pendingUser, setPendingUser] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [refreshConversations, setRefreshConversations] = useState(0);
  const socket = useSocket();
  const { theme } = useTheme();
  const messagesEndRef = useRef(null);
  const messageContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const { conversations, loading, setConversations } = useConversations(refreshConversations);

  const isDark = theme === "dark";

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return users.filter((u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const initialMessages = useMessages(selectedUser?._id);
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (!socket) return;
    
    // Handle initial online users list
    socket.on("onlineUsers", (userIds) => {
      const onlineUsersMap = {};
      userIds.forEach((userId) => {
        onlineUsersMap[userId] = true;
      });
      setOnlineUsers(onlineUsersMap);
      console.log("📋 Online users:", userIds);
    });

    socket.on("message", (msg) => {
      // Update messages if this conversation is currently open
      if (
        selectedUser &&
        (msg.senderId === selectedUser._id || msg.receiverId === selectedUser._id)
      ) {
        // Check for duplicates before adding
        setMessages((prev) => {
          const exists = prev.some((m) => m._id === msg._id);
          if (exists) {
            return prev; // Don't add duplicate
          }
          return [...prev, msg];
        });
      }

      // Update conversations list in real-time
      const currentUserId = localStorage.getItem("userId");
      const otherUserId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId;
      
      setConversations((prev) => {
        // Find if conversation already exists
        const existingIndex = prev.findIndex((conv) => conv.user._id === otherUserId);
        
        if (existingIndex !== -1) {
          // Update existing conversation
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            lastMessage: {
              message: msg.message,
              createdAt: msg.createdAt,
              senderId: msg.senderId,
            },
            updatedAt: new Date(),
          };
          // Move to top
          const [movedConv] = updated.splice(existingIndex, 1);
          return [movedConv, ...updated];
        } else {
          // New conversation - refresh to get full data
          setRefreshConversations((prev) => prev + 1);
          return prev;
        }
      });
    });

    socket.on("userOnline", (userId) => {
      setOnlineUsers((prev) => ({ ...prev, [userId]: true }));
      console.log("✅ User online:", userId);
    });

    socket.on("userOffline", (userId) => {
      setOnlineUsers((prev) => ({ ...prev, [userId]: false }));
      console.log("❌ User offline:", userId);
    });

    return () => {
      socket.off("onlineUsers");
      socket.off("message");
      socket.off("userOnline");
      socket.off("userOffline");
    };
  }, [socket, selectedUser, setConversations]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // GSAP animation for new messages
  useEffect(() => {
    if (messageContainerRef.current) {
      const messageElements = messageContainerRef.current.querySelectorAll(
        "[data-message-id]"
      );
      const lastMessage = messageElements[messageElements.length - 1];
      if (lastMessage) {
        gsap.from(lastMessage, {
          opacity: 0,
          y: 20,
          duration: 0.4,
          ease: "power3.out",
        });
      }
    }
  }, [messages]);

  const handleSelectUser = (user) => {
    setPendingUser(user);
  };

  const handleConfirmMessage = () => {
    setSelectedUser(pendingUser);
    setPendingUser(null);
    setSearchQuery("");
    gsap.to(".chat-main", {
      opacity: 1,
      duration: 0.3,
      ease: "power2.inOut",
    });
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const MAX_SIZE = 5 * 1024 * 1024;
      if (file.size > MAX_SIZE) {
        alert("File size exceeds 5MB limit");
        return;
      }
      setAttachment({
        name: file.name,
        type: file.type,
        file: file,
      });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    
    try {
      const formData = new FormData();
      formData.append("message", newMessage);
      if (attachment?.file) {
        formData.append("file", attachment.file);
      }
      
      const res = await sendMessage(selectedUser._id, formData);
      if (res && res.newMessage) {
        setNewMessage("");
        setAttachment(null);
        // Add message immediately for instant feedback (optimistic UI)
        setMessages((prev) => {
          // Check for duplicates
          const exists = prev.some((m) => m._id === res.newMessage._id);
          if (exists) return prev;
          return [...prev, res.newMessage];
        });
        
        // No need to emit socket - backend already handles it
        // The backend emits to both sender and receiver after saving
        
        // Update conversations list immediately
        const currentUserId = localStorage.getItem("userId");
        setConversations((prev) => {
          const existingIndex = prev.findIndex((conv) => conv.user._id === selectedUser._id);
          
          if (existingIndex !== -1) {
            const updated = [...prev];
            updated[existingIndex] = {
              ...updated[existingIndex],
              lastMessage: {
                message: res.newMessage.message,
                createdAt: res.newMessage.createdAt,
                senderId: currentUserId,
              },
              updatedAt: new Date(),
            };
            // Move to top
            const [movedConv] = updated.splice(existingIndex, 1);
            return [movedConv, ...updated];
          } else {
            // New conversation
            setRefreshConversations((prev) => prev + 1);
            return prev;
          }
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div
      className={`flex h-screen ${
        isDark
          ? "bg-gradient-to-br from-slate-950 via-green-950 to-slate-950"
          : "bg-gradient-to-br from-slate-50 via-green-50 to-slate-50"
      } text-slate-200 overflow-hidden`}
    >
      {/* Message Confirmation Modal */}
      <MessageConfirmationModal
        isOpen={!!pendingUser}
        user={pendingUser}
        onConfirm={handleConfirmMessage}
        onCancel={() => setPendingUser(null)}
        isDark={isDark}
      />

      {/* SIDEBAR */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3 }}
        className={`w-full md:w-96 ${
          isDark
            ? "border-slate-700/50 bg-slate-900/30 backdrop-blur-xl"
            : "border-slate-300/50 bg-white/40 backdrop-blur-xl"
        } border-r flex flex-col transition-all duration-300`}
      >
        {/* Sidebar Header */}
        <div
          className={`p-5 border-b ${
            isDark
              ? "border-slate-700/30 bg-slate-800/30"
              : "border-slate-300/30 bg-white/30"
          } flex justify-between items-center`}
        >
          <div>
            <h2
              className={`text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-400`}
            >
              Messages
            </h2>
            <p
              className={`text-xs ${
                isDark ? "text-slate-500" : "text-slate-600"
              }`}
            >
              {conversations.length > 0 ? `${conversations.length} conversation${conversations.length !== 1 ? "s" : ""}` : "Search to start chatting"}
            </p>
          </div>
          <div className="flex gap-2">
            <motion.button
              onClick={() => navigate("/profile")}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-lg transition-colors ${
                isDark
                  ? "hover:bg-slate-700/50 text-slate-400 hover:text-green-400"
                  : "hover:bg-slate-300/50 text-slate-600 hover:text-green-600"
              }`}
            >
              <Edit className="w-5 h-5" />
            </motion.button>
            <motion.button
              onClick={() => navigate("/settings")}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-lg transition-colors ${
                isDark
                  ? "hover:bg-slate-700/50 text-slate-400 hover:text-green-400"
                  : "hover:bg-slate-300/50 text-slate-600 hover:text-green-600"
              }`}
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* SEARCH BAR - Always Visible */}
        <motion.div
          className="p-4 border-b"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="relative group">
            <Search className={`absolute left-3 top-3 w-4 h-4 ${
              isDark ? "text-slate-500" : "text-slate-600"
            } group-focus-within:text-green-400`} />
            <input
              type="text"
              placeholder="Search username or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full ${
                isDark
                  ? "bg-slate-800/40 border-slate-700/30 text-slate-200 placeholder-slate-500"
                  : "bg-white/40 border-slate-300/30 text-slate-800 placeholder-slate-600"
              } border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all`}
            />
          </div>
          <p
            className={`text-xs mt-2 ${
              isDark ? "text-slate-500" : "text-slate-600"
            }`}
          >
            {filteredUsers.length > 0
              ? `${filteredUsers.length} user${filteredUsers.length !== 1 ? "s" : ""} found`
              : searchQuery
              ? "No users found"
              : "Start typing to search"}
          </p>
        </motion.div>

        {/* USER LIST - Conversations or Search Results */}
        <AnimatePresence mode="wait">
          <motion.ul
            key={searchQuery ? "search" : "conversations"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 overflow-y-auto ${
              isDark ? "" : "custom-scrollbar-light"
            } custom-scrollbar`}
          >
            {searchQuery ? (
              // Show search results when searching
              filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <motion.li
                    key={user._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleSelectUser(user)}
                    className={`mx-2 my-1 p-3 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-3 ${
                      selectedUser?._id === user._id
                        ? isDark
                          ? "bg-gradient-to-r from-violet-600/40 to-indigo-600/40 border border-green-400/30 shadow-lg shadow-green-500/20"
                          : "bg-gradient-to-r from-violet-200/40 to-indigo-200/40 border border-green-400/50 shadow-lg shadow-green-500/20"
                        : isDark
                        ? "hover:bg-slate-700/30 border border-transparent hover:border-slate-600/30"
                        : "hover:bg-slate-200/30 border border-transparent hover:border-slate-300/30"
                    }`}
                  >
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.05 }}
                    >
                      <img
                        src={user.profilePhoto}
                        alt=""
                        className="w-12 h-12 rounded-full border-2 border-green-500/30 object-cover"
                      />
                      {onlineUsers[user._id] && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-950 rounded-full"></div>
                      )}
                    </motion.div>
                    <div className="flex-1 overflow-hidden">
                      <p
                        className={`font-bold truncate ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {user.fullName}
                      </p>
                      <p
                        className={`text-xs truncate ${
                          isDark ? "text-slate-400" : "text-slate-600"
                        }`}
                      >
                        @{user.username}
                      </p>
                    </div>
                  </motion.li>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex justify-center items-center h-32 text-center p-4 ${
                    isDark ? "text-slate-500" : "text-slate-600"
                  }`}
                >
                  <div>
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No users match your search</p>
                    <p className="text-xs opacity-75">Try a different username</p>
                  </div>
                </motion.div>
              )
            ) : loading ? (
              // Show loading state
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex justify-center items-center h-32 ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`}
              >
                <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${
                  isDark ? "border-green-400" : "border-green-600"
                }`}></div>
              </motion.div>
            ) : conversations.length > 0 ? (
              // Show conversations list
              conversations.map((conv, index) => (
                <motion.li
                  key={conv._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleSelectUser(conv.user)}
                  className={`mx-2 my-1 p-3 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-3 ${
                    selectedUser?._id === conv.user._id
                      ? isDark
                        ? "bg-gradient-to-r from-violet-600/40 to-indigo-600/40 border border-green-400/30 shadow-lg shadow-green-500/20"
                        : "bg-gradient-to-r from-violet-200/40 to-indigo-200/40 border border-green-400/50 shadow-lg shadow-green-500/20"
                      : isDark
                      ? "hover:bg-slate-700/30 border border-transparent hover:border-slate-600/30"
                      : "hover:bg-slate-200/30 border border-transparent hover:border-slate-300/30"
                  }`}
                >
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                  >
                    <img
                      src={conv.user.profilePhoto}
                      alt=""
                      className="w-12 h-12 rounded-full border-2 border-green-500/30 object-cover"
                    />
                    {onlineUsers[conv.user._id] && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-950 rounded-full"></div>
                    )}
                  </motion.div>
                  <div className="flex-1 overflow-hidden">
                    <p
                      className={`font-bold truncate ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {conv.user.fullName}
                    </p>
                    {conv.lastMessage && (
                      <p
                        className={`text-xs truncate ${
                          isDark ? "text-slate-400" : "text-slate-600"
                        }`}
                      >
                        {conv.lastMessage.senderId === localStorage.getItem("userId") ? "You: " : ""}
                        {conv.lastMessage.message}
                      </p>
                    )}
                  </div>
                  {conv.lastMessage && (
                    <span className={`text-[10px] ${isDark ? "text-slate-500" : "text-slate-600"}`}>
                      {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </motion.li>
              ))
            ) : (
              // Show empty state
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex justify-center items-center h-32 text-center p-4 ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`}
              >
                <div>
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">No chats yet</p>
                  <p className="text-xs opacity-75">Search for a user to start</p>
                </div>
              </motion.div>
            )}
          </motion.ul>
        </AnimatePresence>
      </motion.aside>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col bg-gradient-to-b from-transparent to-black/10 relative">
        <AnimatePresence mode="wait">
          {selectedUser ? (
            <motion.div
              key={selectedUser._id}
              className="chat-main flex flex-col h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Chat Header */}
              <motion.header
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className={`p-4 border-b ${
                  isDark
                    ? "border-slate-700/30 bg-slate-800/30 backdrop-blur-md"
                    : "border-slate-300/30 bg-white/30 backdrop-blur-md"
                } flex items-center justify-between`}
              >
                <div className="flex items-center gap-3">
                  <motion.button
                    onClick={() => {
                      setSelectedUser(null);
                      setSearchQuery("");
                    }}
                    className={`p-2 rounded-lg md:hidden transition-colors ${
                      isDark
                        ? "hover:bg-slate-700/50 text-slate-400"
                        : "hover:bg-slate-300/50 text-slate-600"
                    }`}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </motion.button>
                  <motion.img
                    src={selectedUser.profilePhoto}
                    className="w-10 h-10 rounded-full border border-green-400/30 object-cover"
                    alt=""
                    whileHover={{ scale: 1.1 }}
                  />
                  <div>
                    <h2
                      className={`font-bold leading-tight ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {selectedUser.fullName}
                    </h2>
                    <p className={`text-xs ${
                      onlineUsers[selectedUser._id]
                        ? "text-green-400"
                        : "text-slate-500"
                    }`}>
                      {onlineUsers[selectedUser._id] ? "Online" : "Offline"}
                    </p>
                  </div>
                </div>
                <motion.button
                  onClick={() => navigate("/settings")}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-2 rounded-lg transition-colors ${
                    isDark
                      ? "hover:bg-slate-700/50 text-slate-400"
                      : "hover:bg-slate-300/50 text-slate-600"
                  }`}
                >
                  <Settings className="w-5 h-5" />
                </motion.button>
              </motion.header>

              {/* MESSAGES AREA */}
              <motion.div
                ref={messageContainerRef}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className={`flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 ${
                  isDark ? "custom-scrollbar" : "custom-scrollbar-light"
                }`}
              >
                <AnimatePresence>
                  {messages.length > 0 ? (
                    messages.map((msg, index) => {
                      const isMe = msg.senderId !== selectedUser._id;
                      return (
                        <motion.div
                          key={msg._id}
                          data-message-id={msg._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`flex ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            className={`max-w-[75%] sm:max-w-[60%] p-3 px-4 rounded-2xl shadow-lg transition-all ${
                              isMe
                                ? isDark
                                  ? "bg-gradient-to-tr from-green-600 to-emerald-600 text-white rounded-tr-none"
                                  : "bg-gradient-to-tr from-green-500 to-emerald-500 text-white rounded-tr-none"
                                : isDark
                                ? "bg-slate-700/40 backdrop-blur-md text-slate-200 rounded-tl-none border border-slate-600/30"
                                : "bg-slate-200/40 backdrop-blur-md text-slate-800 rounded-tl-none border border-slate-300/30"
                            }`}
                          >
                            <p className="text-sm leading-relaxed break-words">
                              {msg.message}
                            </p>
                            {msg.attachment && (
                              <div className={`mt-2 p-2 rounded-lg ${
                                isMe ? "bg-black/20" : isDark ? "bg-slate-600/30" : "bg-slate-300/30"
                              }`}>
                                {msg.attachment.type?.startsWith("image/") ? (
                                  <img
                                    src={`data:${msg.attachment.type};base64,${msg.attachment.data}`}
                                    alt={msg.attachment.name}
                                    className="max-w-full rounded-lg mb-1"
                                  />
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <Paperclip className="w-4 h-4" />
                                    <span className="text-xs flex-1 truncate">
                                      {msg.attachment.name}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                            <span
                              className={`text-[10px] mt-1 block text-right ${
                                isMe ? "opacity-70" : "opacity-50"
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </motion.div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`flex justify-center items-center h-full text-center ${
                        isDark ? "text-slate-500" : "text-slate-600"
                      }`}
                    >
                      <div>
                        <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm font-medium">
                          No messages yet
                        </p>
                        <p className="text-xs opacity-75">
                          Start the conversation!
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </motion.div>

              {/* Attachment Preview */}
              {attachment && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 mx-4 rounded-lg border ${
                    isDark
                      ? "bg-slate-700/30 border-slate-600/30"
                      : "bg-slate-200/30 border-slate-300/30"
                  } flex items-center justify-between`}
                >
                  <div className="flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-green-400" />
                    <span className="text-sm">{attachment.name}</span>
                  </div>
                  <button
                    onClick={() => setAttachment(null)}
                    className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {/* INPUT AREA */}
              <motion.form
                onSubmit={handleSend}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className={`p-4 border-t ${
                  isDark
                    ? "border-slate-700/30 bg-slate-800/20"
                    : "border-slate-300/30 bg-white/20"
                }`}
              >
                <div className="max-w-4xl mx-auto">
                  <div className="flex gap-2 sm:gap-3 mb-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      className="hidden"
                      accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
                    />
                    <motion.button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-2.5 rounded-lg transition-colors ${
                        isDark
                          ? "hover:bg-slate-700/50 text-slate-400 hover:text-green-400"
                          : "hover:bg-slate-300/50 text-slate-600 hover:text-green-600"
                      }`}
                      title="Attach file"
                    >
                      <Paperclip className="w-5 h-5" />
                    </motion.button>
                  </div>
                  <div className="flex gap-2 sm:gap-3">
                    <input
                      type="text"
                      placeholder={`Message @${selectedUser.username}...`}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className={`flex-1 ${
                        isDark
                          ? "bg-slate-700/40 border-slate-600/30 text-white placeholder-slate-500"
                          : "bg-white/40 border-slate-300/30 text-slate-900 placeholder-slate-600"
                      } border rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all`}
                    />
                    <motion.button
                      type="submit"
                      disabled={!newMessage.trim() || !selectedUser}
                      whileHover={!newMessage.trim() ? {} : { scale: 1.05 }}
                      whileTap={!newMessage.trim() ? {} : { scale: 0.95 }}
                      className={`${
                        newMessage.trim() && selectedUser
                          ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
                          : "bg-gray-400 cursor-not-allowed"
                      } disabled:opacity-50 text-white p-2.5 sm:p-3 px-4 sm:px-6 rounded-2xl font-bold transition-all shadow-lg shadow-green-600/20 active:scale-95 flex items-center gap-2`}
                    >
                      <span className="hidden sm:inline">Send</span>
                      <Send className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.form>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-slate-500"
            >
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 3, repeat: Infinity }}
                className={`w-20 h-20 rounded-full ${
                  isDark
                    ? "bg-slate-800/40"
                    : "bg-slate-200/40"
                } flex items-center justify-center mb-4 border ${
                  isDark ? "border-slate-700/30" : "border-slate-300/30"
                }`}
              >
                <MessageCircle
                  className={`w-10 h-10 ${
                    isDark ? "text-green-500/50" : "text-green-600/50"
                  }`}
                />
              </motion.div>
              <p
                className={`text-lg font-medium ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                ChatSphere
              </p>
              <p
                className={`text-sm ${
                  isDark ? "text-slate-500" : "text-slate-600"
                }`}
              >
                Search a user to start chatting
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}