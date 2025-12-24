# 🔔 نظام التنبيهات المتكامل - Documentation

## 📋 نظرة عامة

نظام تنبيهات شامل واحترافي لتطبيق الوجبات الصحية، يغطي جميع الجوانب من قاعدة البيانات حتى الواجهة الأمامية.

---

## 🗄️ 1. قاعدة البيانات (Database Schema)

### الجداول الرئيسية:

#### 📊 `notifications` - جدول التنبيهات

```json
{
  "id": "notif_123456",
  "userId": "user123",
  "templateId": "sub_activated",
  "type": "subscription|payment|meal|health|marketing",
  "priority": "low|medium|high|critical",
  "title_ar": "تم تفعيل اشتراكك 🎉",
  "title_en": "Subscription Activated 🎉",
  "body_ar": "مرحباً أحمد، تم تفعيل اشتراكك خطة الصحة بنجاح",
  "body_en": "Hello Ahmed, your Health Plan subscription activated successfully",
  "icon": "🎉",
  "color": "#10b981",
  "channels": ["push", "in-app", "email"],
  "isRead": false,
  "isSent": true,
  "createdAt": "2024-12-24T10:00:00Z",
  "sentAt": "2024-12-24T10:00:01Z",
  "readAt": null,
  "metadata": {
    "userName": "أحمد",
    "planName": "خطة الصحة"
  }
}
```

**الحقول:**
- `id`: معرّف فريد للتنبيه
- `userId`: معرّف المستخدم
- `templateId`: معرّف القالب المستخدم (اختياري)
- `type`: نوع التنبيه
- `priority`: أولوية التنبيه
- `title_ar/en`: عنوان التنبيه بالعربي والإنجليزي
- `body_ar/en`: نص التنبيه
- `icon`: إيموجي أو أيقونة
- `color`: لون التنبيه (hex)
- `channels`: قنوات الإرسال
- `isRead`: حالة القراءة
- `isSent`: حالة الإرسال
- `metadata`: بيانات إضافية

---

#### 📝 `notificationTemplates` - قوالب التنبيهات

```json
{
  "id": "sub_activated",
  "type": "subscription",
  "title_ar": "تم تفعيل اشتراكك 🎉",
  "title_en": "Subscription Activated 🎉",
  "body_ar": "مرحباً {{userName}}، تم تفعيل اشتراكك {{planName}} بنجاح",
  "body_en": "Hello {{userName}}, your {{planName}} subscription activated",
  "priority": "high",
  "channels": ["push", "in-app", "email"],
  "isActive": true,
  "variables": ["userName", "planName", "startDate", "endDate"],
  "icon": "🎉",
  "color": "#10b981",
  "createdAt": "2024-12-24T10:00:00Z",
  "updatedAt": "2024-12-24T10:00:00Z"
}
```

**المتغيرات الديناميكية:**
- `{{userName}}` - اسم المستخدم
- `{{planName}}` - اسم الخطة
- `{{amount}}` - المبلغ
- `{{orderNumber}}` - رقم الطلب
- `{{deliveryTime}}` - وقت التسليم
- وغيرها...

---

#### ⚙️ `notificationSettings` - إعدادات المستخدم

```json
{
  "userId": "user123",
  "subscription": {
    "enabled": true,
    "channels": ["push", "in-app", "email"]
  },
  "payment": {
    "enabled": true,
    "channels": ["push", "in-app", "email"]
  },
  "meal": {
    "enabled": true,
    "channels": ["push", "in-app"]
  },
  "health": {
    "enabled": true,
    "channels": ["push", "in-app"]
  },
  "marketing": {
    "enabled": false,
    "channels": ["email"]
  },
  "doNotDisturb": {
    "enabled": false,
    "startTime": "22:00",
    "endTime": "08:00"
  },
  "createdAt": "2024-12-24T10:00:00Z",
  "updatedAt": "2024-12-24T10:00:00Z"
}
```

---

#### 📊 `notificationLogs` - سجلات التنبيهات

```json
{
  "id": "log_123456",
  "notificationId": "notif_123456",
  "userId": "user123",
  "templateId": "sub_activated",
  "status": "sent|failed|delivered|opened",
  "createdAt": "2024-12-24T10:00:00Z",
  "sentAt": "2024-12-24T10:00:01Z",
  "channels": ["push", "in-app"],
  "error": null
}
```

