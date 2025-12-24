# 📅 نظام جدولة الوجبات وتحويلها إلى طلبات - دليل شامل

## التاريخ: 22 ديسمبر 2025

---

## 🎯 الهدف من النظام

تمكين العملاء من:
1. **جدولة وجباتهم الأسبوعية** بناءً على خطة الاشتراك
2. **اختيار وجبات مختلفة** لكل يوم ووقت (فطور، غداء، عشاء)
3. **حفظ الجدول** وتحويله تلقائياً إلى طلبات منفصلة
4. **ظهور الطلبات في لوحة الإدارة** مع تفاصيل اليوم والوقت

---

## 📊 البنية التقنية

### **1. قاعدة البيانات (database.json)**

#### **جدول schedules**
```json
{
  "schedules": [
    {
      "schedule_id": "schedule_1703251200000",
      "user_id": "user123",
      "week_start_date": "2025-12-22T10:00:00.000Z",
      "schedule_data": [
        {
          "day": "الأحد",
          "date": "22/12/2025",
          "mealsPerDay": 2,
          "meals": [
            {
              "time": "breakfast",
              "meal": {
                "id": "1",
                "name": "شوفان بالفواكه",
                "calories": 320,
                "image": "🥣"
              }
            },
            {
              "time": "lunch",
              "meal": {
                "id": "2",
                "name": "سلطة دجاج",
                "calories": 450,
                "image": "🥗"
              }
            }
          ]
        }
      ],
      "status": "converted",
      "created_at": "2025-12-22T10:00:00.000Z",
      "converted_at": "2025-12-22T10:05:00.000Z",
      "orders_count": 14
    }
  ]
}
```

#### **جدول orders (الطلبات المُولدة)**
```json
{
  "orders": [
    {
      "order_id": "order_1703251200000_0_breakfast",
      "user_id": "user123",
      "schedule_id": "schedule_1703251200000",
      "meal_id": "1",
      "meal_name": "شوفان بالفواكه",
      "meal_time": "breakfast",
      "delivery_day": "الأحد",
      "delivery_date": "22/12/2025",
      "quantity": 1,
      "price": 35,
      "total_amount": 35,
      "status": "pending",
      "payment_status": "pending",
      "notes": "طلب من الجدول الأسبوعي - فطور",
      "created_at": "2025-12-22T10:05:00.000Z"
    }
  ]
}
```

---

## 🔌 API Endpoints

### **1. POST /api/schedules**
حفظ جدول أسبوعي جديد

**Request:**
```json
{
  "user_id": "user123",
  "week_start_date": "2025-12-22T00:00:00.000Z",
  "schedule_data": [
    {
      "day": "الأحد",
      "date": "22/12/2025",
      "mealsPerDay": 2,
      "meals": [
        {
          "time": "breakfast",
          "meal": { "id": "1", "name": "شوفان", ... }
        },
        {
          "time": "lunch",
          "meal": { "id": "2", "name": "سلطة", ... }
        }
      ]
    }
  ],
  "status": "confirmed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Schedule created successfully",
  "schedule": {
    "schedule_id": "schedule_1703251200000",
    "user_id": "user123",
    "status": "confirmed",
    ...
  }
}
```

---

### **2. GET /api/schedules**
جلب جداول المستخدم

**Query Parameters:**
- `user_id` - معرف المستخدم
- `status` - حالة الجدول (draft, confirmed, converted)

**Example:**
```bash
GET /api/schedules?user_id=user123&status=confirmed
```

**Response:**
```json
{
  "success": true,
  "schedules": [
    {
      "schedule_id": "schedule_1703251200000",
      "user_id": "user123",
      "week_start_date": "2025-12-22T00:00:00.000Z",
      "status": "confirmed",
      "created_at": "2025-12-22T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### **3. POST /api/schedules/:schedule_id/convert-to-orders**
تحويل الجدول إلى طلبات منفصلة

**Example:**
```bash
POST /api/schedules/schedule_1703251200000/convert-to-orders
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully converted schedule to 14 orders",
  "schedule": {
    "schedule_id": "schedule_1703251200000",
    "status": "converted",
    "converted_at": "2025-12-22T10:05:00.000Z",
    "orders_count": 14
  },
  "orders": [
    {
      "order_id": "order_1703251200000_0_breakfast",
      "meal_name": "شوفان بالفواكه",
      "delivery_day": "الأحد",
      ...
    }
  ],
  "total_orders": 14
}
```

**ملاحظة:** يتم إنشاء طلب منفصل لكل وجبة في الجدول!

---

### **4. PATCH /api/schedules/:schedule_id**
تحديث حالة أو محتوى الجدول

**Request:**
```json
{
  "status": "confirmed",
  "schedule_data": [...]
}
```

---

### **5. DELETE /api/schedules/:schedule_id**
حذف جدول

**Response:**
```json
{
  "success": true,
  "message": "Schedule deleted successfully",
  "schedule": { ... }
}
```

---

## 💻 التطبيق (Frontend)

### **1. ملف التكوين (config/api.ts)**

```typescript
export const API_CONFIG = {
  ENDPOINTS: {
    SCHEDULES: '/api/schedules',
    // ... endpoints أخرى
  }
};

