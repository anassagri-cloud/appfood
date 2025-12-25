# 🚀 دليل البدء السريع - Healthy Restaurant

## ⚡ البدء في 5 دقائق

### 1. تثبيت المتطلبات ✅

```bash
# تأكد من وجود Node.js (18+)
node --version

# تثبيت dependencies
cd api && npm install && cd ..
cd apps/mobile && npm install && cd ../..
```

### 2. إعداد Environment Variables 🔐

```bash
# انسخ template
cp .env.example .env

# افتح وعدّل
nano .env
```

**القيم المطلوبة:**
```bash
# الأساسيات
API_PORT=8083
CLOUDINARY_CLOUD_NAME=demo  # أو حسابك

# الأمان (غير في Production!)
JWT_SECRET=change_this_to_secure_random_string_32_chars
```

### 3. تشغيل المشروع 🎮

**الطريقة الأسهل:**
```bash
./start.sh
# أو
npm start
```

**تشغيل يدوي:**
```bash
# Terminal 1 - API
cd api && node server.js

# Terminal 2 - Mobile
cd apps/mobile && npx expo start
```

### 4. الوصول للتطبيق 📱

- **Mobile:** Scan QR code مع Expo Go
- **Web:** افتح المتصفح على `http://localhost:8081`
- **API:** `http://localhost:8083`

---

## 🎯 اختبار سريع

### تجربة API

```bash
# Health check
curl http://localhost:8083/health

# Get meals
curl http://localhost:8083/api/restaurant/meals

# Get categories
curl http://localhost:8083/api/categories
```

### تجربة Mobile

1. ثبّت **Expo Go** على موبايلك
2. Scan الـ QR code
3. التطبيق سيفتح مباشرة!

---

## ❌ حل المشاكل الشائعة

### المشكلة: Port already in use

```bash
# تنظيف المنافذ
npm run clean

# أو يدوياً
lsof -ti:8083 | xargs kill -9
lsof -ti:8081 | xargs kill -9
```

### المشكلة: Module not found

```bash
# امسح cache وأعد التثبيت
cd api
rm -rf node_modules package-lock.json
npm install

cd ../apps/mobile
rm -rf node_modules
npm install
```

### المشكلة: Expo not starting

```bash
cd apps/mobile
npx expo start --clear
```

### المشكلة: API not responding

```bash
# تأكد من .env موجود
ls -la api/.env

# تأكد من database.json موجود
ls -la api/database.json
```

---

## 📚 خطوات إضافية

### Cloudinary Setup (للصور)

1. إنشاء حساب مجاني: https://cloudinary.com
2. احصل على:
   - Cloud Name
   - API Key
   - API Secret
3. ضعها في `.env`:
```bash
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### TypeScript Check

```bash
npm run typecheck
```

### Git Commit

```bash
git add .
git commit -m "chore: initial setup complete"
```

---

## 🎓 المزيد

- 📖 [README الكامل](./README.md)
- 🔐 [دليل Environment Variables](./ENVIRONMENT_VARIABLES_GUIDE.md)
- 🔧 [API Documentation](./docs/API.md)
- 💻 [Code Review Report](./CODE_REVIEW_REPORT.md)

---

## 💡 نصائح

1. **استخدم start.sh دائماً** - أسهل طريقة للتشغيل
2. **راقب console logs** - لأي errors
3. **جرب API أولاً** - تأكد أنه يعمل قبل Mobile
4. **استخدم Expo Go** - أسهل للتطوير
5. **اقرأ documentation** - قبل السؤال!

---

<div align="center">

**🎉 مبروك! أنت جاهز الآن**

[⬅️ العودة للـ README](./README.md)

</div>
