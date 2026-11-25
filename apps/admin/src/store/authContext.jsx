'use client';

import { useAdmin } from './adminContext';

export function useAuth() {
  const admin = useAdmin();
  return {
    user: admin.currentUser,
    currentUser: admin.currentUser,
    role: admin.currentUser?.role,
    permissions: admin.permissions,
    isAuthenticated: admin.isAuthenticated,
    isLoading: admin.isLoading,
    login: admin.login,
    logout: admin.logout,
    logoutAll: admin.logoutAll,
    hasPermission: admin.hasPermission,
  };
}

export default useAuth;
