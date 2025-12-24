# 💾 نظام الحفظ المحلي للصور - Offline Mode

## المشكلة
عند فشل رفع الصورة إلى Cloudinary (بسبب ضعف الاتصال أو مشاكل في السيرفر):
- ❌ الصورة تضيع
- ❌ المستخدم يحتاج لإعادة اختيار الصورة
- ❌ تجربة مستخدم سيئة

## الحل ✅

### نظام الحفظ المحلي التلقائي
عند فشل رفع الصورة:
1. ✅ **حفظ تلقائي** للصورة محلياً
2. ✅ **إشعار المستخدم** بأن الصورة ستُرفع لاحقاً
3. ✅ **إعادة محاولة تلقائية** عند توفر الاتصال
4. ✅ **حذف تلقائي** بعد نجاح الرفع

## كيف يعمل؟

### 1. الحفظ التلقائي

عند فشل رفع الصورة، يتم:

```typescript
// للويب
localStorage: 'local_image_1735046400000' → base64 data

// للموبايل
FileSystem: /pending_uploads/pending_1735046400000.jpg
```

### 2. قائمة الصور المعلقة

```typescript
AsyncStorage: 'pending_images' → [
  {
    key: 'local_image_1735046400000',  // للويب
    path: '/pending_uploads/...jpg',   // للموبايل
    timestamp: 1735046400000
  }
]
```

### 3. إعادة المحاولة

```typescript
import { retryPendingUploads } from './config/cloudinary';

// يدوياً
const result = await retryPendingUploads();
console.log(`✅ ${result.success} uploaded, ❌ ${result.failed} failed`);

// تلقائياً (عند فتح التطبيق)
useEffect(() => {
  retryPendingUploads();
}, []);
```

## الدوال المتاحة

### 1. `saveImageLocally(imageUri: string)`
حفظ صورة محلياً بشكل يدوي.

```typescript
try {
  const localPath = await saveImageLocally(imageUri);
  console.log('Saved:', localPath);
} catch (error) {
  console.error('Failed to save:', error);
}
```

### 2. `uploadImageToCloudinary(imageUri, saveLocallyOnFailure)`
رفع صورة مع fallback تلقائي للحفظ المحلي.

```typescript
try {
  // محاولة الرفع، مع حفظ محلي عند الفشل
  const url = await uploadImageToCloudinary(imageUri, true);
  
  if (url.startsWith('local://')) {
    Alert.alert('حُفظت محلياً', 'ستُرفع الصورة عند توفر الاتصال');
  } else {
    Alert.alert('نجح!', 'تم رفع الصورة بنجاح');
  }
} catch (error) {
  Alert.alert('خطأ', 'فشل حفظ الصورة');
}
```

### 3. `retryPendingUploads()`
إعادة محاولة رفع جميع الصور المعلقة.

```typescript
const { success, failed } = await retryPendingUploads();
console.log(`✅ ${success} نجح، ❌ ${failed} فشل`);
```

### 4. `getPendingUploadsCount()`
الحصول على عدد الصور المعلقة.

```typescript
const count = await getPendingUploadsCount();
if (count > 0) {
  Alert.alert('تنبيه', `لديك ${count} صور غير مرفوعة`);
}
```

## التطبيق العملي

### في App.tsx أو _layout.tsx

```typescript
import { retryPendingUploads, getPendingUploadsCount } from './config/cloudinary';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export default function RootLayout() {
  const [pendingCount, setPendingCount] = useState(0);

  // عند فتح التطبيق
  useEffect(() => {
    checkPendingUploads();
  }, []);

  // عند العودة للتطبيق
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        checkPendingUploads();
      }
    });

    return () => subscription.remove();
  }, []);

  const checkPendingUploads = async () => {
    const count = await getPendingUploadsCount();
    setPendingCount(count);

    if (count > 0) {
      // محاولة الرفع التلقائية
      const result = await retryPendingUploads();
      
      if (result.success > 0) {
        Alert.alert(
          'تم الرفع! 🎉',
          `تم رفع ${result.success} صورة بنجاح`
        );
      }

      // تحديث العدد
      const newCount = await getPendingUploadsCount();
      setPendingCount(newCount);
    }
  };

  return (
    <View>
      {pendingCount > 0 && (
        <View style={styles.pendingBanner}>
          <Text>⚠️ لديك {pendingCount} صور غير مرفوعة</Text>
          <TouchableOpacity onPress={checkPendingUploads}>
            <Text style={styles.retryButton}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      )}
      {/* باقي المحتوى */}
    </View>
  );
}
```

