import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Initialize state from localStorage on component mount
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  
  // Sync user to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);
  
  // Sync token to localStorage when it changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
      // Also clear other auth-related items when token is removed
      localStorage.removeItem('_id');
      localStorage.removeItem('doctorId');
    }
  }, [token]);
  
  const login = (userData, authToken) => {
    console.log("AuthContext: Setting user data", userData);
    setUser(userData);
    setToken(authToken);
  };
  
  const logout = () => {
    console.log("AuthContext: Logging out");
    setUser(null);
    setToken(null);
  };
  
  const value = {
    user,
    token,
    login,
    logout
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);