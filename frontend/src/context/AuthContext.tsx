"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  uid: string;
  email: string;
  name: string;
  role: string; // fan, volunteer, organizer, security, medical, admin
  seat?: string;
  preferred_language?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  activeRole: string | null;
  loading: boolean;
  login: (email: string, name: string, role: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: string) => void;
  updateLanguage: (lang: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Core mock users for demo purposes
export const MOCK_USERS: Record<string, User> = {
  fan: { uid: "user_fan_1", email: "fan@stadiumverse.com", name: "Diego Silva", role: "fan", seat: "Section A1, Row 12, Seat A-120", preferred_language: "Spanish" },
  volunteer: { uid: "user_vol_1", email: "volunteer@stadiumverse.com", name: "Yuki Tanaka", role: "volunteer", preferred_language: "English" },
  organizer: { uid: "user_org_1", email: "organizer@stadiumverse.com", name: "Sarah Connor", role: "organizer", preferred_language: "English" },
  security: { uid: "user_sec_1", email: "security@stadiumverse.com", name: "Officer Marcus", role: "security", preferred_language: "English" },
  medical: { uid: "user_med_1", email: "medical@stadiumverse.com", name: "Dr. Elizabeth", role: "medical", preferred_language: "English" },
  admin: { uid: "user_admin_1", email: "admin@stadiumverse.com", name: "Stadium Controller", role: "admin", preferred_language: "English" },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Auto-login to Fan by default to start with a loaded environment
  useEffect(() => {
    const savedUser = localStorage.getItem("stadiumverse_user");
    const savedToken = localStorage.getItem("stadiumverse_token");
    const savedRole = localStorage.getItem("stadiumverse_active_role");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      setActiveRole(savedRole);
    } else {
      // Default to Fan
      const defaultUser = MOCK_USERS.fan;
      setUser(defaultUser);
      setToken("mock-jwt-token-fan");
      setActiveRole("fan");
    }
    setLoading(false);
  }, []);

  const login = async (email: string, name: string, role: string) => {
    setLoading(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiHost}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: `user_${role}_${Date.now()}`,
          email,
          name,
          role,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setToken(data.token);
        setActiveRole(data.user.role);
        localStorage.setItem("stadiumverse_user", JSON.stringify(data.user));
        localStorage.setItem("stadiumverse_token", data.token);
        localStorage.setItem("stadiumverse_active_role", data.user.role);
      } else {
        throw new Error("API Login failed");
      }
    } catch (err) {
      console.warn("Backend API not reachable. Logging in locally in Mock Mode.", err);
      // Fallback to local mock users
      const mockUser = MOCK_USERS[role] || {
        uid: `user_${role}_${Date.now()}`,
        email,
        name,
        role,
        preferred_language: "English"
      };
      setUser(mockUser);
      setToken(`mock-jwt-token-${role}`);
      setActiveRole(role);
      localStorage.setItem("stadiumverse_user", JSON.stringify(mockUser));
      localStorage.setItem("stadiumverse_token", `mock-jwt-token-${role}`);
      localStorage.setItem("stadiumverse_active_role", role);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setActiveRole(null);
    localStorage.removeItem("stadiumverse_user");
    localStorage.removeItem("stadiumverse_token");
    localStorage.removeItem("stadiumverse_active_role");
  };

  const switchRole = (role: string) => {
    if (MOCK_USERS[role]) {
      const u = MOCK_USERS[role];
      setUser(u);
      setActiveRole(role);
      localStorage.setItem("stadiumverse_user", JSON.stringify(u));
      localStorage.setItem("stadiumverse_active_role", role);
    } else {
      setActiveRole(role);
      localStorage.setItem("stadiumverse_active_role", role);
    }
  };

  const updateLanguage = (lang: string) => {
    if (user) {
      const updated = { ...user, preferred_language: lang };
      setUser(updated);
      localStorage.setItem("stadiumverse_user", JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        activeRole,
        loading,
        login,
        logout,
        switchRole,
        updateLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
