import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setCredentials, logout, updateUser } from '../store/slices/authSlice';
import { useGetMeQuery, useLogoutMutation } from '../api/apiSlice';
import { useCallback, useEffect } from 'react';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, token, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: meData, isLoading: isLoadingMe, error: meError } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });
  // Only block the shell while /me runs for logged-in users (skip=false).
  const authLayoutLoading = isAuthenticated && isLoadingMe;
  const [logoutMutation] = useLogoutMutation();

  // Auto-logout if /me endpoint returns 401 (token expired)
  useEffect(() => {
    if (meError && 'status' in meError && (meError.status === 401 || meError.status === 403)) {
      dispatch(logout());
      window.location.href = '/login';
    }
  }, [meError, dispatch]);

  const login = useCallback((userData: any, tokenData: string) => {
    dispatch(setCredentials({ user: userData, token: tokenData }));
  }, [dispatch]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation({} as any).unwrap();
    } catch (error) {
      // Even if API call fails, clear local state
    } finally {
      dispatch(logout());
      window.location.href = '/login';
    }
  }, [dispatch, logoutMutation]);

  const refreshUser = useCallback(() => {
    if (meData?.data?.user) {
      // Merge permissions from /me response
      const userWithPermissions = {
        ...meData.data.user,
        permissions: meData.data.permissions || []
      };
      dispatch(updateUser(userWithPermissions));
    }
  }, [dispatch, meData]);

  const hasRole = useCallback((role: string) => {
    return user?.roles?.some((r: any) => r.name === role || r === role) ?? false;
  }, [user]);

  const hasPermission = useCallback((permission: string) => {
    return user?.permissions?.includes(permission) ?? false;
  }, [user]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading: authLayoutLoading,
    login,
    logout: handleLogout,
    refreshUser,
    hasRole,
    hasPermission,
  };
};

