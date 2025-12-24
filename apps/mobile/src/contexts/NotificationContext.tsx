/**
 * 🔔 Notification Context
 * Context للتنبيهات يعمل على مستوى التطبيق
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export interface Notification {
  id: string;
  userId: string;
  templateId?: string;
  type: 'subscription' | 'payment' | 'meal' | 'health' | 'marketing' | 'general';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  icon: string;
  color: string;
  channels: string[];
  isRead: boolean;
  isSent: boolean;
  createdAt: string;
  sentAt?: string;
  readAt?: string;
  metadata?: Record<string, any>;
}

export interface NotificationSettings {
  userId: string;
  subscription: { enabled: boolean; channels: string[] };
  payment: { enabled: boolean; channels: string[] };
  meal: { enabled: boolean; channels: string[] };
  health: { enabled: boolean; channels: string[] };
  marketing: { enabled: boolean; channels: string[] };
  doNotDisturb: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings | null;
  loading: boolean;
  fetchNotifications: (userId: string) => Promise<void>;
  fetchSettings: (userId: string) => Promise<void>;
  updateSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  filterByType: (type?: string) => Notification[];
  filterByRead: (isRead: boolean) => Notification[];
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const API_BASE = 'http://localhost:8083/api';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // جلب التنبيهات من API
  const fetchNotifications = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/notifications?userId=${userId}&limit=50`);
      const data: any = await response.json();

      if (data.success) {
        setNotifications(data.data);
        setUnreadCount(data.unreadCount);
        
        // حفظ في AsyncStorage للـ offline
        await AsyncStorage.setItem(
          `notifications_${userId}`,
          JSON.stringify(data.data)
        );
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      
      // محاولة تحميل من AsyncStorage
      try {
        const cached = await AsyncStorage.getItem(`notifications_${userId}`);
        if (cached) {
          const cachedData = JSON.parse(cached);
          setNotifications(cachedData);
          setUnreadCount(cachedData.filter((n: Notification) => !n.isRead).length);
        }
      } catch (e) {
        console.error('Error loading cached notifications:', e);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // جلب الإعدادات
  const fetchSettings = useCallback(async (userId: string) => {
    try {
      const response = await fetch(`${API_BASE}/notification-settings?userId=${userId}`);
      const data: any = await response.json();

      if (data.success) {
        setSettings(data.data);
        await AsyncStorage.setItem(
          `notification_settings_${userId}`,
          JSON.stringify(data.data)
        );
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      
      // محاولة تحميل من AsyncStorage
      try {
        const cached = await AsyncStorage.getItem(`notification_settings_${userId}`);
        if (cached) {
          setSettings(JSON.parse(cached));
        }
      } catch (e) {
        console.error('Error loading cached settings:', e);
      }
    }
  }, []);

  // تحديث الإعدادات
  const updateSettings = useCallback(async (newSettings: Partial<NotificationSettings>) => {
    try {
      const response = await fetch(`${API_BASE}/notification-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });

      const data: any = await response.json();

      if (data.success) {
        setSettings(data.settings);
        await AsyncStorage.setItem(
          `notification_settings_${newSettings.userId}`,
          JSON.stringify(data.settings)
        );
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  }, []);

  // تحديد تنبيه كمقروء
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`${API_BASE}/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });

      const data: any = await response.json();

      if (data.success) {
        setNotifications(prev =>
          prev.map(n =>
            n.id === notificationId
              ? { ...n, isRead: true, readAt: new Date().toISOString() }
              : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  }, []);

  // تحديد جميع التنبيهات كمقروءة
  const markAllAsRead = useCallback(async (userId: string) => {
    try {
      const unreadNotifications = notifications.filter(n => !n.isRead);
      
      await Promise.all(
        unreadNotifications.map(n => markAsRead(n.id))
      );
      
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  }, [notifications, markAsRead]);

  // حذف تنبيه
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`${API_BASE}/notifications/${notificationId}`, {
        method: 'DELETE',
      });

      const data: any = await response.json();

      if (data.success) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        
        // تحديث unread count
        const notification = notifications.find(n => n.id === notificationId);
        if (notification && !notification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }, [notifications]);

  // فلترة حسب النوع
  const filterByType = useCallback((type?: string) => {
    if (!type) return notifications;
    return notifications.filter(n => n.type === type);
  }, [notifications]);

  // فلترة حسب حالة القراءة
  const filterByRead = useCallback((isRead: boolean) => {
    return notifications.filter(n => n.isRead === isRead);
  }, [notifications]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    settings,
    loading,
    fetchNotifications,
    fetchSettings,
    updateSettings,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    filterByType,
    filterByRead,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom Hook
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};