---

## 🔌 2. Backend APIs

### Base URL
```
http://localhost:8083/api
```

### Endpoints

#### 🔔 GET /api/notifications
جلب تنبيهات المستخدم

**Query Parameters:**
```
?userId=user123&type=subscription&isRead=false&limit=50&offset=0
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif_123",
      "userId": "user123",
      "type": "subscription",
      "title_ar": "تم تفعيل اشتراكك",
      ...
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  },
  "unreadCount": 25
}
```

---

#### 🔔 POST /api/notifications
إنشاء تنبيه جديد

**Body:**
```json
{
  "userId": "user123",
  "templateId": "sub_activated",
  "variables": {
    "userName": "أحمد",
    "planName": "خطة الصحة"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Notification created successfully",
  "notification": { ... }
}
```

---

#### 🔔 PATCH /api/notifications/:id/read
تحديد تنبيه كمقروء

**Response:**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "notification": { ... }
}
```

---

#### 🔔 DELETE /api/notifications/:id
حذف تنبيه

**Response:**
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

---

#### 📝 GET /api/notification-templates
جلب قوالب التنبيهات

**Query Parameters:**
```
?type=subscription&isActive=true
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "sub_activated",
      "type": "subscription",
      "title_ar": "تم تفعيل اشتراكك",
      ...
    }
  ],
  "total": 15
}
```

---

#### 📝 POST /api/notification-templates
إنشاء قالب جديد

**Body:**
```json
{
  "id": "custom_template",
  "type": "general",
  "title_ar": "إشعار خاص",
  "title_en": "Special Notification",
  "body_ar": "مرحباً {{userName}}، لديك رسالة جديدة",
  "body_en": "Hello {{userName}}, you have a new message",
  "priority": "medium",
  "channels": ["push", "in-app"],
  "variables": ["userName"],
  "icon": "🔔",
  "color": "#3b82f6"
}
```

---

#### ⚙️ GET /api/notification-settings
جلب إعدادات المستخدم

**Query Parameters:**
```
?userId=user123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "user123",
    "subscription": { "enabled": true, "channels": [...] },
    ...
  }
}
```

---

#### ⚙️ PUT /api/notification-settings
تحديث إعدادات المستخدم

**Body:**
```json
{
  "userId": "user123",
  "subscription": {
    "enabled": true,
    "channels": ["push", "in-app"]
  },
  "marketing": {
    "enabled": false,
    "channels": []
  },
  "doNotDisturb": {
    "enabled": true,
    "startTime": "22:00",
    "endTime": "08:00"
  }
}
```

---

#### 📨 POST /api/notifications/send
إرسال تنبيه لمستخدم واحد

**Body:**
```json
{
  "userId": "user123",
  "templateId": "sub_activated",
  "variables": {
    "userName": "أحمد",
    "planName": "خطة الصحة"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Notification sent successfully",
  "notification": { ... },
  "sent": true
}
```

---

#### 📨 POST /api/notifications/send-bulk
إرسال تنبيهات لعدة مستخدمين

**Body:**
```json
{
  "userIds": ["user123", "user456", "user789"],
  "templateId": "special_offer",
  "variables": {
    "discount": "20",
    "expiryDate": "31-12-2024"
  }
}
```

أو استخدام الفلاتر:

```json
{
  "filters": {
    "subscriptionType": "خطة الصحة"
  },
  "templateId": "special_offer",
  "variables": { ... }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bulk notifications sent",
  "sent": 150,
  "failed": 5,
  "sentNotifications": [...],
  "failedNotifications": [
    { "userId": "user999", "reason": "disabled_by_user" }
  ]
}
```

---

## 📱 3. Frontend Components

### NotificationContext

**استخدام:**
```tsx
import { useNotifications } from '../contexts/NotificationContext';

function MyComponent() {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    deleteNotification
  } = useNotifications();

  useEffect(() => {
    fetchNotifications('user123');
  }, []);

  return (
    <View>
      <Text>عدد غير المقروءة: {unreadCount}</Text>
      {notifications.map(notif => (
        <TouchableOpacity onPress={() => markAsRead(notif.id)}>
          <Text>{notif.title_ar}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
```

---

### NotificationBell Component

**استخدام:**
```tsx
import { NotificationBell } from '../components/NotificationBell';

function Header() {
  return (
    <View style={styles.header}>
      <Text>التطبيق</Text>
      <NotificationBell />
    </View>
  );
}
```

**الميزات:**
- ✅ عدّاد التنبيهات غير المقروءة
- ✅ أنيميشن عند وجود تنبيهات جديدة
- ✅ تنقل إلى صفحة Notification Center

---

### Notifications Screen

**المسار:**
```
/notifications
```

**الميزات:**
- ✅ عرض جميع التنبيهات
- ✅ فلترة حسب النوع (اشتراك، دفع، وجبة، صحة، عروض)
- ✅ فلترة حسب حالة القراءة
- ✅ تحديد تنبيه كمقروء
- ✅ تحديد الكل كمقروء
- ✅ حذف تنبيه
- ✅ Pull-to-refresh
- ✅ Offline support

---

## 📝 4. قوالب التنبيهات المُعدّة مسبقاً

### 1️⃣ تنبيهات الاشتراك

| ID | الوصف | الأولوية |
|----|--------|----------|
| `sub_activated` | تفعيل الاشتراك | High |
| `sub_expiring_soon` | اقتراب انتهاء الاشتراك | Medium |
| `sub_renewed` | تجديد الاشتراك | High |

### 2️⃣ تنبيهات الدفع

| ID | الوصف | الأولوية |
|----|--------|----------|
| `payment_success` | نجاح الدفع | High |
| `payment_failed` | فشل الدفع | Critical |

### 3️⃣ تنبيهات الوجبات

| ID | الوصف | الأولوية |
|----|--------|----------|
| `meals_selected` | تأكيد اختيار الوجبات | Medium |
| `delivery_reminder` | تذكير بموعد التسليم | Medium |
| `out_for_delivery` | طلبك في الطريق | High |
| `delivery_completed` | اكتمال التوصيل | Medium |

### 4️⃣ تنبيهات صحية

| ID | الوصف | الأولوية |
|----|--------|----------|
| `drink_water` | تذكير بشرب الماء | Low |
| `meal_time` | حان موعد الوجبة | Medium |
| `calories_exceeded` | تجاوز السعرات اليومية | Low |
| `meal_suggestion` | اقتراح وجبة | Low |

### 5️⃣ تنبيهات تسويقية

| ID | الوصف | الأولوية |
|----|--------|----------|
| `special_offer` | عرض خاص | Low |

---

## 🎯 5. سيناريوهات الاستخدام (Use Cases)

### السيناريو 1️⃣: تفعيل اشتراك جديد

```javascript
// عند تفعيل اشتراك جديد
await fetch('http://localhost:8083/api/notifications/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'user123',
    templateId: 'sub_activated',
    variables: {
      userName: 'أحمد',
      planName: 'خطة الصحة',
      startDate: '2024-12-24',
      endDate: '2025-01-24'
    }
  })
});
```

---

### السيناريو 2️⃣: تذكير بانتهاء الاشتراك

```javascript
// كرون جوب يعمل يومياً
const expiringSubscriptions = subscriptions.filter(
  s => daysBetween(today, s.endDate) <= 7
);

for (const sub of expiringSubscriptions) {
  await fetch('http://localhost:8083/api/notifications/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: sub.userId,
      templateId: 'sub_expiring_soon',
      variables: {
        planName: sub.planName,
        daysLeft: daysBetween(today, sub.endDate),
        expiryDate: sub.endDate
      }
    })
  });
}
```

---

### السيناريو 3️⃣: إرسال عرض خاص لجميع المشتركين

```javascript
// إرسال لكل المشتركين في خطة معينة
await fetch('http://localhost:8083/api/notifications/send-bulk', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    filters: {
      subscriptionType: 'خطة الصحة'
    },
    templateId: 'special_offer',
    variables: {
      discount: '20',
      expiryDate: '31-12-2024',
      offerCode: 'HEALTH20'
    }
  })
});
```

---

### السيناريو 4️⃣: تتبع حالة الطلب

```javascript
// عند خروج الطلب للتوصيل
await fetch('http://localhost:8083/api/notifications/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: order.userId,
    templateId: 'out_for_delivery',
    variables: {
      orderNumber: order.number,
      estimatedTime: '30',
      driverName: 'محمد',
      driverPhone: '+966501234567'
    }
  })
});

