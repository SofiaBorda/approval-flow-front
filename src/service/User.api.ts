import axios from "axios";

const API_URL = "http://localhost:3000";

export const login = async (username: string, password: string) => {
  const res = await axios.post(`${API_URL}/users/login`, { username, password });
  return res.data; 
};

export const register = async (username: string, password: string, role: string) => {
  const res = await axios.post(`${API_URL}/users`, { username, password, role });
  return res.data;
};

export async function fetchApprovers() {
  const res = await fetch(`${API_URL}/users/approvers`, {
    method: "GET",
  });
  if (!res.ok) throw new Error("Error al obtener aprobadores");
  return res.json();
}