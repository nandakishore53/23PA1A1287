import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [priorityNotifications, setPriorityNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setUnreadCount(res.data.data.count);
    } catch (err) {
      console.error('Error fetching unread count', err);
    }
  };

  const fetchPriorityNotifications = async () => {
    try {
      const res = await api.get('/notifications/priority?limit=5');
      setPriorityNotifications(res.data.data);
    } catch (err) {
      console.error('Error fetching priority inbox', err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'READ' } : n));
      setPriorityNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'READ' } : n));
    } catch (err) {
      console.error('Error marking as read', err);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    fetchPriorityNotifications();

    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      query: { userId: 'user-default-uuid' }
    });

    setSocket(newSocket);

    newSocket.on('notification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
      setUnreadCount(prev => prev + 1);
      if (notif.priority === 'HIGH' || notif.priority === 'MEDIUM') {
        setPriorityNotifications(prev => [notif, ...prev.slice(0, 4)]);
      }
    });

    return () => newSocket.close();
  }, []);

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      unreadCount, 
      priorityNotifications, 
      loading, 
      markAsRead,
      refresh: () => { fetchUnreadCount(); fetchPriorityNotifications(); }
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