// عند اكتمال التوصيل
await fetch('http://localhost:8083/api/notifications/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: order.userId,
    templateId: 'delivery_completed',
    variables: {
      orderNumber: order.number,
      deliveryTime: new Date().toLocaleTimeString('ar-SA')
    }
  })
});
```

---

## 🔧 6. Setup Guide

### 1️⃣ تشغيل Database Script

```bash
cd api
node scripts/init-notifications-db.js
```

---

### 2️⃣ تشغيل Backend

```bash
cd api
npm start
# أو
node server.js
```

سيعمل Server على: `http://localhost:8083`

---

### 3️⃣ إضافة NotificationProvider في App

```tsx
// App.tsx أو _layout.tsx
import { NotificationProvider } from './src/contexts/NotificationContext';

export default function App() {
  return (
    <NotificationProvider>
      {/* باقي التطبيق */}
    </NotificationProvider>
  );
}
```

---

### 4️⃣ إضافة NotificationBell في Header

```tsx
// Header component
import { NotificationBell } from './components/NotificationBell';

<View style={styles.header}>
  <NotificationBell />
</View>
```

---

## 📊 7. Analytics & Reports

### Metrics مهمة:

1. **معدل الفتح (Open Rate)**
```sql
SELECT 
  templateId,
  COUNT(*) as total_sent,
  SUM(CASE WHEN isRead THEN 1 ELSE 0 END) as opened,
  (SUM(CASE WHEN isRead THEN 1 ELSE 0 END) * 100.0 / COUNT(*)) as open_rate
FROM notifications
WHERE sentAt > DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY templateId;
```