export const getSchedulesUrl = (): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.SCHEDULES);
};
```

---

### **2. صفحة الجدولة (schedule.tsx)**

#### **State Management:**
```typescript
const [selectedMeals, setSelectedMeals] = useState<Record<string, Meal>>({});
const [weeklySchedule, setWeeklySchedule] = useState<any[]>([]);
const [selectedDayMeal, setSelectedDayMeal] = useState<{
  dayIndex: number;
  timeSlot: string;
  mealTime: string;
} | null>(null);
```

#### **دالة حفظ الجدول:**
```typescript
const handleSaveSchedule = async () => {
  // 1. التحقق من وجود وجبات
  if (!plan || weeklySchedule.length === 0) {
    Alert.alert('تنبيه', 'الرجاء اختيار وجبات أولاً');
    return;
  }

  // 2. حفظ الجدول
  const scheduleResponse = await fetch(getSchedulesUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: 'user123',
      week_start_date: new Date().toISOString(),
      schedule_data: weeklySchedule,
      status: 'confirmed'
    })
  });

  const scheduleData: any = await scheduleResponse.json();
  const scheduleId = scheduleData.schedule.schedule_id;

  // 3. تحويل إلى طلبات
  const ordersResponse = await fetch(
    `${getSchedulesUrl()}/${scheduleId}/convert-to-orders`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }
  );

  const ordersData: any = await ordersResponse.json();

  Alert.alert(
    'تم بنجاح! ✅',
    `تم حفظ الجدول وإنشاء ${ordersData.total_orders} طلب`
  );
};
```

---

## 🔄 سير العمل الكامل

### **1. اختيار الوجبات**
```
العميل يفتح صفحة الجدولة
    ↓
يختار خطة اشتراك (basic, premium, family)
    ↓
النظام يحسب عدد الوجبات اليومية
    ↓
يعرض الجدول الأسبوعي مع فتحات الوجبات
    ↓
العميل ينقر على "اختر وجبة"
    ↓
تفتح نافذة بقائمة الوجبات المناسبة
    ↓
العميل يختار وجبة
    ↓
الوجبة تظهر في الجدول فوراً
```

### **2. حفظ وتحويل**
```
العميل يكمل اختيار كل الوجبات
    ↓
ينقر على "حفظ الجدول"
    ↓
[Frontend] POST /api/schedules
    ↓
[Backend] يحفظ الجدول في database.json
    ↓
[Frontend] POST /api/schedules/:id/convert-to-orders
    ↓
[Backend] يُولّد طلب منفصل لكل وجبة
    ↓
[Backend] يحدث status إلى "converted"
    ↓
[Frontend] يعرض رسالة نجاح
    ↓
الطلبات تظهر في لوحة الإدارة
```

### **3. في لوحة الإدارة**
```
الأدمن يفتح صفحة الطلبات
    ↓
GET /api/orders
    ↓
تُعرض جميع الطلبات بما فيها طلبات الجدول
    ↓
كل طلب يحتوي على:
  - meal_name: اسم الوجبة
  - delivery_day: اليوم (الأحد، الاثنين، ...)
  - delivery_date: التاريخ
  - meal_time: الوقت (breakfast, lunch, dinner)
  - notes: "طلب من الجدول الأسبوعي - فطور"
  - schedule_id: معرف الجدول الأصلي
```

---

## 📋 مثال عملي كامل

### **السيناريو:**
عميل بخطة Premium (14 وجبة / 7 أيام = 2 وجبة يومياً)

### **الجدول:**
```
السبت:
  - فطور: شوفان بالفواكه (35 ريال)
  - غداء: سلطة دجاج (45 ريال)

الأحد:
  - فطور: بيض مسلوق (30 ريال)
  - غداء: برجر دجاج (50 ريال)

الاثنين:
  - فطور: زبادي يوناني (35 ريال)
  - غداء: باستا بصوص الطماطم (40 ريال)

