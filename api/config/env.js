/**
 * ===================================
 * API Server Environment Configuration
 * ===================================
 * 
 * مركزية جميع إعدادات البيئة للـ API Server
 * مع validation وإعدادات افتراضية آمنة
 */

require('dotenv').config();

/**
 * التحقق من وجود متغير بيئي
 */
const requireEnv = (key, defaultValue = null) => {
  const value = process.env[key];
  if (!value && defaultValue === null) {
    console.warn(`⚠️  Warning: Environment variable ${key} is not set`);
  }
  return value || defaultValue;
};

/**
 * Server Configuration
 */
const config = {
  // Environment
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  
  // Server
  server: {
    port: parseInt(process.env.API_PORT || '8083', 10),
    baseUrl: process.env.API_BASE_URL || 'http://localhost:8083',
  },
  
  // Database
  database: {
    path: process.env.DB_PATH || './database.json',
    backupEnabled: process.env.DB_BACKUP_ENABLED === 'true',
    backupInterval: parseInt(process.env.DB_BACKUP_INTERVAL || '3600000', 10),
  },
  
  // Cloudinary
  cloudinary: {
    cloudName: requireEnv('CLOUDINARY_CLOUD_NAME', 'demo'),
    apiKey: requireEnv('CLOUDINARY_API_KEY', ''),
    apiSecret: requireEnv('CLOUDINARY_API_SECRET', ''),
    uploadPreset: requireEnv('CLOUDINARY_UPLOAD_PRESET', 'default'),
  },
  
  // Authentication
  auth: {
    jwtSecret: requireEnv('JWT_SECRET', 'default_jwt_secret_change_in_production'),
    jwtAccessExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    jwtRefreshExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
    sessionSecret: requireEnv('SESSION_SECRET', 'default_session_secret'),
    encryptionKey: requireEnv('ENCRYPTION_KEY', 'default_encryption_key'),
  },
  
  // CORS
  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:8081,http://localhost:19006,http://localhost:3000')
      .split(',')
      .map(origin => origin.trim()),
  },
  
  // Email
  email: {
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT || '2525', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    fromName: process.env.EMAIL_FROM_NAME || 'Healthy Restaurant',
    fromAddress: process.env.EMAIL_FROM_ADDRESS || 'noreply@healthyrestaurant.com',
  },
  
  // SMS
  sms: {
    provider: process.env.SMS_PROVIDER || 'twilio',
    accountSid: process.env.SMS_ACCOUNT_SID || '',
    authToken: process.env.SMS_AUTH_TOKEN || '',
    fromNumber: process.env.SMS_FROM_NUMBER || '',
  },
  
  // Payment
  payment: {
    stripe: {
      publicKey: process.env.STRIPE_PUBLIC_KEY || '',
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    },
  },
  
  // Push Notifications
  notifications: {
    fcm: {
      serverKey: process.env.FCM_SERVER_KEY || '',
      projectId: process.env.FCM_PROJECT_ID || '',
    },
    apns: {
      keyId: process.env.APNS_KEY_ID || '',
      teamId: process.env.APNS_TEAM_ID || '',
      authKeyPath: process.env.APNS_AUTH_KEY_PATH || './certs/AuthKey.p8',
    },
  },
  
  // Analytics
  analytics: {
    gaTrackingId: process.env.GA_TRACKING_ID || '',
    sentryDsn: process.env.SENTRY_DSN || '',
    sentryEnvironment: process.env.SENTRY_ENVIRONMENT || 'development',
  },
  
  // Redis (Optional)
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  
  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif,image/webp')
      .split(',')
      .map(type => type.trim()),
  },
  
  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs/app.log',
  },
  
  // Feature Flags
  features: {
    offlineMode: process.env.FEATURE_OFFLINE_MODE === 'true',
    notifications: process.env.FEATURE_NOTIFICATIONS === 'true',
    subscriptions: process.env.FEATURE_SUBSCRIPTIONS === 'true',
    analytics: process.env.FEATURE_ANALYTICS === 'true',
  },
};

/**
 * Validation: التحقق من الإعدادات المطلوبة في Production
 */
const validateConfig = () => {
  if (config.isProduction) {
    const required = [
      'JWT_SECRET',
      'SESSION_SECRET',
      'ENCRYPTION_KEY',
      'CLOUDINARY_API_KEY',
      'CLOUDINARY_API_SECRET',
    ];
    
    const missing = required.filter(key => !process.env[key] || process.env[key] === '');
    
    if (missing.length > 0) {
      console.error('❌ Missing required environment variables in production:');
      missing.forEach(key => console.error(`   - ${key}`));
      console.error('\n⚠️  Using default values can be a security risk!');
    }
  }
};

// Run validation
validateConfig();

// Log configuration summary
if (config.isDevelopment) {
  console.log('✅ Environment Configuration Loaded:');
  console.log(`   - Environment: ${config.env}`);
  console.log(`   - Server Port: ${config.server.port}`);
  console.log(`   - API URL: ${config.server.baseUrl}`);
  console.log(`   - Database: ${config.database.path}`);
  console.log(`   - CORS Origins: ${config.cors.origins.length} domains`);
  console.log(`   - Features: ${Object.keys(config.features).filter(k => config.features[k]).join(', ')}`);
}

module.exports = config;
