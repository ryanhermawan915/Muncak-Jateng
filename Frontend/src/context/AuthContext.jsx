import { createContext, useContext, useEffect, useState } from 'react';
import { users } from '../data/dummyData';
import { getStorage, setStorage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const saved = getStorage('auth_user', null);
    if (saved) setUser(saved);
    setInitialized(true);
  }, []);

  const login = (email, password) => {
    const allUsers = getStorage('users', users);
    const found = allUsers.find(
      (u) => u.email === email && u.password === password
    );
    if (!found) return { ok: false, message: 'Email atau password salah' };
    const { password: _, ...safe } = found;
    setUser(safe);
    setStorage('auth_user', safe);
    return { ok: true, role: safe.role };
  };

  const register = (payload) => {
    const allUsers = getStorage('users', users);
    if (allUsers.some((u) => u.email === payload.email)) {
      return { ok: false, message: 'Email sudah terdaftar' };
    }
    const newUser = {
      id: 'u' + Date.now(),
      role: 'user',
      ...payload,
    };
    const updated = [...allUsers, newUser];
    setStorage('users', updated);
    const { password: _, ...safe } = newUser;
    setUser(safe);
    setStorage('auth_user', safe);
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const updateProfile = (payload) => {
    const allUsers = getStorage('users', users);
    const idx = allUsers.findIndex((u) => u.id === user.id);
    if (idx === -1) return;
    allUsers[idx] = { ...allUsers[idx], ...payload };
    setStorage('users', allUsers);
    const { password: _, ...safe } = allUsers[idx];
    setUser(safe);
    setStorage('auth_user', safe);
  };

  return (
    <AuthContext.Provider
      value={{ user, initialized, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);