# إعداد Cloudinary لرفع الصور 📸

## الخطوات المطلوبة

### 1. إنشاء حساب Cloudinary (مجاني)

1. انتقل إلى: https://cloudinary.com/users/register/free
2. قم بإنشاء حساب مجاني
3. بعد التسجيل، ستحصل على:
   - **Cloud Name** (اسم السحابة)
   - **API Key** (مفتاح API)
   - **API Secret** (سر API)

### 2. إنشاء Upload Preset

1. اذهب إلى Dashboard في Cloudinary
2. انتقل إلى **Settings** → **Upload**
3. في قسم **Upload presets**، انقر على **Add upload preset**
4. قم بتكوين الإعدادات التالية:
   ```
   Upload preset name: meals_upload (أو أي اسم تريده)
   Signing Mode: Unsigned (للسماح بالرفع من التطبيق مباشرة)
   Folder: meals (اختياري - لتنظيم الصور)
   ```
5. احفظ الإعدادات

### 3. تحديث إعدادات التطبيق

افتح الملف:
```
apps/mobile/src/config/cloudinary.ts
```

قم بتحديث القيم التالية:

```typescript
export const CLOUDINARY_CONFIG = {
  cloudName: 'YOUR_CLOUD_NAME',      // ضع Cloud Name من لوحة التحكم
  uploadPreset: 'meals_upload',      // ضع اسم Upload Preset الذي أنشأته
  apiKey: 'YOUR_API_KEY',            // اختياري
};
```

### 4. الأذونات المطلوبة في app.json

تأكد من وجود الأذونات التالية في `apps/mobile/app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "يحتاج التطبيق إلى الوصول إلى الصور لرفع صور الوجبات",
          "cameraPermission": "يحتاج التطبيق إلى الوصول إلى الكاميرا لالتقاط صور الوجبات"
        }
      ]
    ]
  }
}
```

### 5. إعادة بناء التطبيق (إذا لزم الأمر)

إذا كنت تستخدم Expo Go:
```bash
cd apps/mobile
npx expo start
```

إذا كنت تستخدم Development Build:
```bash
cd apps/mobile
npx expo prebuild
npx expo run:ios  # أو npx expo run:android
```

## كيفية الاستخدام

### من واجهة الإدارة:

1. اذهب إلى **إدارة الوجبات**
2. انقر على **+** لإضافة وجبة جديدة
3. انقر على منطقة **اختيار الصورة**
4. اختر:
   - **من المعرض 🖼️**: لاختيار صورة موجودة
   - **التقاط صورة 📷**: لالتقاط صورة جديدة
5. سيتم رفع الصورة تلقائياً إلى Cloudinary
6. احفظ الوجبة

### الميزات:

✅ **رفع صور حقيقية** بدلاً من الإيموجي
✅ **اختيار من المعرض** أو التقاط صورة بالكاميرا
✅ **ضغط وتحسين تلقائي** للصور
✅ **تخزين سحابي** مجاني حتى 25GB
✅ **روابط دائمة** للصور
✅ **مزامنة تلقائية** مع صفحة الجدول

## بنية البيانات في API

بعد رفع الصورة، يتم حفظ البيانات كالتالي:

```json
{
  "id": 1,
  "name": "سلطة الكينوا",
  "image": "🥗",                                    // إيموجي احتياطي
  "image_url": "https://res.cloudinary.com/...",   // رابط الصورة الحقيقي
  "category": "السلطات",
  "price": 45,
  "calories": 320
}
```

## استكشاف الأخطاء

### خطأ "فشل في رفع الصورة"

**الحل:**
1. تأكد من صحة `cloudName` و `uploadPreset`
2. تأكد أن Upload Preset في وضع **Unsigned**
3. تحقق من اتصال الإنترنت

### الصورة لا تظهر

**الحل:**
1. تحقق من رابط الصورة في قاعدة البيانات
2. تأكد أن الصورة موجودة في Cloudinary Dashboard
3. تحقق من أذونات الوصول في Cloudinary

### بطء في رفع الصور

**الحل:**
- قلل جودة الصورة في `ImagePicker.launchImageLibraryAsync`:
  ```typescript
  quality: 0.6  // بدلاً من 0.8
  ```

## الحد المجاني لـ Cloudinary

- ✅ **25GB** تخزين
- ✅ **25 Credits/شهر** (حوالي 25,000 عملية)
- ✅ **Bandwidth غير محدود**
- ✅ **SSL مجاني**

هذا كافي لآلاف الصور! 🎉

## روابط مفيدة

- 📚 [وثائق Cloudinary](https://cloudinary.com/documentation)
- 🎨 [Image Transformations](https://cloudinary.com/documentation/image_transformations)
- 🔧 [Upload API](https://cloudinary.com/documentation/upload_images)
- 📱 [React Native Integration](https://cloudinary.com/documentation/react_native_integration)

---

تم إعداده بواسطة GitHub Copilot ✨
