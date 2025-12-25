# 🔐 Environment Variables & Configuration Guide

**تاريخ:** 24 ديسمبر 2025  
**الإصدار:** 1.0.0  
**الحالة:** ✅ مكتمل

---

## 📋 جدول المحتويات

1. [نظرة عامة](#نظرة-عامة)
2. [هيكل الملفات](#هيكل-الملفات)
3. [إعداد البيئة](#إعداد-البيئة)
4. [المتغيرات المتاحة](#المتغيرات-المتاحة)
5. [استخدام Config في الكود](#استخدام-config-في-الكود)
6. [أمثلة عملية](#أمثلة-عملية)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 نظرة عامة

تم تطبيق نظام **Environment Variables** متكامل عبر المشروع بالكامل:

✅ **API Server** (Node.js/Express)  
✅ **Mobile App** (React Native/Expo)  
✅ **Web App** (React/Vite)

### الفوائد الرئيسية:

- 🔒 **أمان أفضل**: لا يوجد credentials في الكود
- 🌍 **Multi-Environment**: Dev, Staging, Production
- ⚙️ **سهولة التكوين**: تغيير الإعدادات دون تعديل الكود
- 🚀 **Deployment Ready**: جاهز للنشر على أي platform

---

## 📁 هيكل الملفات

```
createxyz-project/
├── .env                    # Environment variables رئيسية (محلية)
├── .env.example            # Template للمتغيرات (يُرفع على Git)
├── .env.development        # إعدادات Development
├── .env.production         # إعدادات Production
├── .gitignore              # يحمي .env من الرفع
│
├── api/
│   ├── config/
│   │   └── env.js          # ⭐ API Config Layer
│   ├── server.js           # يستخدم config/env.js
│   └── .env                # API environment variables
│
├── apps/
│   ├── mobile/
│   │   ├── src/
│   │   │   └── config/
│   │   │       ├── env.ts       # ⭐ Mobile Env Config
│   │   │       ├── index.ts     # ⭐ Centralized Config
│   │   │       └── api.ts       # يستخدم config
│   │   ├── app.config.js        # Expo config with env vars
│   │   ├── eas.json             # Build configs per environment
│   │   └── .env                 # Mobile environment variables
│   │
│   └── web/
│       ├── src/
│       │   └── config/
│       │       └── env.ts       # ⭐ Web Env Config
│       └── .env                 # Web environment variables
```

---

## ⚙️ إعداد البيئة

### 1️⃣ إعداد API Server

```bash
cd api

# إنشاء .env من template
cp ../.env.example .env

# تعديل المتغيرات
nano .env
```

**المتغيرات المطلوبة:**
```bash
NODE_ENV=development
API_PORT=8083
API_BASE_URL=http://localhost:8083
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
JWT_SECRET=your_jwt_secret_minimum_32_characters
```

**تشغيل API:**
```bash
npm install dotenv
node server.js
```

---

### 2️⃣ إعداد Mobile App

```bash
cd apps/mobile

# إنشاء .env
nano .env
```

**المتغيرات المطلوبة:**
```bash
EXPO_PUBLIC_API_URL=http://localhost:8083
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=demo
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=dev_preset
EXPO_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_xxxxx
```

**تشغيل App:**
```bash
npx expo start
```

**Build للبيئات المختلفة:**
```bash
# Development
eas build --profile development --platform ios

# Staging
eas build --profile preview --platform android

# Production
eas build --profile production --platform all
```

---

### 3️⃣ إعداد Web App

```bash
cd apps/web

# إنشاء .env
nano .env
```

**المتغيرات المطلوبة:**
```bash
VITE_API_URL=http://localhost:8083
VITE_CLOUDINARY_CLOUD_NAME=demo
VITE_CLOUDINARY_UPLOAD_PRESET=dev_preset
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxx
```

**تشغيل App:**
```bash
npm run dev
```

---

## 🔑 المتغيرات المتاحة

### API Server Variables

| المتغير | الوصف | القيمة الافتراضية | مطلوب؟ |
|---------|--------|-------------------|--------|
| `NODE_ENV` | البيئة الحالية | `development` | ✅ |
| `API_PORT` | منفذ الـ API | `8083` | ✅ |
| `API_BASE_URL` | URL الأساسي | `http://localhost:8083` | ✅ |
| `DB_PATH` | مسار Database | `./api/database.json` | ✅ |
| `CLOUDINARY_CLOUD_NAME` | اسم Cloud | `demo` | ✅ |
| `CLOUDINARY_API_KEY` | API Key | - | ✅ Production |
| `CLOUDINARY_API_SECRET` | API Secret | - | ✅ Production |
| `JWT_SECRET` | سر التوقيع | - | ✅ Production |
| `CORS_ORIGINS` | Origins مسموحة | `http://localhost:8081,...` | ✅ |

### Mobile App Variables

| المتغير | الوصف | القيمة الافتراضية | مطلوب؟ |
|---------|--------|-------------------|--------|
| `EXPO_PUBLIC_API_URL` | API URL | `http://localhost:8083` | ✅ |
| `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud | `demo` | ✅ |
| `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Upload Preset | `default` | ✅ |
| `EXPO_PUBLIC_STRIPE_PUBLIC_KEY` | Stripe Key | - | ✅ Production |
| `EXPO_PUBLIC_GA_TRACKING_ID` | Google Analytics | - | ❌ |
| `EXPO_PUBLIC_FEATURE_OFFLINE_MODE` | Offline Mode | `true` | ❌ |

### Web App Variables

| المتغير | الوصف | القيمة الافتراضية | مطلوب؟ |
|---------|--------|-------------------|--------|
| `VITE_API_URL` | API URL | `http://localhost:8083` | ✅ |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud | `demo` | ✅ |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Upload Preset | `default` | ✅ |
| `VITE_STRIPE_PUBLIC_KEY` | Stripe Key | - | ✅ Production |
| `VITE_FEATURE_ANALYTICS` | Analytics | `false` | ❌ |

---

## 💻 استخدام Config في الكود

### 🔹 API Server (Node.js)

```javascript
// استيراد Config
const config = require('./config/env');

// استخدام المتغيرات
app.listen(config.server.port, () => {
  console.log(`Server running on ${config.server.baseUrl}`);
});

// التحقق من البيئة
if (config.isProduction) {
  // Production-specific code
}

// استخدام Cloudinary
const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${config.cloudinary.cloudName}/upload`;
```

---

### 🔹 Mobile App (React Native)

```typescript
// استيراد Config
import { config, getApiUrl, API_ENDPOINTS } from '../config';

// استخدام API URL
const fetchMeals = async () => {
  const url = getApiUrl(API_ENDPOINTS.MEALS);
  const response = await fetch(url);
  // ...
};

// التحقق من Features
if (config.features.offlineMode) {
  // Load من cache
}

// استخدام Cloudinary
import { getCloudinaryImageUrl } from '../config';

const imageUrl = getCloudinaryImageUrl(meal.image, {
  width: 300,
  height: 200,
  quality: 'auto',
  format: 'webp',
});

<Image source={{ uri: imageUrl }} />
```

---

### 🔹 Web App (React/Vite)

```typescript
// استيراد Config
import { config } from './config/env';

// استخدام API URL
const API_URL = config.api.baseUrl;

fetch(`${API_URL}/api/meals`)
  .then(res => res.json());

// التحقق من Environment
if (config.isDevelopment) {
  console.log('Development mode');
}

// استخدام Stripe
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(config.payment.stripePublicKey);
```

---

## 📚 أمثلة عملية

### مثال 1: API Call مع Retry Logic

```typescript
import { config } from '../config';

const fetchWithRetry = async (url: string, attempts = config.api.retryAttempts) => {
  try {
    const response = await fetch(url, {
      timeout: config.api.timeout,
    });
    return response;
  } catch (error) {
    if (attempts > 1) {
      await new Promise(resolve => setTimeout(resolve, config.api.retryDelay));
      return fetchWithRetry(url, attempts - 1);
    }
    throw error;
  }
};
```

### مثال 2: Conditional Features

```typescript
import { config, isFeatureEnabled } from '../config';

const NotificationsScreen = () => {
  if (!isFeatureEnabled('notifications')) {
    return <ComingSoonScreen />;
  }
  
  return <NotificationsContent />;
};
```

### مثال 3: Storage Keys

```typescript
import { getStorageKey } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';

// حفظ
await AsyncStorage.setItem(
  getStorageKey('authToken'),
  token
);

// قراءة
const token = await AsyncStorage.getItem(
  getStorageKey('authToken')
);
```

### مثال 4: Cache Management

```typescript
import { getCacheDuration } from '../config';

const isCacheValid = (timestamp: number, type: 'meals' | 'categories') => {
  const duration = getCacheDuration(type);
  return Date.now() - timestamp < duration;
};
```

---

## ✅ Best Practices

### 1. لا تُرفع `.env` على Git

```bash
# .gitignore
.env
.env.local
.env.*.local

# Keep templates only
!.env.example
!.env.development
!.env.production
```

### 2. استخدم قيم افتراضية آمنة

```javascript
// ❌ BAD
const apiKey = process.env.API_KEY;

// ✅ GOOD
const apiKey = process.env.API_KEY || 'default_safe_key';
```

### 3. Validate في Production

```javascript
if (config.isProduction) {
  const required = ['JWT_SECRET', 'API_KEY'];
  required.forEach(key => {
    if (!process.env[key]) {
      throw new Error(`Missing ${key} in production!`);
    }
  });
}
```

### 4. استخدم أسماء واضحة

```bash
# ❌ BAD
KEY=abc123
URL=http://example.com

# ✅ GOOD
CLOUDINARY_API_KEY=abc123
API_BASE_URL=http://example.com
```

### 5. Documentation للفريق

```bash
# .env.example مع تعليقات
# API Configuration
API_PORT=8083  # Port for API server
API_BASE_URL=http://localhost:8083  # Base URL for API
```

---

## 🐛 Troubleshooting

### المشكلة 1: المتغيرات لا تُقرأ

**الأعراض:**
```
Warning: Environment variable API_URL is not set
```

**الحل:**
```bash
# 1. تأكد من وجود الملف
ls -la .env

# 2. تأكد من الاسم الصحيح
# Mobile: EXPO_PUBLIC_API_URL
# Web: VITE_API_URL
# API: API_URL

# 3. أعد تشغيل التطبيق
npm run dev
```

---

### المشكلة 2: Expo لا يقرأ المتغيرات

**الأعراض:**
```
config.api.baseUrl is undefined
```

**الحل:**
```bash
# 1. تأكد من البادئة EXPO_PUBLIC_
EXPO_PUBLIC_API_URL=http://localhost:8083

# 2. أعد تشغيل مع clear cache
npx expo start --clear

# 3. تأكد من app.config.js يقرأ المتغيرات
cat app.config.js
```

---

### المشكلة 3: Production Build لا يعمل

**الأعراض:**
```
Configuration validation failed
```

**الحل:**
```bash
# 1. استخدم .env.production
NODE_ENV=production node server.js

# 2. تأكد من المتغيرات المطلوبة
cat .env.production

# 3. Validate قبل Build
npm run validate-config
```

---

## 🔄 Migration من القيم الثابتة

### Before (Hard-coded):
```typescript
const API_URL = 'http://localhost:8083';
const CLOUDINARY_CLOUD_NAME = 'demo';
```

### After (Environment Variables):
```typescript
import { config } from './config';

const API_URL = config.api.baseUrl;
const CLOUDINARY_CLOUD_NAME = config.cloudinary.cloudName;
```

### خطوات Migration:

1. ✅ إنشاء `.env` files
2. ✅ إضافة config layer
3. ✅ استبدال القيم الثابتة بـ `config.*`
4. ✅ Test في جميع البيئات
5. ✅ Update documentation

---

## 📊 Checklist قبل Production

- [ ] جميع `.env` files موجودة
- [ ] لا يوجد credentials في الكود
- [ ] `.gitignore` يحمي الملفات الحساسة
- [ ] `.env.example` محدّث
- [ ] Validation يعمل بشكل صحيح
- [ ] Test في Development
- [ ] Test في Staging
- [ ] Production keys جاهزة
- [ ] Documentation محدّث
- [ ] الفريق يفهم النظام

---

## 🎓 الخلاصة

### ما تم تطبيقه:

✅ **Environment Variables System** متكامل  
✅ **Config Layer** مركزي موحّد  
✅ **Multi-Environment Support** (Dev, Staging, Prod)  
✅ **Type Safety** مع TypeScript  
✅ **Validation** للإعدادات المطلوبة  
✅ **Helper Functions** للاستخدام السهل  
✅ **Documentation** شامل

### الملفات المُنشأة:

```
✅ .env.example              - Template
✅ .env.development          - Dev config
✅ .env.production           - Prod config
✅ .gitignore                - Security
✅ api/config/env.js         - API config
✅ mobile/config/env.ts      - Mobile config
✅ mobile/config/index.ts    - Centralized config
✅ mobile/app.config.js      - Expo config
✅ mobile/eas.json           - Build configs
✅ web/config/env.ts         - Web config
```

---

**تاريخ آخر تحديث:** 24 ديسمبر 2025  
**الإصدار:** 1.0.0  
**الحالة:** ✅ Production Ready