### في meals.tsx

```typescript
const handleSaveMeal = async () => {
  if (selectedImage) {
    try {
      const imageUrl = await uploadImageToCloudinary(selectedImage, true);
      
      if (imageUrl.startsWith('local://')) {
        // الصورة محفوظة محلياً
        Alert.alert(
          'حُفظت محلياً 💾',
          'فشل رفع الصورة، لكن تم حفظها محلياً.\nستُرفع تلقائياً عند توفر الاتصال.',
          [{ text: 'حسناً' }]
        );
        // حفظ الوجبة مع معرف محلي
        saveMealWithLocalImage(imageUrl);
      } else {
        // الصورة رُفعت بنجاح
        saveMealWithCloudinaryUrl(imageUrl);
      }
    } catch (error) {
      Alert.alert('خطأ', 'فشل حفظ الصورة حتى محلياً');
    }
  }
};
```

## الفوائد

### ✅ تجربة مستخدم أفضل
- لا حاجة لإعادة اختيار الصورة
- الصور لا تضيع
- رفع تلقائي في الخلفية

### ✅ يعمل بدون إنترنت
- حفظ الصور محلياً
- رفع تلقائي عند العودة أونلاين

### ✅ إدارة تلقائية
- حذف الصور بعد نجاح الرفع
- تنظيف التخزين تلقائياً

### ✅ مرونة
- حفظ يدوي أو تلقائي
- إعادة محاولة يدوية أو تلقائية
- إشعارات قابلة للتخصيص

## المنصات المدعومة

### 🌐 Web (React Native Web)
- **التخزين:** localStorage via AsyncStorage
- **الصيغة:** base64 data URIs
- **الحد الأقصى:** ~5-10 MB (حسب المتصفح)

### 📱 iOS
- **التخزين:** FileSystem (Documents Directory)
- **الصيغة:** JPEG files
- **الحد الأقصى:** حسب مساحة الجهاز

### 🤖 Android
- **التخزين:** FileSystem (Documents Directory)
- **الصيغة:** JPEG files
- **الحد الأقصى:** حسب مساحة الجهاز

## استكشاف الأخطاء

### المشكلة: الصور لا تُحفظ محلياً

**الحل:**
```typescript
// تحقق من الأذونات
import * as FileSystem from 'expo-file-system/legacy';

const dirInfo = await FileSystem.getInfoAsync(
  FileSystem.documentDirectory + 'pending_uploads/'
);
console.log('Directory exists:', dirInfo.exists);
```

### المشكلة: الصور لا تُرفع تلقائياً

**الحل:**
```typescript
// أضف listener للاتصال
import NetInfo from '@react-native-community/netinfo';

NetInfo.addEventListener(state => {
  if (state.isConnected) {
    retryPendingUploads();
  }
});
```

### المشكلة: التخزين ممتلئ

**الحل:**
```typescript
// حذف الصور القديمة (أكثر من 30 يوم)
const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

const pendingImages = JSON.parse(
  await AsyncStorage.getItem('pending_images') || '[]'
);

const filtered = pendingImages.filter(
  item => item.timestamp > thirtyDaysAgo
);

await AsyncStorage.setItem('pending_images', JSON.stringify(filtered));
```

## الأمان

### ✅ آمن
- الصور تُحفظ محلياً على جهاز المستخدم فقط
- لا يمكن لمستخدمين آخرين الوصول إليها
- تُحذف تلقائياً بعد الرفع

### ⚠️ ملاحظات
- حجم التخزين محدود (خاصة على الويب)
- الصور غير مشفرة (لا تحفظ صور حساسة)
- يُفضل ضغط الصور قبل الحفظ

## Git Commits

```bash
80dfc53 - fix: استخدام expo-file-system/legacy لتجنب deprecation warning
d3e4b9a - feat: إضافة نظام الحفظ المحلي للصور عند فشل رفعها
```

## الملفات المعدلة

- `src/config/cloudinary.ts` - النظام الكامل

## الآن جرب! 🚀

1. **قطع الاتصال بالإنترنت** (Airplane Mode)
2. **أضف وجبة مع صورة**
3. **ستُحفظ محلياً** تلقائياً
4. **أعد الاتصال**
5. **افتح التطبيق** → سترفع تلقائياً! ✅

---

**نظام ذكي للتعامل مع الصور في جميع الظروف! 💪**
