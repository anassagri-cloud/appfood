import { Platform } from 'react-native';
import Constants from 'expo-constants';

// الحصول على IP الديناميكي من Expo
function getLocalIpAddress(): string {
  if (Platform.OS !== 'web') {
    const hostUri = (Constants as any)?.expoConfig?.hostUri || (Constants as any)?.expoGoConfig?.debuggerHost;
    if (typeof hostUri === 'string') {
      const host = hostUri.split(':')[0];
      if (host) {
        return host;
      }
    }
  }
  return 'localhost';
}

// API Configuration
const API_PORT = 8083;
const LOCAL_IP = getLocalIpAddress();

export const API_CONFIG = {
  BASE_URL: Platform.OS === 'web' 
    ? `http://localhost:${API_PORT}`
    : `http://${LOCAL_IP}:${API_PORT}`,
  ENDPOINTS: {
    MEALS: '/api/restaurant/meals',
    USERS: '/api/users',
    ADDRESSES: '/api/addresses',
    ORDERS: '/api/orders',
    SUBSCRIPTIONS: '/api/subscriptions',
    SUBSCRIPTION_PLANS: '/api/subscription-plans',
    SCHEDULES: '/api/schedules',
  },
};

// Helper functions
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

export const getMealsUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.MEALS);
};

export const getUsersUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.USERS);
};

export const getAddressesUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.ADDRESSES);
};

export const getOrdersUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.ORDERS);
};

export const getSubscriptionsUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS);
};

export const getSubscriptionPlansUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.SUBSCRIPTION_PLANS);
};

export const getSchedulesUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.SCHEDULES);
};
