/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { checkAuth, login as loginRequest, logout as logoutRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    checkAuth()
      .then(setCurrentUser)
      .catch(() => setCurrentUser(null))
      .finally(() => setAuthChecking(false));
  }, []);

  async function login(formData) {
    await loginRequest(formData);
    const user = await checkAuth();
    setCurrentUser(user);
    return user;
  }

  async function logout() {
    try {
      await logoutRequest();
    } finally {
      setCurrentUser(null);
    }
  }

  const value = useMemo(
    () => ({ currentUser, authChecking, login, logout }),
    [currentUser, authChecking],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
