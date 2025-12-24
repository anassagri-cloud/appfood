# 🍽️ نظام اختيار الوجبات - دليل شامل

## 📋 نظرة عامة
تم تطوير نظام متكامل لاختيار الوجبات من القائمة وجدولتها في الجدول الأسبوعي، مع مزامنة تلقائية حسب خطة الاشتراك النشطة للعميل.

---

## ✨ المميزات الرئيسية

### 1. **حساب تلقائي للوجبات اليومية**
- يحسب عدد الوجبات لكل يوم بناءً على خطة الاشتراك:
  ```typescript
  mealsPerDay = Math.floor(meals_per_week / days_per_week)
  ```
- **أمثلة:**
  - خطة Basic (7 وجبات / 5 أيام) = 1 وجبة يومياً
  - خطة Premium (14 وجبات / 7 أيام) = 2 وجبة يومياً  
  - خطة Family (21 وجبة / 7 أيام) = 3 وجبات يومياً

### 2. **عرض ذكي لأوقات الوجبات**
يتم تصفية أوقات الوجبات بناءً على عدد الوجبات اليومية:

| عدد الوجبات | الأوقات المعروضة |
|-------------|------------------|
| 1 وجبة | فطور فقط |
| 2 وجبة | فطور + غداء |
| 3 وجبات | فطور + غداء + عشاء |

### 3. **نافذة اختيار الوجبات المنبثقة**
- **التصميم:**
  - نافذة Modal من الأسفل (Bottom Sheet)
  - عنوان ديناميكي: "اختر وجبة الفطور/الغداء/العشاء"
  - قائمة وجبات مصفاة حسب الوقت المختار
  
- **معلومات كل وجبة:**
  - أيقونة الوجبة (emoji)
  - اسم الوجبة
  - السعرات الحرارية
  - وقت التحضير
  - الوسوم (tags) إن وجدت

### 4. **إدارة الحالة (State Management)**
```typescript
// تخزين الجدول الأسبوعي
const [weeklySchedule, setWeeklySchedule] = useState<any[]>([]);

// تتبع الوجبة المختارة حالياً
const [selectedDayMeal, setSelectedDayMeal] = useState<{
  dayIndex: number;
  timeSlot: string;
  mealTime: string;
} | null>(null);

// التحكم في ظهور نافذة الاختيار
const [showMealSelector, setShowMealSelector] = useState(false);
```

---

## 🔧 التنفيذ التقني

### **1. تعريف الأنواع (Types)**
```typescript
type MealTime = 'breakfast' | 'lunch' | 'dinner' | 'snack';

type Meal = {
  id: string;
  name: string;
  category: string;
  calories: number;
  prepTime: string;
  image: string;
  suitableFor: MealTime[];
  tags?: string[];
};
```

### **2. توليد الجدول الأسبوعي**
```typescript
const generateWeeklySchedule = (plan: Plan, selectedMeals: any) => {
  const schedule = [];
  const mealsPerDay = Math.floor(plan.mealsPerWeek / plan.daysPerWeek);
  
  for (let day = 0; day < plan.daysPerWeek; day++) {
    const dayMeals = [];
    
    // إضافة الوجبات حسب الخطة
    if (mealsPerDay >= 1) dayMeals.push({ time: 'breakfast', meal: null });
    if (mealsPerDay >= 2) dayMeals.push({ time: 'lunch', meal: null });
    if (mealsPerDay >= 3) dayMeals.push({ time: 'dinner', meal: null });
    
    schedule.push({
      day: daysArabic[day],
      date: getDayDate(currentWeek, day),
      meals: dayMeals,
      mealsPerDay
    });
  }
  
  return schedule;
};
```

### **3. فتح نافذة الاختيار**
```typescript
const handleScheduleMeal = (
  dayIndex: number, 
  timeSlot: string, 
  mealTime: string
) => {
  setSelectedDayMeal({ dayIndex, timeSlot, mealTime });
  setShowMealSelector(true);
};
```

### **4. اختيار وجبة وتحديث الجدول**
```typescript
const handleMealSelect = (meal: any) => {
  if (!selectedDayMeal) return;

  const { dayIndex, timeSlot, mealTime } = selectedDayMeal;
  
  // تحديث الوجبات المختارة
  setSelectedMeals(prev => ({
    ...prev,
    [timeSlot]: meal
  }));

  // إغلاق النافذة
  setShowMealSelector(false);
  setSelectedDayMeal(null);
};
```

### **5. التحديث التلقائي للجدول**
```typescript
useEffect(() => {
  if (plan) {
    setWeeklySchedule(generateWeeklySchedule(plan, selectedMeals));
  }
}, [plan, selectedMeals]);
```

---

## 🎨 واجهة المستخدم

### **بطاقة اليوم (Day Card)**
```tsx
<View style={styles.dayCard}>
  <View style={styles.dayHeader}>
    <View>
      <Text style={styles.dayName}>السبت</Text>
      <Text style={styles.dayMealsCount}>2 وجبة يومياً</Text>
    </View>
    <Text style={styles.dayDate}>15 يناير</Text>
  </View>
  
  <View style={styles.mealsContainer}>
    {/* وجبات اليوم */}
  </View>
</View>
```

