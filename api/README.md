# API Backend للتطبيق

## وصف المشروع
Backend API بسيط للتطبيق باستخدام Node.js + Express + SQLite

## المتطلبات
- Node.js (v16 أو أحدث)
- npm أو yarn

## التثبيت

1. تثبيت المكتبات:
```bash
npm install
```

2. تهيئة قاعدة البيانات:
```bash
npm run init-db
```

3. تشغيل السيرفر:
```bash
npm start
```

أو للتشغيل في وضع التطوير مع إعادة التشغيل التلقائي:
```bash
npm run dev
```

## API Endpoints

### الوجبات (Meals)
- `GET /api/restaurant/meals` - جلب جميع الوجبات
- `GET /api/restaurant/meals/:id` - جلب وجبة محددة
- `POST /api/restaurant/meals` - إضافة وجبة جديدة
- `PUT /api/restaurant/meals/:id` - تحديث وجبة
- `DELETE /api/restaurant/meals/:id` - حذف وجبة

### المستخدمين (Users)
- `GET /api/users?user_id=xxx` - جلب معلومات المستخدم
- `POST /api/users` - إنشاء أو تحديث مستخدم

### العناوين (Addresses)
- `GET /api/addresses?user_id=xxx` - جلب عناوين المستخدم
- `POST /api/addresses` - إضافة عنوان جديد
- `PUT /api/addresses` - تحديث عنوان
- `DELETE /api/addresses?id=xxx&user_id=xxx` - حذف عنوان

### الطلبات (Orders)
- `GET /api/orders?user_id=xxx` - جلب طلبات المستخدم
- `POST /api/orders` - إنشاء طلب جديد

## قاعدة البيانات

### الجداول
1. **users** - بيانات المستخدمين
2. **meals** - الوجبات المتاحة
3. **addresses** - عناوين التوصيل
4. **orders** - الطلبات
5. **order_items** - تفاصيل الطلبات
6. **subscriptions** - الاشتراكات

## البيانات الافتراضية
- مستخدم واحد: `user123`
- 10 وجبات نموذجية
- عنوانين (منزل وعمل)
- طلب واحد نموذجي

## المنفذ
السيرفر يعمل على المنفذ: `8083`

URL: `http://localhost:8083`
