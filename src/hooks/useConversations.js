import { useEffect, useState } from "react";
import { getConversations } from "../services/messages";

export const useConversations = (refresh) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getConversations();
        setConversations(data);
      } catch (err) {
        console.error("Error fetching conversations:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  return { conversations, loading, setConversations };
};
