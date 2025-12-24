# ⚡ دليل سريع: تفعيل رفع الصور

## ✅ تم إنجازه

1. ✅ تثبيت `expo-image-picker`
2. ✅ إنشاء ملف إعدادات Cloudinary
3. ✅ تحديث واجهة إضافة الوجبات
4. ✅ دعم اختيار الصور من المعرض
5. ✅ دعم التقاط صور بالكاميرا
6. ✅ عرض الصور الحقيقية في القوائم

## 🔧 خطوة واحدة متبقية

### قم بتحديث إعدادات Cloudinary:

افتح الملف:
```
apps/mobile/src/config/cloudinary.ts
```

غيّر هذه السطور:
```typescript
export const CLOUDINARY_CONFIG = {
  cloudName: 'YOUR_CLOUD_NAME',     // 👈 ضع اسمك هنا
  uploadPreset: 'ml_default',        // 👈 أو اسم preset الذي أنشأته
  apiKey: 'YOUR_API_KEY',
};
```

### كيف تحصل على البيانات؟

1. **سجّل مجاناً**: https://cloudinary.com/users/register/free
2. **افتح Dashboard**: ستجد `Cloud Name` و `API Key`
3. **أنشئ Upload Preset**:
   - اذهب إلى Settings → Upload → Add upload preset
   - اجعله **Unsigned** (مهم!)
   - احفظ الاسم

### اختبار سريع:

```bash
# أعد تشغيل التطبيق
cd apps/mobile
npx expo start

# في التطبيق:
# 1. اذهب إلى إدارة الوجبات
# 2. اضغط + لإضافة وجبة
# 3. اضغط على منطقة الصورة
# 4. اختر صورة من المعرض
# 5. احفظ!
```

## 📝 ملاحظات

- **بدون إعدادات Cloudinary**: ستستخدم إيموجي عشوائي
- **مع Cloudinary**: ستُرفع الصور الحقيقية ✨
- **الصور المرفوعة**: تُحفظ في مجلد `meals`
- **التكلفة**: مجاني حتى 25GB!

## 🎯 النتيجة

بعد الإعداد، ستتمكن من:
- ✅ رفع صور حقيقية للوجبات
- ✅ عرضها في القوائم والجداول
- ✅ التحكم الكامل في الصور عبر Cloudinary

---

**تفاصيل أكثر؟** اقرأ `CLOUDINARY_SETUP.md` 📚
