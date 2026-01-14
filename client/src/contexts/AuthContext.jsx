import axios from 'axios';
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { io } from 'socket.io-client';

export const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const navigate = useNavigate();

  // Initialize socket connection
 const initSocket = useCallback((token) => {
  const newSocket = io(import.meta.env.VITE_API_BASE_URL, {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'] // ✅ fallback to polling
  });

    
    newSocket.on('connect', () => {
      console.log('Connected to real-time server');
    });
    
    newSocket.on('disconnect', () => {
      console.log('Disconnected from real-time server');
    });
    
    setSocket(newSocket);
    return newSocket;
  }, []);

  // Fetch user data using token
  const fetchUser = useCallback(async (token) => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      initSocket(token);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, [initSocket]);

  // Check auth state on mount
  useEffect(() => {
    const token = localStorage.getItem('drs_token');
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  // Register new user
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      localStorage.setItem('drs_token', response.data.token);
      await fetchUser(response.data.token);
      navigate('/dashboard');
      return response;
    } catch (error) {
      console.error('Register failed:', error?.response?.data || error.message);
      throw error;
    }
  };

  // Login existing user
 const login = async (credentials) => {
  try {
    const response = await api.post(
      '/auth/login', 
      credentials,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        withCredentials: true
      }
    );
    
    if (response.data.success) {
      localStorage.setItem('drs_token', response.data.token);
      setUser(response.data.user);
      return response.data;
    }
    throw new Error(response.data.message || 'Login failed');
    
  } catch (error) {
    console.error('Login error details:', {
      status: error.response?.status,
      data: error.response?.data
    });

    if (!error.response) console.error('No server response', error);

    throw error;
  }
};

  // Logout user
  const logout = () => {
    if (socket) socket.disconnect();
    localStorage.removeItem('drs_token');
    setUser(null);
    setSocket(null);
    navigate('/login');
  };

  // Cleanup socket on unmount
  useEffect(() => {
    return () => {
      if (socket) socket.disconnect();
    };
  }, [socket]);

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      socket,
      register, 
      login, 
      logout 
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};