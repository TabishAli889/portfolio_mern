import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('adminToken'));

  const login = async (username, password) => {
    const res = await api.post('/admin/login', { username, password });
    localStorage.setItem('adminToken', res.data.token);
    setToken(res.data.token);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
  };

  const value = {
    token,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
