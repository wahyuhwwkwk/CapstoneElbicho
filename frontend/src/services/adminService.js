import axios from "axios";

const API_URL = "http://localhost:5000/api/admin";

export const loginAdmin = async (data) => {
  const res = await axios.post(`${API_URL}/login`, data);
  localStorage.setItem("token", res.data.token);
  return res.data;
};
