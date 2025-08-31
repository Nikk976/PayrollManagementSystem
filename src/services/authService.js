// src/services/authService.js
import api from "../api/axios";

export async function login(username, password) {
  const { data } = await api.post("/auth/login", { username, password });
  // Backend response: { accessToken, username, role }

  localStorage.setItem("token", data.accessToken);
  localStorage.setItem("role", data.role);
  localStorage.setItem("username", data.username);

  return { username: data.username, role: data.role };
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("username");
}

export function getRole() {
  return localStorage.getItem("role");
}