... (باقي الأيام)
```

### **النتيجة:**
- ✅ **جدول واحد** محفوظ في `schedules`
- ✅ **14 طلب منفصل** في `orders`
- ✅ **كل طلب** له يوم ووقت ووجبة محددة
- ✅ **الأدمن يرى** 14 طلب في لوحة الإدارة

---

## 🎨 واجهة المستخدم

### **بطاقة اليوم:**
```
┌─────────────────────────────────┐
│ السبت          22 ديسمبر 2025   │
│ 2 وجبة يومياً                  │
├─────────────────────────────────┤
│ 🌅 الفطور | 7:00 - 9:00 ص      │
│ 🥣 شوفان بالفواكه               │
│ 320 سعرة • 10 دقائق             │
├─────────────────────────────────┤
│ ☀️ الغداء | 12:00 - 2:00 م     │
│ 🥗 سلطة دجاج                    │
│ 450 سعرة • 15 دقيقة             │
└─────────────────────────────────┘
```

### **نافذة اختيار الوجبة:**
```
┌─────────────────────────────────┐
│ اختر وجبة الفطور            ✕  │
├─────────────────────────────────┤
│ 🥣 شوفان بالفواكه               │
│ 320 سعرة • 10 دقائق             │
│ [صحي] [سريع]                    │
├─────────────────────────────────┤
│ 🍳 بيض مسلوق مع خبز أسمر        │
│ 280 سعرة • 8 دقائق              │
│ [بروتين] [خفيف]                 │
├─────────────────────────────────┤
│ ... المزيد من الوجبات           │
└─────────────────────────────────┘
```

---

## 🔍 تمييز طلبات الجدول في لوحة الإدارة

### **الحقول المميزة:**

| الحقل | القيمة | الغرض |
|-------|--------|-------|
| `schedule_id` | `schedule_1703251200000` | ربط الطلب بالجدول الأصلي |
| `delivery_day` | `الأحد` | اليوم المطلوب للتوصيل |
| `delivery_date` | `22/12/2025` | التاريخ المحدد |
| `meal_time` | `breakfast` | وقت الوجبة |
| `notes` | `طلب من الجدول الأسبوعي - فطور` | ملاحظة توضيحية |

### **في صفحة الطلبات:**
```
📦 طلب #order_1703251200000_0_breakfast
   👤 أحمد محمد
   🍽️ شوفان بالفواكه
   📅 الأحد - 22/12/2025
   ⏰ فطور (7:00 - 9:00 ص)
   💰 35 ريال
   📝 طلب من الجدول الأسبوعي - فطور
```

---

## 📊 الإحصائيات

### **للعميل:**
- عدد الوجبات المجدولة
- إجمالي السعرات الحرارية للأسبوع
- التكلفة الإجمالية

### **للأدمن:**
- عدد الجداول المحفوظة
- عدد الطلبات المُولدة من الجداول
- أكثر الوجبات طلباً
- أكثر الأوقات ازدحاماً

---

## ⚙️ خيارات متقدمة

### **1. تحرير الجدول:**
```typescript
// قبل التحويل، يمكن تحديث الجدول
PATCH /api/schedules/:schedule_id
{
  "schedule_data": [...]
}
```

### **2. حذف الجدول:**
```typescript
// حذف جدول لم يتم تحويله بعد
DELETE /api/schedules/:schedule_id
```

### **3. جلب تاريخ الجداول:**
```typescript
// جلب كل جداول المستخدم
GET /api/schedules?user_id=user123
```

### **4. منع التحويل المكرر:**
```typescript
// الجداول المحولة (status=converted) لا يمكن تحويلها مرة أخرى
if (schedule.status === 'converted') {
  return error('Schedule already converted');
}
```

---

## 🚀 التحسينات المستقبلية

### **1. نسخ الجدول:**
```typescript
POST /api/schedules/:schedule_id/duplicate
```
نسخ جدول للأسبوع القادم بنفس الوجبات

### **2. قوالب الجداول:**
```typescript
POST /api/schedule-templates
GET /api/schedule-templates
```
حفظ جداول كقوالب للاستخدام المتكرر

### **3. التوصيات الذكية:**
```typescript
GET /api/schedules/recommendations?user_id=user123
```
اقتراح وجبات بناءً على التفضيلات والتاريخ

### **4. إشعارات مواعيد الوجبات:**
```typescript
// إرسال إشعار قبل كل وجبة بساعة
Notifications.scheduleNotification({
  title: 'موعد الفطور قريب',
  body: 'شوفان بالفواكه سيصلك قريباً!',
  trigger: delivery_date - 1hour
});
```

### **5. تقرير غذائي:**
```typescript
GET /api/schedules/:schedule_id/nutrition-report
```
تقرير تفصيلي بالسعرات والبروتين والكربوهيدرات

---

## ✅ قائمة التحقق للنشر

- [x] إنشاء API endpoints للجداول
- [x] إنشاء endpoint تحويل الجدول لطلبات
- [x] ربط الـ Frontend بالـ Backend
- [x] اختبار حفظ الجدول
- [x] اختبار تحويل الطلبات
- [x] التأكد من ظهور الطلبات في لوحة الإدارة
- [ ] إضافة تصفية للطلبات حسب المصدر (جدول/عادي)
- [ ] إضافة إحصائيات للجداول
- [ ] إضافة إشعارات
- [ ] اختبار شامل مع مستخدمين حقيقيين

---

## 🎉 الخلاصة

تم بنجاح تطوير نظام متكامل لجدولة الوجبات:

✅ **الوظائف الأساسية:**
- اختيار وجبات أسبوعية بناءً على الخطة
- حفظ الجدول في قاعدة البيانات
- تحويل تلقائي إلى طلبات منفصلة
- ظهور في لوحة إدارة الطلبات

✅ **المميزات التقنية:**
- 5 API endpoints جديدة
- هيكل بيانات محكم
- ربط كامل بين الجداول والطلبات
- دعم جميع خطط الاشتراك

✅ **تجربة المستخدم:**
- واجهة سهلة وبديهية
- اختيار سريع للوجبات
- رسالة تأكيد بعدد الطلبات
- متابعة سلسة في قسم الطلبات

**النظام جاهز للاستخدام الفعلي!** 🚀
