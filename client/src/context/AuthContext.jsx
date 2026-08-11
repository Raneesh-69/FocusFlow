import React, { createContext, useContext, useState, useEffect } from "react";

import { api } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  /*
    =========================================================
    STATE
    =========================================================
    */

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(localStorage.getItem("focusflow_token"));

  const [loading, setLoading] = useState(true);

  const [theme, setTheme] = useState(
    localStorage.getItem("focusflow_theme") || "dark",
  );

  /*
    =========================================================
    THEME
    =========================================================
    */

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("focusflow_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((previousTheme) => (previousTheme === "dark" ? "light" : "dark"));
  };

  /*
    =========================================================
    AUTHENTICATION INITIALIZATION
    =========================================================
    */

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("focusflow_token");

      if (!storedToken) {
        setUser(null);
        setToken(null);
        setLoading(false);
        return;
      }

      try {
        const userData = await api.getMe();

        setUser(userData);
        setToken(storedToken);
      } catch (error) {
        console.warn("[Auth Check Failed]", error.message);

        localStorage.removeItem("focusflow_token");

        localStorage.removeItem("focusflow_user");

        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  /*
    =========================================================
    LOGIN
    =========================================================
    */

  const login = async (email, password) => {
    const data = await api.login({
      email,
      password,
    });

    localStorage.setItem("focusflow_token", data.token);

    if (data.user) {
      localStorage.setItem("focusflow_user", JSON.stringify(data.user));
    }

    setToken(data.token);
    setUser(data.user || null);

    return data;
  };

  /*
    =========================================================
    ADMIN LOGIN
    =========================================================
    */

  const adminLogin = async (email, password) => {
    const data = await api.adminLogin({
      email,
      password,
    });

    localStorage.setItem("focusflow_token", data.token);

    if (data.user) {
      localStorage.setItem("focusflow_user", JSON.stringify(data.user));
    }

    setToken(data.token);
    setUser(data.user || null);

    return data;
  };

  /*
    =========================================================
    REGISTER
    =========================================================
    */

  const register = async (name, email, password) => {
    const data = await api.register({
      name,
      email,
      password,
    });

    localStorage.setItem("focusflow_token", data.token);

    if (data.user) {
      localStorage.setItem("focusflow_user", JSON.stringify(data.user));
    }

    setToken(data.token);
    setUser(data.user || null);

    return data;
  };

  /*
    =========================================================
    LOGOUT
    =========================================================
    */

  const logout = () => {
    localStorage.removeItem("focusflow_token");

    localStorage.removeItem("focusflow_user");

    setToken(null);
    setUser(null);
  };

  /*
    =========================================================
    CONTEXT VALUE
    =========================================================
    */

  const contextValue = {
    user,
    token,
    loading,
    theme,
    toggleTheme,
    login,
    adminLogin,
    register,
    logout,
    isAuthenticated: Boolean(token && user),
  };

  /*
    =========================================================
    PROVIDER
    =========================================================
    */

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

/*
=========================================================
USE AUTH HOOK
=========================================================
*/

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default AuthContext;
