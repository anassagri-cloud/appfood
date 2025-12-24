# 🚀 Quick Start - نظام التنبيهات الكامل

## ⚡ البدء السريع (5 دقائق)

### 1️⃣ تهيئة قاعدة البيانات

```bash
cd api
node scripts/init-notifications-db.js
```

✅ **سيتم:**
- إضافة 4 جداول جديدة
- إنشاء 15 قالب تنبيه جاهز
- تجهيز النظام للاستخدام

---

### 2️⃣ تثبيت التبعيات المطلوبة

```bash
cd apps/mobile
npx expo install @react-native-community/datetimepicker
```

---

### 3️⃣ تشغيل Backend

```bash
cd api
node server.js
```

✅ **Server يعمل على:** `http://localhost:8083`

---

### 4️⃣ تشغيل التطبيق

```bash
cd apps/mobile
npx expo start
```

✅ **التطبيق على:** `http://localhost:8081`

---

### 5️⃣ اختبار API (Optional)

#### جلب القوالب:
```bash
curl http://localhost:8083/api/notification-templates
```

#### إرسال تنبيه:
```bash
curl -X POST http://localhost:8083/api/notifications/send \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "templateId": "sub_activated",
    "variables": {
      "userName": "أحمد",
      "planName": "خطة الصحة"
    }
  }'
```

---

## 🎯 الصفحات الجديدة المضافة

### للعملاء:
1. **مركز التنبيهات** → `/notifications`
2. **إعدادات التنبيهات** → `/notification-settings` ✨ جديد

### للإدارة:
1. **إدارة القوالب** → `/admin/notification-templates` ✨ جديد
2. **إرسال التنبيهات** → `/admin/send-notifications` ✨ جديد
3. **التقارير والإحصائيات** → `/admin/notification-analytics` ✨ جديد

---

## 📁 الملفات المضافة

```
apps/mobile/src/app/(tabs)/
├── notification-settings.tsx          ✨ جديد - إعدادات العميل
└── admin/
    ├── notification-templates.tsx     ✨ جديد - إدارة القوالب
    ├── send-notifications.tsx         ✨ جديد - إرسال وجدولة
    └── notification-analytics.tsx     ✨ جديد - التقارير
```

#### جلب تنبيهات مستخدم:
```bash
curl http://localhost:8083/api/notifications?userId=user123
```

---

### 4️⃣ إضافة في التطبيق

#### Step 1: إضافة Provider

في `apps/mobile/App.tsx` أو `_layout.tsx`:

```tsx
import { NotificationProvider } from './src/contexts/NotificationContext';

export default function App() {
  return (
    <NotificationProvider>
      {/* باقي التطبيق */}
    </NotificationProvider>
  );
}
```

#### Step 2: إضافة Bell في Header

```tsx
import { NotificationBell } from './src/components/NotificationBell';

function Header() {
  return (
    <View style={styles.header}>
      <Text>التطبيق</Text>
      <NotificationBell />  {/* ← إضافة الجرس */}
    </View>
  );
}
```

#### Step 3: استخدام في أي Component

```tsx
import { useNotifications } from '../contexts/NotificationContext';

function MyScreen() {
  const { notifications, unreadCount, fetchNotifications } = useNotifications();

  useEffect(() => {
    fetchNotifications('user123');
  }, []);

  return (
    <View>
      <Text>لديك {unreadCount} تنبيهات</Text>
      {notifications.map(n => (
        <Text key={n.id}>{n.icon} {n.title_ar}</Text>
      ))}
    </View>
  );
}
```

---

## 🎯 أمثلة عملية

### مثال 1: إرسال تنبيه عند تفعيل اشتراك

```javascript
// في كود تفعيل الاشتراك
async function activateSubscription(userId, planName) {
  // ... كود التفعيل

  // إرسال تنبيه
  await fetch('http://localhost:8083/api/notifications/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: userId,
      templateId: 'sub_activated',
      variables: {
        userName: user.name,
        planName: planName,
        startDate: new Date().toISOString(),
        endDate: new Date(+new Date() + 30*24*60*60*1000).toISOString()
      }
    })
  });
}
```

---

### مثال 2: إرسال تذكير بانتهاء الاشتراك

```javascript
// Cron Job يعمل يومياً في الساعة 9 صباحاً
cron.schedule('0 9 * * *', async () => {
  const subscriptions = await getSubscriptions();
  
  for (const sub of subscriptions) {
    const daysLeft = daysBetween(new Date(), new Date(sub.endDate));
    
    // إرسال تذكير قبل 7، 3، 1 أيام
    if ([7, 3, 1].includes(daysLeft)) {
      await fetch('http://localhost:8083/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: sub.userId,
          templateId: 'sub_expiring_soon',
          variables: {
            planName: sub.planName,
            daysLeft: daysLeft,
            expiryDate: sub.endDate
          }
        })
      });
    }
  }
});
```

---

### مثال 3: تتبع حالة الطلب