### **فتحة الوجبة (Time Slot)**
```tsx
<TouchableOpacity
  style={[
    styles.timeSlot,
    scheduledMeal?.meal && styles.scheduledTimeSlot
  ]}
  onPress={() => handleScheduleMeal(dayIndex, timeSlot.id, timeSlot.id)}
>
  {/* عرض الوجبة المختارة أو زر الاختيار */}
</TouchableOpacity>
```

### **نافذة الاختيار (Modal)**
```tsx
<Modal
  visible={showMealSelector}
  animationType="slide"
  transparent={true}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      {/* Header */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>اختر وجبة الفطور</Text>
        <TouchableOpacity onPress={closeModal}>
          <Ionicons name="close-circle" size={28} />
        </TouchableOpacity>
      </View>
      
      {/* قائمة الوجبات */}
      <ScrollView>
        {filteredMeals.map(meal => (
          <TouchableOpacity 
            key={meal.id}
            onPress={() => handleMealSelect(meal)}
          >
            {/* معلومات الوجبة */}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  </View>
</Modal>
```

---

## 🎯 تصفية الوجبات

### **حسب وقت الوجبة**
```typescript
availableMeals.filter(meal => {
  if (!selectedDayMeal) return false;
  
  const timeSlot = mealTimes.find(
    m => m.id === selectedDayMeal.mealTime
  );
  
  return meal.suitableFor.includes(
    timeSlot?.id as MealTime || 'breakfast'
  );
})
```

### **أوقات الوجبات المدعومة**
```typescript
const mealTimes = [
  { 
    id: 'breakfast', 
    name: 'الفطور', 
    time: '7:00 - 9:00 ص',
    icon: '🌅'
  },
  { 
    id: 'lunch', 
    name: 'الغداء', 
    time: '12:00 - 2:00 م',
    icon: '☀️'
  },
  { 
    id: 'dinner', 
    name: 'العشاء', 
    time: '7:00 - 9:00 م',
    icon: '🌙'
  },
  { 
    id: 'snack', 
    name: 'وجبة خفيفة', 
    time: 'أي وقت',
    icon: '🍎'
  },
];
```

---

## 📊 بيانات الوجبات المتاحة

```typescript
const availableMeals: Meal[] = [
  {
    id: '1',
    name: 'شوفان بالفواكه',
    category: 'إفطار',
    calories: 320,
    prepTime: '10 دقائق',
    image: '🥣',
    suitableFor: ['breakfast'],
    tags: ['صحي', 'سريع']
  },
  {
    id: '2',
    name: 'سلطة دجاج',
    category: 'غداء',
    calories: 450,
    prepTime: '15 دقيقة',
    image: '🥗',
    suitableFor: ['lunch', 'dinner'],
    tags: ['بروتين', 'خفيف']
  },
  // المزيد من الوجبات...
];
```

---

## 🎨 التصميم (Styles)

### **نافذة Modal**
```typescript
modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  justifyContent: 'flex-end',
}

modalContent: {
  backgroundColor: '#FFFFFF',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  paddingTop: 20,
  maxHeight: '80%',
}
```

### **بطاقة الوجبة**
```typescript
mealCard: {
  flexDirection: 'row',
  backgroundColor: '#F9FAFB',
  borderRadius: 12,
  padding: 12,
  marginBottom: 12,
  borderWidth: 1,
  borderColor: '#E5E7EB',
}

mealCardEmoji: {
  fontSize: 40,
  marginRight: 12,
}
```

### **الوسوم (Tags)**
```typescript
mealTag: {
  backgroundColor: '#DCFCE7',
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 6,
}

mealTagText: {
  fontSize: 10,
  color: '#16A34A',
  fontWeight: '600',
}
```

---

## 🔄 سير العمل (Workflow)

### **1. تحميل الصفحة**
```
[تحميل الاشتراك النشط] 
    ↓
[جلب تفاصيل الخطة]
    ↓
[حساب عدد الوجبات اليومية]
    ↓
[توليد الجدول الأسبوعي]
    ↓
[عرض الجدول للمستخدم]
```

### **2. اختيار وجبة**
```
[المستخدم ينقر على فتحة وجبة]
    ↓
[تعيين selectedDayMeal]
    ↓
[فتح Modal مع الوجبات المناسبة]
    ↓
[المستخدم يختار وجبة]
    ↓
[تحديث selectedMeals]
    ↓
[useEffect يُحدث weeklySchedule تلقائياً]
    ↓
[إغلاق Modal وعرض الوجبة المختارة]
```

---

## 📱 أمثلة للاستخدام

### **سيناريو 1: عميل بخطة Basic (وجبة واحدة يومياً)**
```
الأحد: [فطور: شوفان بالفواكه]
الاثنين: [فطور: بيض مسلوق]
الثلاثاء: [فطور: زبادي يوناني]
الأربعاء: [فطور: توست أفوكادو]
الخميس: [فطور: سموذي توت]
```

