import { useEffect, useState } from "react";
import { getOtherUsers } from "../services/auth";

export const useUsers = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getOtherUsers();
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    })();
  }, []);

  return users;
};