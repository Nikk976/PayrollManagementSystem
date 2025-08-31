// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { logout as doLogout } from "../services/authService";
import api from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const username = localStorage.getItem("username");
    const role = localStorage.getItem("role");
    return username && role ? { username, role } : null;
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.get("/users/me")
        .then((res) => {
          // Backend returns full user { id, username, email, role, enabled, ... }
          setUser({
            username: res.data.username,
            role: res.data.role, // e.g. "ROLE_ADMIN"
          });
          localStorage.setItem("username", res.data.username);
          localStorage.setItem("role", res.data.role);
        })
        .catch((err) => {
          console.error("Failed to fetch /users/me:", err);
          doLogout();
          setUser(null);
        });
    }
  }, []);

  const logout = () => {
    doLogout();
    setUser(null);
  };

  const setAuthUser = (u) => {
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, setAuthUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