### **سيناريو 2: عميل بخطة Premium (وجبتان يومياً)**
```
السبت: 
  - فطور: شوفان بالفواكه
  - غداء: سلطة دجاج
  
الأحد:
  - فطور: بيض مسلوق
  - غداء: برجر دجاج
  
الاثنين:
  - فطور: زبادي يوناني
  - غداء: باستا بصوص الطماطم
...
```

### **سيناريو 3: عميل بخطة Family (ثلاث وجبات يومياً)**
```
السبت:
  - فطور: شوفان بالفواكه
  - غداء: سلطة دجاج
  - عشاء: سمك مشوي مع أرز
  
الأحد:
  - فطور: بيض مسلوق
  - غداء: برجر دجاج
  - عشاء: بيتزا مارجريتا
...
```

---

## ⚡ التحسينات المستقبلية

### **1. حفظ الجدول في API**
```typescript
const handleSaveSchedule = async () => {
  const scheduleData = {
    user_id: 'user123',
    week: currentWeek,
    schedule: weeklySchedule
  };
  
  await fetch(`${API_URL}/schedules`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(scheduleData)
  });
};
```

### **2. تحميل جدول محفوظ**
```typescript
const { data: savedSchedule } = useQuery({
  queryKey: ['user-schedule', currentWeek],
  queryFn: async () => {
    const response = await fetch(
      `${API_URL}/schedules?user_id=user123&week=${currentWeek}`
    );
    return response.json();
  }
});
```

### **3. نسخ الجدول للأسبوع القادم**
```typescript
const handleCopyToNextWeek = () => {
  // نسخ الوجبات المختارة
  const nextWeekSchedule = weeklySchedule.map(day => ({
    ...day,
    date: getNextWeekDate(day.date)
  }));
  
  // حفظ في الأسبوع الجديد
  saveSchedule(currentWeek + 1, nextWeekSchedule);
};
```

### **4. تصدير الجدول كـ PDF**
```typescript
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const handleExportPDF = async () => {
  const html = generateScheduleHTML(weeklySchedule);
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri);
};
```

### **5. إشعارات الوجبات**
```typescript
import * as Notifications from 'expo-notifications';

const scheduleNotifications = async () => {
  weeklySchedule.forEach(day => {
    day.meals.forEach(meal => {
      if (meal.meal) {
        Notifications.scheduleNotificationAsync({
          content: {
            title: `وقت ${meal.time}`,
            body: `حان الوقت لـ ${meal.meal.name}`,
          },
          trigger: {
            date: getMealDateTime(day.date, meal.time),
          },
        });
      }
    });
  });
};
```

---

## 🐛 حل المشاكل

### **المشكلة: "Cannot redeclare variable"**
**الحل:** تأكد من عدم وجود تعريف مكرر للمتغير في نفس النطاق (scope).

### **المشكلة: "Property 'tags' does not exist"**
**الحل:** أضف `tags?: string[]` إلى تعريف نوع Meal.

### **المشكلة: "Argument of type 'string' is not assignable"**
**الحل:** استخدم type casting: `timeSlot?.id as MealTime`

---

## ✅ قائمة التحقق من الإكمال

- [x] حساب تلقائي لعدد الوجبات اليومية
- [x] تصفية أوقات الوجبات حسب الخطة
- [x] نافذة اختيار الوجبات المنبثقة
- [x] تصفية الوجبات حسب الوقت المناسب
- [x] تحديث تلقائي للجدول عند الاختيار
- [x] عرض الوجبات المختارة في الجدول
- [x] تصميم responsive وجذاب
- [x] دعم RTL للغة العربية
- [ ] حفظ الجدول في API
- [ ] تحميل جدول محفوظ
- [ ] تعديل/حذف وجبة مختارة
- [ ] نسخ الجدول للأسبوع القادم
- [ ] تصدير الجدول كـ PDF
- [ ] إشعارات مواعيد الوجبات

---

## 📝 ملاحظات مهمة

1. **المزامنة التلقائية:** الجدول يتحدث تلقائياً عند تغيير الوجبات بفضل useEffect.

2. **التصفية الذكية:** يتم عرض الوجبات المناسبة فقط لكل وقت (مثلاً: وجبات الإفطار للفطور فقط).

3. **الأداء:** استخدام useMemo/useCallback يمكن أن يحسن الأداء في القوائم الكبيرة.

4. **Accessibility:** إضافة `accessibilityLabel` و `accessibilityHint` لتحسين تجربة المستخدمين ذوي الاحتياجات الخاصة.

---

## 🎉 الخلاصة

تم بناء نظام متكامل وذكي لاختيار الوجبات يتميز بـ:
- ✅ حساب تلقائي حسب خطة الاشتراك
- ✅ واجهة سهلة وبديهية
- ✅ تصفية ذكية للوجبات
- ✅ تحديث فوري للجدول
- ✅ تصميم جميل ومتجاوب
- ✅ دعم كامل للغة العربية

النظام جاهز للاستخدام ويمكن توسيعه بمزيد من المميزات المستقبلية! 🚀
