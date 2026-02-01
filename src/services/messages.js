import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL + "/api/v1/message",
  withCredentials: true, // important for cookies
});

// Send a message with optional attachment
export const sendMessage = async (receiverId, formDataOrMessage, attachment = null) => {
  let res;
  
  if (formDataOrMessage instanceof FormData) {
    // Using FormData (new method with file upload)
    res = await API.post(`/send/${receiverId}`, formDataOrMessage, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  } else {
    // Legacy method (backward compatible)
    const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;
    
    let attachmentData = null;
    if (attachment) {
      if (attachment.data && attachment.data.length > MAX_ATTACHMENT_SIZE) {
        throw new Error("Attachment size exceeds 5MB limit");
      }
      attachmentData = attachment;
    }
    
    const data = {
      message: formDataOrMessage,
      attachment: attachmentData,
    };
    res = await API.post(`/send/${receiverId}`, data);
  }
  
  return res.data;
};

// Get messages with a specific user
export const getMessages = async (receiverId) => {
  const res = await API.get(`/${receiverId}`);
  return res.data;
};

// Get all conversations for logged-in user
export const getConversations = async () => {
  const res = await API.get("/conversations");
  return res.data;
};