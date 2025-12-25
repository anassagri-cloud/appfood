/**
 * ===================================
 * Mobile App Environment Configuration
 * ===================================
 * 
 * Centralized configuration for React Native/Expo app
 * Uses expo-constants to access environment variables
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Get environment variable with fallback
 */
const getEnvVar = (key: string, defaultValue: string = ''): string => {
  // Try to get from expo-constants extra
  const value = Constants.expoConfig?.extra?.[key] || 
                process.env[key] || 
                process.env[`EXPO_PUBLIC_${key}`];
  
  if (!value && !defaultValue) {
    console.warn(`⚠️  Warning: Environment variable ${key} is not set`);
  }
  
  return value || defaultValue;
};

/**
 * Environment type
 */
export type Environment = 'development' | 'staging' | 'production';

/**
 * Application Configuration
 */
export const config = {
  // Environment
  env: (getEnvVar('NODE_ENV', 'development') as Environment),
  isDevelopment: getEnvVar('NODE_ENV', 'development') === 'development',
  isProduction: getEnvVar('NODE_ENV') === 'production',
  
  // App Info
  app: {
    name: Constants.expoConfig?.name || 'Healthy Restaurant',
    version: Constants.expoConfig?.version || '1.0.0',
    slug: Constants.expoConfig?.slug || 'healthy-restaurant',
    bundleIdentifier: Constants.expoConfig?.ios?.bundleIdentifier || '',
    package: Constants.expoConfig?.android?.package || '',
  },
  
  // API Configuration
  api: {
    baseUrl: getEnvVar('API_URL', 'http://localhost:8083'),
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000,
  },
  
  // Cloudinary
  cloudinary: {
    cloudName: getEnvVar('CLOUDINARY_CLOUD_NAME', 'demo'),
    uploadPreset: getEnvVar('CLOUDINARY_UPLOAD_PRESET', 'default'),
    apiKey: getEnvVar('CLOUDINARY_API_KEY', ''),
  },
  
  // Payment
  payment: {
    stripePublicKey: getEnvVar('STRIPE_PUBLIC_KEY', ''),
  },
  
  // Analytics
  analytics: {
    gaTrackingId: getEnvVar('GA_TRACKING_ID', ''),
    sentryDsn: getEnvVar('SENTRY_DSN', ''),
  },
  
  // Features
  features: {
    offlineMode: getEnvVar('FEATURE_OFFLINE_MODE', 'true') === 'true',
    notifications: getEnvVar('FEATURE_NOTIFICATIONS', 'true') === 'true',
    subscriptions: getEnvVar('FEATURE_SUBSCRIPTIONS', 'true') === 'true',
    analytics: getEnvVar('FEATURE_ANALYTICS', 'false') === 'true',
  },
  
  // Platform specific
  platform: {
    os: Platform.OS,
    isIOS: Platform.OS === 'ios',
    isAndroid: Platform.OS === 'android',
    isWeb: Platform.OS === 'web',
    version: Platform.Version,
  },
  
  // Storage keys
  storage: {
    authToken: '@healthy_restaurant:auth_token',
    userId: '@healthy_restaurant:user_id',
    categories: '@healthy_restaurant:categories',
    meals: '@healthy_restaurant:meals',
    cart: '@healthy_restaurant:cart',
    uiSettings: '@healthy_restaurant:ui_settings',
    notifications: '@healthy_restaurant:notifications',
  },
  
  // Cache durations (in milliseconds)
  cache: {
    categories: 1000 * 60 * 60, // 1 hour
    meals: 1000 * 60 * 30, // 30 minutes
    uiSettings: 1000 * 60 * 60 * 24, // 24 hours
    userProfile: 1000 * 60 * 15, // 15 minutes
  },
  
  // Timeouts
  timeouts: {
    api: 30000, // 30 seconds
    image: 10000, // 10 seconds
    retry: 3000, // 3 seconds
  },
} as const;

/**
 * Validate configuration
 */
export const validateConfig = (): boolean => {
  const errors: string[] = [];
  
  if (config.isProduction) {
    // Check required production variables
    if (!config.api.baseUrl || config.api.baseUrl.includes('localhost')) {
      errors.push('API_URL must be set to production URL');
    }
    
    if (!config.cloudinary.cloudName || config.cloudinary.cloudName === 'demo') {
      errors.push('CLOUDINARY_CLOUD_NAME must be set for production');
    }
    
    if (!config.payment.stripePublicKey) {
      errors.push('STRIPE_PUBLIC_KEY must be set for production');
    }
  }
  
  if (errors.length > 0) {
    console.error('❌ Configuration validation failed:');
    errors.forEach(error => console.error(`   - ${error}`));
    return false;
  }
  
  return true;
};

/**
 * Log configuration (development only)
 */
if (config.isDevelopment) {
  console.log('✅ Mobile App Configuration:');
  console.log(`   - Environment: ${config.env}`);
  console.log(`   - Platform: ${config.platform.os}`);
  console.log(`   - API URL: ${config.api.baseUrl}`);
  console.log(`   - Cloudinary: ${config.cloudinary.cloudName}`);
  console.log(`   - Features: ${Object.keys(config.features).filter(k => config.features[k as keyof typeof config.features]).join(', ')}`);
}

// Run validation
validateConfig();

export default config;
