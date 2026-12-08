import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('swiftparcel_auth');
    return saved ? JSON.parse(saved) : { customer: null, token: null, role: null };
  });

  const login = ({ customer, token }) => {
    const nextAuth = { customer, token, role: customer?.role || null };
    setAuth(nextAuth);
    localStorage.setItem('swiftparcel_auth', JSON.stringify(nextAuth));
  };

  const logout = () => {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
    localStorage.removeItem('swiftparcel_auth');
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
