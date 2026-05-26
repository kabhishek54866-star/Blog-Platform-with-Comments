/**
 * Auth Context
 * 
 * Provides authentication state and actions (login, register, logout)
 * to the entire app via React Context. Uses useReducer for state management.
 * Auto-checks auth status on mount via /api/auth/me.
 */

import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authAPI } from '../api';

// ─── State Shape ─────────────────────────────────────────────────────────────

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true, // True while checking initial auth
  error: null
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'CHECK_DONE':
      return { ...state, isLoading: false };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check auth status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const res = await authAPI.getMe();
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.user });
    } catch {
      dispatch({ type: 'CHECK_DONE' });
    }
  }

  const register = useCallback(async (name, email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await authAPI.register({ name, email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.user });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error
        || err.response?.data?.errors?.[0]?.msg
        || 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      return { success: false, error: message };
    }
  }, []);

  const login = useCallback(async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await authAPI.login({ email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.user });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error
        || err.response?.data?.errors?.[0]?.msg
        || 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Even if API call fails, clear local state
    }
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    ...state,
    register,
    login,
    logout,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access auth context.
 * Must be used within an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
