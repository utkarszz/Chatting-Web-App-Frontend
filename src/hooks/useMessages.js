import { useEffect, useState } from "react";
import { getMessages } from "../services/messages";

export const useMessages = (receiverId) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!receiverId) return;

    (async () => {
      try {
        const data = await getMessages(receiverId);
        setMessages(data);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    })();
  }, [receiverId]);

  return messages;
};