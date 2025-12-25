/**
 * ===================================
 * Centralized Configuration Layer
 * ===================================
 * 
 * Single source of truth for all application configuration
 * Automatically detects environment and loads appropriate config
 * 
 * Usage:
 *   import { config } from './config';
 *   console.log(config.api.baseUrl);
 *   console.log(config.cloudinary.cloudName);
 */

import envConfig from './env';

/**
 * Configuration Type Definitions
 */
export interface Config {
  // Environment
  env: 'development' | 'staging' | 'production';
  isDevelopment: boolean;
  isProduction: boolean;
  
  // App Info
  app: {
    name: string;
    version: string;
  };
  
  // API
  api: {
    baseUrl: string;
    timeout: number;
    retryAttempts: number;
    retryDelay: number;
  };
  
  // Cloudinary
  cloudinary: {
    cloudName: string;
    uploadPreset: string;
    apiKey: string;
  };
  
  // Payment
  payment: {
    stripePublicKey: string;
  };
  
  // Analytics
  analytics: {
    gaTrackingId: string;
    sentryDsn: string;
  };
  
  // Features
  features: {
    offlineMode: boolean;
    notifications: boolean;
    subscriptions: boolean;
    analytics: boolean;
  };
  
  // Storage Keys
  storage: {
    authToken: string;
    userId: string;
    categories: string;
    meals: string;
    cart: string;
    uiSettings: string;
  };
  
  // Cache Durations (ms)
  cache: {
    categories: number;
    meals: number;
    uiSettings: number;
    userProfile: number;
  };
}

/**
 * Main Configuration Export
 * 
 * This automatically uses the correct config based on environment
 */
export const config: Config = {
  env: envConfig.env,
  isDevelopment: envConfig.isDevelopment,
  isProduction: envConfig.isProduction,
  
  app: envConfig.app,
  api: envConfig.api,
  cloudinary: envConfig.cloudinary,
  payment: envConfig.payment,
  analytics: envConfig.analytics,
  features: envConfig.features,
  storage: envConfig.storage,
  cache: envConfig.cache,
};

/**
 * Helper Functions
 */

/**
 * Check if a feature is enabled
 */
export const isFeatureEnabled = (feature: keyof Config['features']): boolean => {
  return config.features[feature] === true;
};

/**
 * Get API endpoint URL
 */
export const getApiUrl = (path: string): string => {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${config.api.baseUrl}${cleanPath}`;
};

/**
 * Get Cloudinary upload URL
 */
export const getCloudinaryUploadUrl = (): string => {
  return `https://api.cloudinary.com/v1_1/${config.cloudinary.cloudName}/image/upload`;
};

/**
 * Get Cloudinary image URL with transformations
 */
export const getCloudinaryImageUrl = (
  publicId: string,
  options?: {
    width?: number;
    height?: number;
    quality?: string | number;
    format?: string;
  }
): string => {
  const transformations: string[] = [];
  
  if (options?.width) transformations.push(`w_${options.width}`);
  if (options?.height) transformations.push(`h_${options.height}`);
  if (options?.quality) transformations.push(`q_${options.quality}`);
  if (options?.format) transformations.push(`f_${options.format}`);
  
  const transformation = transformations.length > 0 
    ? `/${transformations.join(',')}`
    : '';
  
  return `https://res.cloudinary.com/${config.cloudinary.cloudName}/image/upload${transformation}/${publicId}`;
};

/**
 * Check if we're in offline mode
 */
export const isOfflineMode = (): boolean => {
  return config.features.offlineMode;
};

/**
 * Get storage key with prefix
 */
export const getStorageKey = (key: keyof Config['storage']): string => {
  return config.storage[key];
};

/**
 * Get cache duration
 */
export const getCacheDuration = (type: keyof Config['cache']): number => {
  return config.cache[type];
};

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
  // Users
  USERS: '/api/users',
  USER_DETAILS: (userId: string) => `/api/users/${userId}/details`,
  USER_HEALTH_PROFILE: (userId: string) => `/api/users/${userId}/health-profile`,
  
  // Meals
  MEALS: '/api/restaurant/meals',
  MEAL_DETAILS: (mealId: string) => `/api/restaurant/meals/${mealId}`,
  
  // Categories
  CATEGORIES: '/api/categories',
  CATEGORY_DETAILS: (categoryId: number) => `/api/categories/${categoryId}`,
  
  // Orders
  ORDERS: '/api/orders',
  ORDER_DETAILS: (orderId: string) => `/api/orders/${orderId}`,
  
  // Subscriptions
  SUBSCRIPTIONS: '/api/subscriptions',
  SUBSCRIPTION_PLANS: '/api/subscription-plans',
  
  // Schedules
  SCHEDULES: '/api/schedules',
  SCHEDULE_TO_ORDERS: (scheduleId: string) => `/api/schedules/${scheduleId}/convert-to-orders`,
  
  // Addresses
  ADDRESSES: '/api/addresses',
  
  // UI Settings
  UI_SETTINGS: '/api/ui-settings',
  
  // Notifications
  NOTIFICATIONS: '/api/notifications',
  NOTIFICATION_READ: (notificationId: string) => `/api/notifications/${notificationId}/read`,
  NOTIFICATION_SETTINGS: '/api/notification-settings',
  NOTIFICATION_SETTINGS_USER: (userId: string) => `/api/notification-settings/${userId}`,
  NOTIFICATION_SETTINGS_GLOBAL: '/api/notification-settings/global',
} as const;

/**
 * Export environment config for advanced usage
 */
export { envConfig };

/**
 * Default export
 */
export default config;
