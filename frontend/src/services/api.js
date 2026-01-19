import axios from "axios";

const API_URL = "http://localhost:5000/api";

/* =========================
   AUTH HEADER (TAMBAHAN)
========================= */
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
};

/* =========================
   MENU API
========================= */

export const getMenuItems = async () => {
  const res = await axios.get(`${API_URL}/menu`);
  return res.data;
};

export const getMenuItem = async (id) => {
  const res = await axios.get(`${API_URL}/menu/${id}`);
  return res.data;
};

export const createMenuItem = async (formData) => {
  const res = await axios.post(`${API_URL}/menu`, formData, {
    headers: {
      ...getAuthHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const updateMenuItem = async (id, formData) => {
  const res = await axios.put(`${API_URL}/menu/${id}`, formData, {
    headers: {
      ...getAuthHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const deleteMenuItem = async (id) => {
  const res = await axios.delete(`${API_URL}/menu/${id}`, {
    headers: getAuthHeader(),
  });
  return res.data;
};

/* =========================
   CATEGORY API
========================= */

export const getCategories = async () => {
  const res = await axios.get(`${API_URL}/categories`);
  return res.data;
};

/* =========================
   ORDER API (ADMIN)
========================= */

export const getOrders = async () => {
  const res = await axios.get(`${API_URL}/orders`, {
    headers: getAuthHeader(),
  });
  return res.data;
};

export const updateOrderStatus = async (id, status) => {
  const res = await axios.put(
    `${API_URL}/orders/${id}`,
    { status },
    { headers: getAuthHeader() }
  );
  return res.data;
};

export const getOrderItems = async (orderId) => {
  const res = await axios.get(`${API_URL}/orders/${orderId}/items`, {
    headers: getAuthHeader(),
  });
  return res.data;
};

/* =========================
   ADMIN AUTH
========================= */

export const adminLogin = async (data) => {
  const res = await axios.post(`${API_URL}/admin/login`, data);
  return res.data;
};