```javascript
// عند تحديث حالة الطلب
async function updateOrderStatus(orderId, newStatus) {
  const order = await getOrder(orderId);
  
  // تحديث الحالة
  order.status = newStatus;
  await saveOrder(order);
  
  // إرسال تنبيه حسب الحالة
  let templateId;
  let variables = {
    orderNumber: order.number
  };
  
  switch (newStatus) {
    case 'out_for_delivery':
      templateId = 'out_for_delivery';
      variables.estimatedTime = '30';
      variables.driverName = order.driver.name;
      variables.driverPhone = order.driver.phone;
      break;
      
    case 'delivered':
      templateId = 'delivery_completed';
      variables.deliveryTime = new Date().toLocaleTimeString('ar-SA');
      break;
  }
  
  if (templateId) {
    await fetch('http://localhost:8083/api/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: order.userId,
        templateId,
        variables
      })
    });
  }
}
```

---

## 📱 كيفية الاستخدام في التطبيق

### 1️⃣ عرض عدد التنبيهات غير المقروءة

```tsx
function MyHeader() {
  const { unreadCount } = useNotifications();
  
  return (
    <View>
      <Text>لديك {unreadCount} تنبيهات جديدة</Text>
    </View>
  );
}
```

---

### 2️⃣ عرض قائمة التنبيهات

```tsx
function NotificationsList() {
  const { notifications, markAsRead } = useNotifications();
  
  return (
    <FlatList
      data={notifications}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => markAsRead(item.id)}>
          <View style={!item.isRead && styles.unread}>
            <Text>{item.icon} {item.title_ar}</Text>
            <Text>{item.body_ar}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}
```

---

### 3️⃣ فلترة التنبيهات

```tsx
function FilteredNotifications() {
  const { filterByType, filterByRead } = useNotifications();
  
  const mealNotifications = filterByType('meal');
  const unreadNotifications = filterByRead(false);
  
  return (
    <View>
      <Text>تنبيهات الوجبات: {mealNotifications.length}</Text>
      <Text>غير المقروءة: {unreadNotifications.length}</Text>
    </View>
  );
}
```

---

### 4️⃣ تحديث الإعدادات

```tsx
function NotificationSettings() {
  const { settings, updateSettings } = useNotifications();
  
  const toggleMealNotifications = async () => {
    await updateSettings({
      userId: 'user123',
      meal: {
        enabled: !settings?.meal.enabled,
        channels: ['push', 'in-app']
      }
    });
  };
  
  return (
    <Switch
      value={settings?.meal.enabled}
      onValueChange={toggleMealNotifications}
    />
  );
}
```

---

## 🔧 Troubleshooting

### المشكلة: API لا يعمل

```bash
# تأكد من أن Server يعمل
curl http://localhost:8083/api/notification-templates

# إذا لم يعمل، تحقق من:
# 1. هل Server يعمل؟
cd api && npm start

# 2. هل Database initialized؟
node scripts/init-notifications-db.js
```

---

### المشكلة: التنبيهات لا تظهر

```tsx
// تأكد من أنك أضفت Provider
<NotificationProvider>
  {/* التطبيق */}
</NotificationProvider>

// تأكد من أنك تستدعي fetchNotifications
const { fetchNotifications } = useNotifications();
useEffect(() => {
  fetchNotifications('user123'); // ← هذا مهم!
}, []);
```

---

### المشكلة: عدّاد التنبيهات خاطئ

```tsx
// تأكد من أن API يرجع unreadCount
const data = await fetch('/api/notifications?userId=user123').then(r => r.json());
console.log(data.unreadCount); // يجب أن يظهر الرقم الصحيح

// إذا كان صحيحاً في API لكن خاطئ في UI، أعد تحميل:
fetchNotifications('user123');
```

---

## 📚 المزيد من الموارد

- 📖 **التوثيق الكامل:** `NOTIFICATION_SYSTEM_COMPLETE.md`
- 📋 **الملخص:** `NOTIFICATION_SYSTEM_SUMMARY.md`
- 🔧 **API Reference:** في `NOTIFICATION_SYSTEM_COMPLETE.md` - القسم 2
- 🎨 **UI Components:** في `NOTIFICATION_SYSTEM_COMPLETE.md` - القسم 3

---

## ✅ Checklist

قبل الإطلاق، تأكد من:

- [ ] Database initialized
- [ ] Server يعمل
- [ ] NotificationProvider مُضاف
- [ ] NotificationBell في Header
- [ ] اختبرت إرسال تنبيه
- [ ] اختبرت جلب التنبيهات
- [ ] اختبرت تحديد كمقروء
- [ ] اختبرت الفلاتر
- [ ] اختبرت على iOS و Android

---

## 🎉 خلصنا!

نظام التنبيهات **جاهز للاستخدام**! 

لأي استفسارات، راجع التوثيق الكامل أو اتصل بفريق التطوير.

Happy Coding! 🚀
