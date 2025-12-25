import { Platform } from 'react-native';

/**
 * API Configuration
 * تكوين الـ API للاتصال بالسيرفر
 */

// أولوية اختيار الـ Base URL
// 1) متغير بيئة EXPO_PUBLIC_API_URL (يعمل على الويب والموبايل)
// 2) localhost للويب
// 3) IP الجهاز المضيف من Expo للهواتف
// 4) localhost كملاذ أخير
const API_PORT = '8083';
const envApi = process.env.EXPO_PUBLIC_API_URL?.trim();

const isLocalhostUrl = (url?: string) => {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch (e) {
    // If parsing fails, assume it might be local to avoid breaking native
    return true;
  }
};

const resolveHostForNative = () => {
  // Expo يمرر hostUri مثل 192.168.x.x:19000 في dev
  const hostUri = (global as any)?.expoHostUri
    || (global as any)?.__expoHostUri
    || (global as any)?.__DEV_SERVER_URL
    || (global as any)?.__EXPO_DEV_SERVER_URL
    || (require('expo-constants').default?.expoConfig?.hostUri)
    || (require('expo-constants').default?.expoGoConfig?.debuggerHost);

  if (hostUri && typeof hostUri === 'string') {
    const host = hostUri.split(':')[0];
    if (host) return `http://${host}:${API_PORT}`;
  }

  // fallback: عنوان شبكة محلي شائع
  return `http://localhost:${API_PORT}`;
};

const resolveApiBaseUrl = () => {
  // 1) If env is set and NOT localhost on native, use it as-is
  if (envApi && envApi.length > 0) {
    if (Platform.OS === 'web') return envApi;
    if (!isLocalhostUrl(envApi)) return envApi;
    // If native + localhost in env, fall through to auto host resolution
  }

  // 2) Web defaults to localhost
  if (Platform.OS === 'web') {
    return `http://localhost:${API_PORT}`;
  }

  // 3) Native: use Expo host resolution
  return resolveHostForNative();
};

export const API_BASE_URL = resolveApiBaseUrl();

// معلومات إضافية
export const API_CONFIG = {
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
};

// Endpoints
export const API_ENDPOINTS = {
  // Health
  health: '/health',
  
  // Meals
  meals: '/api/restaurant/meals',
  mealById: (id: number) => `/api/restaurant/meals/${id}`,
  
  // Categories
  categories: '/api/categories',
  categoryById: (id: number) => `/api/categories/${id}`,
  
  // Users
  users: '/api/users',
  userDetails: (userId: string) => `/api/users/${userId}/details`,
  
  // Addresses
  addresses: '/api/addresses',
  addressById: (id: number) => `/api/addresses/${id}`,
  
  // Orders
  orders: '/api/orders',
  orderById: (id: number) => `/api/orders/${id}`,
  
  // Subscriptions
  subscriptions: '/api/subscriptions',
  subscriptionPlans: '/api/subscription-plans',
};

// Helper function للتحقق من الاتصال
export const checkAPIConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: API_CONFIG.headers,
    });
    return response.ok;
  } catch (error) {
    console.error('❌ API Connection Failed:', error);
    return false;
  }
};

// Helper functions للـ URLs المستخدمة في التطبيق
export const getUsersUrl = () => `${API_BASE_URL}/api/users`;
export const getMealsUrl = () => `${API_BASE_URL}/api/restaurant/meals`;
export const getCategoriesUrl = () => `${API_BASE_URL}/api/categories`;
export const getAddressesUrl = () => `${API_BASE_URL}/api/addresses`;
export const getOrdersUrl = () => `${API_BASE_URL}/api/orders`;
export const getSubscriptionsUrl = () => `${API_BASE_URL}/api/subscriptions`;

// Log API URL في الـ Development
if (__DEV__) {
  console.log('📡 API Base URL:', API_BASE_URL);
}

export default {
  API_BASE_URL,
  API_CONFIG,
  API_ENDPOINTS,
  checkAPIConnection,
  getUsersUrl,
  getMealsUrl,
  getCategoriesUrl,
  getAddressesUrl,
  getOrdersUrl,
  getSubscriptionsUrl,
};
