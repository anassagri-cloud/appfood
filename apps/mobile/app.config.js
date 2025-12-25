/**
 * Expo App Configuration with Environment Variables
 * 
 * This file allows us to use environment variables
 * which are not supported in app.json
 */

module.exports = ({ config }) => {
  return {
    ...config,
    name: "Healthy Restaurant",
    slug: "healthy-restaurant",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.healthyrestaurant.app",
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      permissions: [
        "android.permission.RECORD_AUDIO",
        "android.permission.MODIFY_AUDIO_SETTINGS",
        "android.permission.CAMERA",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
      ],
      package: "com.healthyrestaurant.app",
    },
    plugins: [
      [
        "expo-router",
        {
          sitemap: false,
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
        },
      ],
      "expo-audio",
      [
        "expo-build-properties",
        {
          ios: {
            useFrameworks: "static",
          },
        },
      ],
      "expo-video",
      "expo-secure-store",
      "expo-web-browser",
    ],
    web: {
      bundler: "metro",
      favicon: "./assets/images/favicon.png",
    },
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
      // Environment Variables
      API_URL: process.env.EXPO_PUBLIC_API_URL || "http://localhost:8083",
      CLOUDINARY_CLOUD_NAME: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo",
      CLOUDINARY_UPLOAD_PRESET: process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "default",
      CLOUDINARY_API_KEY: process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY || "",
      STRIPE_PUBLIC_KEY: process.env.EXPO_PUBLIC_STRIPE_PUBLIC_KEY || "",
      GA_TRACKING_ID: process.env.EXPO_PUBLIC_GA_TRACKING_ID || "",
      SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN || "",
      NODE_ENV: process.env.NODE_ENV || "development",
      FEATURE_OFFLINE_MODE: process.env.EXPO_PUBLIC_FEATURE_OFFLINE_MODE || "true",
      FEATURE_NOTIFICATIONS: process.env.EXPO_PUBLIC_FEATURE_NOTIFICATIONS || "true",
      FEATURE_SUBSCRIPTIONS: process.env.EXPO_PUBLIC_FEATURE_SUBSCRIPTIONS || "true",
      FEATURE_ANALYTICS: process.env.EXPO_PUBLIC_FEATURE_ANALYTICS || "false",
      eas: {
        projectId: process.env.EAS_PROJECT_ID || "",
      },
    },
    scheme: "healthyrestaurant",
    runtimeVersion: {
      policy: "appVersion",
    },
  };
};
