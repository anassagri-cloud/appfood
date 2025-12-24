# ✅ إصلاح: خطأ 400 Bad Request عند إرسال التنبيهات

## 📅 التاريخ
24 ديسمبر 2025

## 🐛 المشكلة

عند محاولة إرسال تنبيهات جماعية في صفحة **إرسال التنبيهات**، يظهر الخطأ التالي:

```
XHR POST http://localhost:8083/api/notifications/send-bulk
[HTTP/1.1 400 Bad Request 3ms]
```

## 🔍 السبب

### 1. تعارض في أسماء الحقول

**الكود في Frontend (send-notifications.tsx):**
```typescript
const notificationData = {
  template_id: selectedTemplate,  // ❌ snake_case
  user_ids: targetUserIds,        // ❌ snake_case
  variables: customVariables,
  scheduled_at: scheduleType === 'scheduled' ? scheduledDate.toISOString() : null,
};
```

**ما يتوقعه Backend (server.js):**
```javascript
const { userIds, templateId, variables, filters } = req.body;

if (!templateId) {  // ✅ camelCase
  return res.status(400).json({ success: false, error: 'templateId is required' });
}
```

**النتيجة:** الخادم لا يجد `templateId` فيرجع خطأ 400.

### 2. معالجة الاستجابة غير صحيحة

**الكود القديم:**
```typescript
const result: any = await response.json();
Alert.alert(
  'نجح',
  `تم إرسال ${result.data.sent} تنبيه بنجاح`  // ❌ result.data.sent
);
```

**ما يرجعه API:**
```json
{
  "success": true,
  "message": "Bulk notifications sent",
  "sent": 5,          // ✅ مباشرة في الجذر
  "failed": 0,
  "sentNotifications": [...],
  "failedNotifications": []
}
```

## ✅ الحل

### 1. تصحيح أسماء الحقول

```typescript
const notificationData = {
  templateId: selectedTemplate,  // ✅ camelCase
  userIds: targetUserIds,        // ✅ camelCase
  variables: customVariables,
  scheduled_at: scheduleType === 'scheduled' ? scheduledDate.toISOString() : null,
};
```

### 2. تصحيح معالجة الاستجابة

```typescript
if (response.ok) {
  const result: any = await response.json();
  Alert.alert(
    'نجح',
    scheduleType === 'immediate'
      ? `تم إرسال ${result.sent || 0} تنبيه بنجاح`  // ✅ result.sent
      : `تم جدولة ${result.sent || 0} تنبيه`
  );
  resetForm();
} else {
  const errorData: any = await response.json();
  Alert.alert('خطأ', errorData.error || 'فشل إرسال التنبيهات');
}
```

## 📝 التغييرات المطبقة

### الملف: `send-notifications.tsx`

#### 1. تحديث أسماء الحقول في الطلب

```diff
const notificationData = {
-  template_id: selectedTemplate,
-  user_ids: targetUserIds,
+  templateId: selectedTemplate,  // API expects camelCase
+  userIds: targetUserIds,        // API expects camelCase
   variables: customVariables,
   scheduled_at: scheduleType === 'scheduled' ? scheduledDate.toISOString() : null,
};
```

#### 2. تحديث معالجة الاستجابة

```diff
if (response.ok) {
  const result: any = await response.json();
  Alert.alert(
    'نجح',
    scheduleType === 'immediate'
-      ? `تم إرسال ${result.data.sent} تنبيه بنجاح`
-      : `تم جدولة ${result.data.scheduled} تنبيه`
+      ? `تم إرسال ${result.sent || 0} تنبيه بنجاح`
+      : `تم جدولة ${result.sent || 0} تنبيه`
  );
  resetForm();
} else {
+  const errorData: any = await response.json();
-  Alert.alert('خطأ', 'فشل إرسال التنبيهات');
+  Alert.alert('خطأ', errorData.error || 'فشل إرسال التنبيهات');
}
```

## 🔄 API Endpoint Details

### POST `/api/notifications/send-bulk`

**Request Body:**
```json
{
  "templateId": 1,               // ✅ camelCase (required)
  "userIds": ["user1", "user2"], // ✅ camelCase (required)
  "variables": {                 // Optional
    "user_name": "أحمد",
    "order_id": "12345"
  },
  "scheduled_at": null           // Optional (for scheduling)
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Bulk notifications sent",
  "sent": 5,
  "failed": 0,
  "sentNotifications": [
    {
      "id": "notif_123",
      "userId": "user1",
      "templateId": 1,
      "title_ar": "طلبك جاهز",
      "body_ar": "طلب رقم 12345 جاهز للاستلام"
    }
  ],
  "failedNotifications": []
}
```

**Response (Error - 400):**
```json
{
  "success": false,
  "error": "templateId is required"
}
```

## 🧪 الاختبار

### قبل الإصلاح:
```
✓ اختيار قالب
✓ اختيار مستخدمين
✓ ملء المتغيرات
✓ الضغط على "إرسال الآن"
❌ خطأ 400: Bad Request
```

### بعد الإصلاح:
```
✓ اختيار قالب
✓ اختيار مستخدمين
✓ ملء المتغيرات
✓ الضغط على "إرسال الآن"
✅ رسالة نجاح: "تم إرسال 3 تنبيه بنجاح"
✅ يتم مسح النموذج تلقائياً
```

## 📊 مقارنة تنسيقات البيانات

### تنسيق snake_case (خاطئ)
```json
{
  "template_id": 1,
  "user_ids": ["user1", "user2"],
  "variables": {...}
}
```

### تنسيق camelCase (صحيح)
```json
{
  "templateId": 1,
  "userIds": ["user1", "user2"],
  "variables": {...}
}
```

## 🎯 النتيجة

✅ **تم إصلاح خطأ 400 Bad Request**  
✅ **إرسال التنبيهات يعمل بشكل صحيح**  
✅ **رسائل الخطأ واضحة وتفصيلية**  
✅ **معالجة الاستجابة صحيحة**  
✅ **النموذج يتم مسحه بعد الإرسال**  

## 📁 الملفات المعدلة

```
✅ /apps/mobile/src/app/(tabs)/admin/send-notifications.tsx
```

## 🔗 نقاط API ذات الصلة

```
POST /api/notifications/send-bulk   - إرسال تنبيهات جماعية
POST /api/notifications/send        - إرسال تنبيه واحد
GET  /api/notification-templates    - جلب القوالب
GET  /api/users/all                 - جلب المستخدمين
```

## ⚠️ ملاحظات مهمة

### 1. تنسيق أسماء الحقول
- Backend يستخدم **camelCase** في معظم الحالات
- التزم بـ camelCase في جميع طلبات API

### 2. معالجة الأخطاء
```typescript
// ✅ دائماً اقرأ رسالة الخطأ من الخادم
const errorData = await response.json();
Alert.alert('خطأ', errorData.error || 'رسالة افتراضية');
```

### 3. التحقق من البيانات
```typescript
// ✅ استخدم || 0 لتجنب undefined
`تم إرسال ${result.sent || 0} تنبيه بنجاح`
```

---

**تم الإصلاح بتاريخ:** 24 ديسمبر 2025  
**الحالة:** ✅ تم الاختبار والتأكد من العمل  
**الأخطاء:** 0 ✅
