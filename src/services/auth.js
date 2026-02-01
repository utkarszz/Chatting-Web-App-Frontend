import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL + "/api/v1/user",
  withCredentials: true, // important for sending/receiving cookies
});

// Register new user
export const register = async (data) => {
  const res = await API.post("/register", data);
  return res.data;
};

// Login user
export const login = async (data) => {
  const res = await API.post("/login", data);
  if (res.data?._id) {
    localStorage.setItem("userId", res.data._id);
  }
  return res.data;
};

// Logout user
export const logout = async () => {
  const res = await API.get("/logout");
  localStorage.removeItem("userId");
  return res.data;
};

// Get other users
export const getOtherUsers = async () => {
  const res = await API.get("/");
  return res.data;
};

// Delete account
export const deleteAccount = async () => {
  const res = await API.delete("/delete");
  localStorage.removeItem("userId");
  return res.data;
};