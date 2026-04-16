import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export function useAdminAuth() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("kavita_admin_token"));
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("kavita_admin_token"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const login = (newToken: string) => {
    localStorage.setItem("kavita_admin_token", newToken);
    setToken(newToken);
    setLocation("/admin/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("kavita_admin_token");
    setToken(null);
    setLocation("/admin/login");
  };

  return { token, login, logout, isAuthenticated: !!token };
}
