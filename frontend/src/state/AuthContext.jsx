import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearSession, getToken, loadStudent, saveSession, setUnauthorizedHandler } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(() => (getToken() ? loadStudent() : null));

  const logout = useCallback(() => {
    clearSession();
    setStudent(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const login = useCallback(async (code) => {
    const res = await api.login(code);
    saveSession(res.token, res.student);
    setStudent(res.student);
    return res.student;
  }, []);

  const updateStudent = useCallback((patch) => {
    setStudent((prev) => {
      const next = { ...prev, ...patch };
      saveSession(getToken(), next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ student, login, logout, updateStudent }), [student, login, logout, updateStudent]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