2. **أكثر التنبيهات شيوعاً**
```sql
SELECT type, COUNT(*) as count
FROM notifications
GROUP BY type
ORDER BY count DESC;
```

3. **التنبيهات الفاشلة**
```sql
SELECT *
FROM notificationLogs
WHERE status = 'failed'
ORDER BY createdAt DESC
LIMIT 100;
```

---

## ⚠️ 8. Best Practices

### ✅ DO:
- استخدم أولويات مناسبة (`critical` للمهم فقط)
- احترم إعدادات "عدم الإزعاج"
- استخدم Templates بدلاً من نصوص hardcoded
- Log كل التنبيهات للتحليل
- اختبر على أجهزة مختلفة

### ❌ DON'T:
- لا ترسل تنبيهات كثيرة (Spam)
- لا تستخدم `critical` لكل شيء
- لا ترسل تنبيهات تسويقية بدون موافقة
- لا تنسى التعامل مع الأخطاء
- لا تتجاهل feedback المستخدمين

---

## 🔮 9. المزايا المستقبلية

### Phase 2:
- [ ] Push Notifications (Firebase/OneSignal)
- [ ] Email Integration (SendGrid/Mailgun)
- [ ] SMS/WhatsApp Integration
- [ ] Rich Notifications (صور، أزرار)
- [ ] Notification Grouping
- [ ] A/B Testing للتنبيهات

### Phase 3:
- [ ] AI-powered timing (أفضل وقت للإرسال)
- [ ] Personalization Engine
- [ ] Multi-language support (أكثر من عربي/إنجليزي)
- [ ] Advanced Analytics Dashboard
- [ ] Automation Rules

---

## 📞 10. Support & Contact

لأي استفسارات أو مشاكل:
- 📧 Email: support@healthmeals.com
- 📱 Phone: +966 50 123 4567
- 💬 Slack: #notifications-team

---

## ✅ Checklist للإطلاق

- [x] Database Schema جاهز
- [x] Backend APIs كاملة
- [x] NotificationContext جاهز
- [x] NotificationBell component
- [ ] Notifications Screen كاملة
- [ ] Settings Screen
- [ ] Admin Dashboard
- [ ] Testing على أجهزة مختلفة
- [ ] Documentation كاملة
- [ ] Performance testing
- [ ] Security review

---

**آخر تحديث:** 24 ديسمبر 2024
**الإصدار:** 1.0.0
**الحالة:** 🚧 تحت التطوير
