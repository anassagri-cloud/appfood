/**
 * ===================================
 * Web App Environment Configuration
 * ===================================
 * 
 * Centralized configuration for React Web App
 * Uses Vite's import.meta.env for environment variables
 */

/**
 * Get environment variable with fallback
 */
const getEnvVar = (key: string, defaultValue: string = ''): string => {
  const value = import.meta.env[key];
  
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
  env: (import.meta.env.MODE as Environment) || 'development',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  
  // App Info
  app: {
    name: 'Healthy Restaurant',
    version: '1.0.0',
  },
  
  // API Configuration
  api: {
    baseUrl: getEnvVar('VITE_API_URL', 'http://localhost:8083'),
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000,
  },
  
  // Cloudinary
  cloudinary: {
    cloudName: getEnvVar('VITE_CLOUDINARY_CLOUD_NAME', 'demo'),
    uploadPreset: getEnvVar('VITE_CLOUDINARY_UPLOAD_PRESET', 'default'),
    apiKey: getEnvVar('VITE_CLOUDINARY_API_KEY', ''),
  },
  
  // Payment
  payment: {
    stripePublicKey: getEnvVar('VITE_STRIPE_PUBLIC_KEY', ''),
  },
  
  // Analytics
  analytics: {
    gaTrackingId: getEnvVar('VITE_GA_TRACKING_ID', ''),
    sentryDsn: getEnvVar('VITE_SENTRY_DSN', ''),
  },
  
  // Features
  features: {
    offlineMode: getEnvVar('VITE_FEATURE_OFFLINE_MODE', 'true') === 'true',
    notifications: getEnvVar('VITE_FEATURE_NOTIFICATIONS', 'true') === 'true',
    subscriptions: getEnvVar('VITE_FEATURE_SUBSCRIPTIONS', 'true') === 'true',
    analytics: getEnvVar('VITE_FEATURE_ANALYTICS', 'false') === 'true',
  },
  
  // Storage keys
  storage: {
    authToken: 'healthy_restaurant_auth_token',
    userId: 'healthy_restaurant_user_id',
    categories: 'healthy_restaurant_categories',
    meals: 'healthy_restaurant_meals',
    cart: 'healthy_restaurant_cart',
    uiSettings: 'healthy_restaurant_ui_settings',
  },
  
  // Cache durations (in milliseconds)
  cache: {
    categories: 1000 * 60 * 60, // 1 hour
    meals: 1000 * 60 * 30, // 30 minutes
    uiSettings: 1000 * 60 * 60 * 24, // 24 hours
    userProfile: 1000 * 60 * 15, // 15 minutes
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
      errors.push('VITE_API_URL must be set to production URL');
    }
    
    if (!config.cloudinary.cloudName || config.cloudinary.cloudName === 'demo') {
      errors.push('VITE_CLOUDINARY_CLOUD_NAME must be set for production');
    }
    
    if (!config.payment.stripePublicKey) {
      errors.push('VITE_STRIPE_PUBLIC_KEY must be set for production');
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
  console.log('✅ Web App Configuration:');
  console.log(`   - Environment: ${config.env}`);
  console.log(`   - API URL: ${config.api.baseUrl}`);
  console.log(`   - Cloudinary: ${config.cloudinary.cloudName}`);
  console.log(`   - Features: ${Object.keys(config.features).filter(k => config.features[k as keyof typeof config.features]).join(', ')}`);
}

// Run validation
validateConfig();

export default config;
