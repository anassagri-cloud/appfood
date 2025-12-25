# 🥗 Healthy Restaurant - Full Stack Application

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.79-61DAFB.svg)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020.svg)
![Node.js](https://img.shields.io/badge/Node.js-24.8-339933.svg)

**تطبيق متكامل لإدارة مطعم صحي مع نظام اشتراكات ووجبات صحية**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [API](#-api-endpoints)

</div>

---

## 📋 جدول المحتويات

- [نظرة عامة](#-نظرة-عامة)
- [المميزات](#-features)
- [البنية التقنية](#-tech-stack)
- [التثبيت](#-installation)
- [التشغيل السريع](#-quick-start)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Scripts](#-scripts)
- [Contributing](#-contributing)

---

## 🎯 نظرة عامة

**Healthy Restaurant** هو نظام متكامل لإدارة مطعم صحي يشمل:

- 📱 **Mobile App** - تطبيق موبايل لـ iOS & Android
- 🌐 **Web App** - تطبيق ويب متجاوب
- 🔧 **API Server** - خادم API مع Express.js
- 💾 **JSON Database** - قاعدة بيانات JSON بسيطة
- 🔐 **Environment Variables** - إدارة متقدمة للإعدادات
- 📊 **Admin Dashboard** - لوحة تحكم للإدارة

---

## ✨ Features

### للمستخدمين 👥

- ✅ **تصفح الوجبات الصحية** مع فلترة حسب الفئات
- ✅ **نظام الاشتراكات** مع جدولة الوجبات
- ✅ **إدارة الطلبات** مع تتبع الحالة
- ✅ **الملف الصحي** لتخصيص الوجبات
- ✅ **نظام التنبيهات** للإشعارات المهمة
- ✅ **وضع Offline** للعمل بدون إنترنت
- ✅ **رفع الصور** لـ Cloudinary

### للإدارة 👨‍💼

- ✅ **إدارة الوجبات** (إضافة، تعديل، حذف)
- ✅ **إدارة الفئات** مع ترتيب Drag & Drop
- ✅ **إدارة المستخدمين** مع البيانات الصحية
- ✅ **إدارة الطلبات** مع تحديث الحالة
- ✅ **إدارة الاشتراكات** والخطط
- ✅ **إعدادات UI** (الألوان، الصفحة الرئيسية)
- ✅ **نظام التنبيهات** مع Templates

---

## 🛠️ Tech Stack

### Frontend (Mobile)
- **React Native** 0.79.6
- **Expo SDK** 54
- **TypeScript** 5.x
- **Expo Router** 6.x للتنقل
- **React Query** 5.x للـ data fetching
- **AsyncStorage** للتخزين المحلي
- **Expo File System** للملفات

### Frontend (Web)
- **React** 19.x
- **React Router** v7
- **Vite** للبناء السريع
- **TypeScript**
- **Tailwind CSS**

### Backend
- **Node.js** 24.8
- **Express.js** 4.x
- **dotenv** لـ Environment Variables
- **JSON Database** (ملف واحد)
- **CORS** Support

### External Services
- **Cloudinary** - لرفع وتحسين الصور
- **Stripe** (قريباً) - للمدفوعات
- **Firebase FCM** (قريباً) - للإشعارات

---

## 📦 Installation

### المتطلبات الأساسية

- **Node.js** >= 18.x
- **npm** أو **yarn** أو **bun**
- **Expo CLI** (سيتم التثبيت تلقائياً)
- **iOS Simulator** (للـ Mac) أو **Android Emulator**

### خطوات التثبيت

```bash
# 1. Clone المشروع
git clone https://github.com/your-username/healthy-restaurant.git
cd healthy-restaurant

# 2. تثبيت Dependencies للـ API
cd api
npm install

# 3. تثبيت Dependencies للـ Mobile
cd ../apps/mobile
npm install

# 4. تثبيت Dependencies للـ Web (اختياري)
cd ../apps/web
npm install

# 5. العودة للمجلد الرئيسي
cd ../..
```

---

## 🚀 Quick Start

### الطريقة 1: استخدام Start Script (الأسهل)

```bash
# تشغيل API و Mobile معاً
./start.sh

# أو
npm start
```

### الطريقة 2: تشغيل يدوي

**Terminal 1 - API Server:**
```bash
cd api
node server.js
```

**Terminal 2 - Mobile App:**
```bash
cd apps/mobile
npx expo start
```

**Terminal 3 - Web App (اختياري):**
```bash
cd apps/web
npm run dev
```

### الوصول للتطبيق

- 📱 **Mobile:** Scan QR code مع Expo Go
- 🌐 **Web:** <http://localhost:8081>
- 🔧 **API:** <http://localhost:8083>
- 📊 **API Health:** <http://localhost:8083/health>

---

## 🔐 Environment Variables

### إعداد البيئة

```bash
# 1. نسخ template
cp .env.example .env

# 2. تعديل القيم
nano .env
```

### المتغيرات الأساسية

#### API Server (.env في /api)
```bash
NODE_ENV=development
API_PORT=8083
API_BASE_URL=http://localhost:8083
DB_PATH=./api/database.json

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Security
JWT_SECRET=your_jwt_secret_minimum_32_characters
SESSION_SECRET=your_session_secret
ENCRYPTION_KEY=your_encryption_key
```

#### Mobile App (.env في /apps/mobile)
```bash
EXPO_PUBLIC_API_URL=http://localhost:8083
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=demo
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=dev_preset
EXPO_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_xxxxx

# Feature Flags
EXPO_PUBLIC_FEATURE_OFFLINE_MODE=true
EXPO_PUBLIC_FEATURE_NOTIFICATIONS=true
```

📖 **Documentation الكامل:** [ENVIRONMENT_VARIABLES_GUIDE.md](./ENVIRONMENT_VARIABLES_GUIDE.md)

---

## 📡 API Endpoints

### Health Check
```bash
GET /health
```

### Users
```bash
GET    /api/users              # Get all users
GET    /api/users/:id          # Get user by ID
POST   /api/users              # Create user
PUT    /api/users/:id          # Update user
DELETE /api/users/:id          # Delete user
```

### Meals
```bash
GET    /api/restaurant/meals   # Get all meals
POST   /api/restaurant/meals   # Create meal
PUT    /api/restaurant/meals/:id
DELETE /api/restaurant/meals/:id
```

### Categories
```bash
GET    /api/categories         # Get all categories
POST   /api/categories         # Create category
PUT    /api/categories/:id     # Update category
DELETE /api/categories/:id     # Delete category
```

### Orders
```bash
GET    /api/orders             # Get all orders
POST   /api/orders             # Create order
GET    /api/orders/:id         # Get order details
PUT    /api/orders/:id         # Update order
```

### Subscriptions
```bash
GET    /api/subscriptions             # Get all subscriptions
POST   /api/subscriptions             # Create subscription
GET    /api/subscription-plans        # Get plans
```

### UI Settings
```bash
GET    /api/ui-settings        # Get UI settings
PUT    /api/ui-settings        # Update settings
```

### Notifications
```bash
GET    /api/notifications      # Get notifications
POST   /api/notifications      # Send notification
PATCH  /api/notifications/:id/read   # Mark as read
DELETE /api/notifications/:id        # Delete
```

📖 **API Documentation الكامل:** قريباً...

---

## 📁 Project Structure

```
healthy-restaurant/
├── .env                          # Root environment variables
├── .env.example                  # Template
├── .gitignore                    # Git ignore
├── package.json                  # Root package.json
├── start.sh                      # Start script
├── README.md                     # هذا الملف
│
├── api/                          # Backend API
│   ├── config/
│   │   └── env.js               # API Config
│   ├── server.js                # Express server
│   ├── database.json            # JSON Database
│   ├── package.json
│   └── .env                     # API environment variables
│
├── apps/
│   ├── mobile/                  # React Native App
│   │   ├── src/
│   │   │   ├── app/            # Expo Router screens
│   │   │   ├── components/     # React components
│   │   │   ├── contexts/       # React contexts
│   │   │   ├── services/       # API services
│   │   │   ├── types/          # TypeScript types
│   │   │   └── config/         # App config
│   │   │       ├── env.ts      # Environment config
│   │   │       ├── index.ts    # Centralized config
│   │   │       └── api.ts      # API config
│   │   ├── app.json            # Expo config
│   │   ├── app.config.js       # Dynamic Expo config
│   │   ├── eas.json            # EAS Build config
│   │   ├── package.json
│   │   └── .env                # Mobile environment variables
│   │
│   └── web/                    # React Web App
│       ├── src/
│       ├── vite.config.ts
│       ├── package.json
│       └── .env                # Web environment variables
│
└── docs/                       # Documentation
    ├── CODE_REVIEW_REPORT.md
    ├── ENVIRONMENT_VARIABLES_GUIDE.md
    ├── ENV_VARIABLES_SUMMARY.md
    └── TYPESCRIPT_ERRORS_FIXED.md
```

---

## 🎮 Scripts

### Root Level

```bash
npm start              # تشغيل API + Mobile معاً
npm run start:api      # تشغيل API فقط
npm run start:mobile   # تشغيل Mobile فقط
npm run start:web      # تشغيل Web فقط
npm run clean          # تنظيف المنافذ
npm run typecheck      # TypeScript check
```

### API Scripts

```bash
cd api
node server.js         # تشغيل Server
npm run dev            # مع nodemon (إذا ثُبّت)
```

### Mobile Scripts

```bash
cd apps/mobile
npx expo start         # تشغيل Expo
npx expo start --clear # مع clear cache
npx tsc --noEmit       # TypeScript check

# EAS Build
eas build --profile development
eas build --profile production
```

### Web Scripts

```bash
cd apps/web
npm run dev            # Development
npm run build          # Production build
npm run preview        # Preview production
```

---

## 🧪 Testing

```bash
# TypeScript Check
npm run typecheck

# Lint
npm run lint

# Unit Tests (قريباً)
npm test
```

---

## 🚢 Deployment

### Mobile App

#### Using EAS Build:

```bash
cd apps/mobile

# Development Build
eas build --profile development --platform ios
eas build --profile development --platform android

# Production Build
eas build --profile production --platform all

# Submit to Stores
eas submit --platform ios
eas submit --platform android
```

### API Server

#### Using Railway:

```bash
# 1. تثبيت Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Deploy
railway up
```

#### Using Heroku:

```bash
# 1. تثبيت Heroku CLI
brew tap heroku/brew && brew install heroku

# 2. Login
heroku login

# 3. Create app
heroku create healthy-restaurant-api

# 4. Deploy
git push heroku main
```

---

## 📖 Documentation

### المستندات المتاحة:

- 📄 [CODE_REVIEW_REPORT.md](./CODE_REVIEW_REPORT.md) - مراجعة شاملة للكود
- 📄 [ENVIRONMENT_VARIABLES_GUIDE.md](./ENVIRONMENT_VARIABLES_GUIDE.md) - دليل Environment Variables
- 📄 [ENV_VARIABLES_SUMMARY.md](./ENV_VARIABLES_SUMMARY.md) - ملخص تنفيذي
- 📄 [TYPESCRIPT_ERRORS_FIXED.md](./TYPESCRIPT_ERRORS_FIXED.md) - إصلاحات TypeScript

### مستندات قريباً:

- [ ] API Documentation (Swagger/OpenAPI)
- [ ] Component Library (Storybook)
- [ ] Testing Guide
- [ ] Deployment Guide
- [ ] Contributing Guide

---

## 🤝 Contributing

نرحب بالمساهمات! يرجى اتباع الخطوات التالية:

1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للـ branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

### قواعد الكود:

- ✅ استخدام TypeScript للأكواد الجديدة
- ✅ اتباع ESLint rules
- ✅ كتابة تعليقات توضيحية
- ✅ Testing قبل الـ commit

---

## 📝 License

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](./LICENSE) للتفاصيل.

---

## 👥 الفريق

- **Senior Software Engineer** - Full Stack Development
- **UI/UX Designer** - قريباً
- **QA Engineer** - قريباً

---

## 📞 الدعم

- 📧 Email: support@healthyrestaurant.com
- 💬 Discord: قريباً
- 🐦 Twitter: [@HealthyRestaurant](https://twitter.com/HealthyRestaurant)

---

## 🙏 شكر خاص

- [Expo](https://expo.dev/) - for amazing React Native framework
- [Cloudinary](https://cloudinary.com/) - for image management
- [React Query](https://tanstack.com/query) - for data fetching
- Community - for support and feedback

---

<div align="center">

**صُنع بـ ❤️ في المملكة العربية السعودية**

[⬆ Back to Top](#-healthy-restaurant---full-stack-application)

</div>
# appfood
