import { useState, useCallback } from 'react';
import type { User } from '@/types';
import { getUsers, getSession, setSession } from '@/lib/storage';

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => getSession());

  const login = useCallback((email: string, senha: string): boolean => {
    const users = getUsers();
    const found = users.find(u => u.email === email && u.senha === senha && u.ativo);
    if (found) {
      setSession(found);
      setUser(found);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'admin';
  const canEdit = user?.role === 'admin' || user?.role === 'tecnico';

  return { user, login, logout, isAdmin, canEdit };
}
