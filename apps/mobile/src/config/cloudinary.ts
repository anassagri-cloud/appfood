// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloudName: 'diopvbdxu', // استبدل بـ Cloud Name من حسابك
  uploadPreset: 'ml_default', // استبدل بـ Upload Preset من حسابك
  apiKey: 'NQe9G3JIqZkC16jyFN6Wwa7L9GI', // اختياري للتطبيق
};

// استيراد FileSystem من expo
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// مجلد لحفظ الصور المحلية
const getLocalImagesDir = () => {
  if (Platform.OS === 'web') {
    return 'pending_uploads/';
  }
  return `${(FileSystem as any).documentDirectory}pending_uploads/`;
};

// دالة لإنشاء مجلد الصور المحلية
const ensureLocalImagesDirExists = async () => {
  if (Platform.OS === 'web') return; // لا حاجة للويب
  
  const LOCAL_IMAGES_DIR = getLocalImagesDir();
  const dirInfo = await FileSystem.getInfoAsync(LOCAL_IMAGES_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(LOCAL_IMAGES_DIR, { intermediates: true });
    console.log('📁 Created local images directory');
  }
};

// دالة لحفظ الصورة محلياً
export const saveImageLocally = async (imageUri: string): Promise<string> => {
  try {
    if (Platform.OS === 'web') {
      // للويب: حفظ في localStorage
      console.log('💾 Saving image to localStorage...');
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      
      const timestamp = Date.now();
      const localKey = `local_image_${timestamp}`;
      await AsyncStorage.setItem(localKey, base64);
      
      // حفظ في قائمة الصور المعلقة
      const pendingImages = await AsyncStorage.getItem('pending_images');
      const pending = pendingImages ? JSON.parse(pendingImages) : [];
      pending.push({ key: localKey, timestamp });
      await AsyncStorage.setItem('pending_images', JSON.stringify(pending));
      
      console.log('✅ Image saved to localStorage:', localKey);
      return localKey;
    } else {
      // للموبايل: نسخ الصورة إلى مجلد محلي
      console.log('💾 Saving image locally for mobile...');
      await ensureLocalImagesDirExists();
      
      const timestamp = Date.now();
      const filename = `pending_${timestamp}.jpg`;
      const LOCAL_IMAGES_DIR = getLocalImagesDir();
      const localPath = `${LOCAL_IMAGES_DIR}${filename}`;
      
      await FileSystem.copyAsync({
        from: imageUri,
        to: localPath,
      });
      
      // حفظ في قائمة الصور المعلقة
      const pendingImages = await AsyncStorage.getItem('pending_images');
      const pending = pendingImages ? JSON.parse(pendingImages) : [];
      pending.push({ path: localPath, timestamp });
      await AsyncStorage.setItem('pending_images', JSON.stringify(pending));
      
      console.log('✅ Image saved locally:', localPath);
      return localPath;
    }
  } catch (error) {
    console.error('❌ Error saving image locally:', error);
    throw error;
  }
};

// حد أقصى لحجم الصورة (10 MB)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

// دالة لرفع الصورة إلى Cloudinary مع fallback للحفظ المحلي
export const uploadImageToCloudinary = async (imageUri: string, saveLocallyOnFailure = true): Promise<string> => {
  try {
    console.log('📤 Starting image upload to Cloudinary...');
    console.log('📸 Image URI:', imageUri.substring(0, 100) + '...');
    console.log('☁️ Cloud Name:', CLOUDINARY_CONFIG.cloudName);
    console.log('🔑 Upload Preset:', CLOUDINARY_CONFIG.uploadPreset);

    let base64Data: string;
    
    // تحويل الصورة إلى base64
    if (Platform.OS === 'web' || imageUri.startsWith('blob:') || imageUri.startsWith('http://localhost')) {
      // للويب: تحويل blob إلى base64 باستخدام FileReader
      console.log('🌐 Converting blob to base64 for web...');
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      console.log('✅ Image converted to base64');
    } else {
      // للموبايل (iOS/Android): استخدام expo-file-system
      console.log('📱 Converting mobile image to base64 using FileSystem...');
      
      // التحقق من حجم الصورة
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (fileInfo.exists && fileInfo.size && fileInfo.size > MAX_IMAGE_SIZE) {
        throw new Error(`حجم الصورة كبير جداً: ${(fileInfo.size / 1024 / 1024).toFixed(2)}MB. الحد الأقصى: 10MB`);
      }
      
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      // إضافة data URI prefix
      base64Data = `data:image/jpeg;base64,${base64}`;
      console.log('✅ Mobile image converted to base64');
    }

    console.log('⬆️ Uploading to Cloudinary...');
    console.log('📏 Base64 data length:', base64Data.length, 'characters');
    console.log('� Estimated size:', (base64Data.length * 0.75 / 1024).toFixed(2), 'KB');
    
    // التحقق من حجم base64 (تقريبياً 4/3 من الحجم الأصلي)
    const estimatedSize = base64Data.length * 0.75;
    if (estimatedSize > MAX_IMAGE_SIZE) {
      throw new Error(`حجم الصورة بعد التحويل كبير جداً: ${(estimatedSize / 1024 / 1024).toFixed(2)}MB`);
    }

    // رفع الصورة باستخدام base64 (مع timeout)
    const uploadPromise = fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file: base64Data,
          upload_preset: CLOUDINARY_CONFIG.uploadPreset,
          folder: 'meals',
        }),
      }
    );
    
    // إضافة timeout 30 ثانية
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('انتهت مهلة رفع الصورة (30 ثانية). جرب صورة أصغر.')), 30000);
    });
    
    const response = await Promise.race([uploadPromise, timeoutPromise]);

    console.log('📊 Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Cloudinary error response:', errorText);
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        throw new Error(`فشل في رفع الصورة: ${response.status} ${response.statusText}`);
      }
      
      throw new Error(errorData.error?.message || 'فشل في رفع الصورة');
    }

    const data: any = await response.json();
    const secureUrl = data.secure_url;
    
    console.log('✅ Image uploaded successfully!');
    console.log('🔗 Secure URL:', secureUrl);
    
    // عرض معلومات مختصرة فقط (لا نعرض الـ response الكامل لتوفير الذاكرة)
    if (data.public_id) {
      console.log('📦 Public ID:', data.public_id);
      console.log('📏 Size:', data.bytes, 'bytes');
      console.log('📐 Dimensions:', `${data.width}x${data.height}`);
    }
    
    // التحقق من أن الرابط صحيح قبل الإرجاع
    if (!secureUrl || !secureUrl.startsWith('https://')) {
      throw new Error('Invalid response from Cloudinary: no secure_url');
    }
    
    // إرجاع رابط الصورة
    console.log('🎉 Returning Cloudinary URL:', secureUrl);
    return secureUrl;
  } catch (error: any) {
    console.error('❌ Error uploading to Cloudinary:', error);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    
    // إذا فشل الرفع، احفظ الصورة محلياً
    if (saveLocallyOnFailure) {
      try {
        console.log('💾 Attempting to save image locally as fallback...');
        const localPath = await saveImageLocally(imageUri);
        console.log('✅ Image saved locally. Will retry upload later.');
        console.log('📍 Local path being returned:', `local://${localPath}`);
        
        // إرجاع مسار محلي مؤقت
        return `local://${localPath}`;
      } catch (saveError) {
        console.error('❌ Failed to save image locally:', saveError);
      }
    }
    
    console.error('🚫 Throwing error to calling function');
    throw error;
  }
};

// دالة للحصول على رابط صورة محسّنة
export const getOptimizedImageUrl = (publicId: string, width = 400, quality = 'auto') => {
  return `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/w_${width},q_${quality},f_auto/${publicId}`;
};

// دالة لإعادة محاولة رفع الصور المحفوظة محلياً
export const retryPendingUploads = async (): Promise<{ success: number; failed: number }> => {
  try {
    console.log('🔄 Starting retry of pending uploads...');
    
    const pendingImagesData = await AsyncStorage.getItem('pending_images');
    if (!pendingImagesData) {
      console.log('✅ No pending uploads found');
      return { success: 0, failed: 0 };
    }

    const pendingImages = JSON.parse(pendingImagesData);
    if (pendingImages.length === 0) {
      console.log('✅ No pending uploads found');
      return { success: 0, failed: 0 };
    }

    console.log(`📋 Found ${pendingImages.length} pending uploads`);
    
    let successCount = 0;
    let failedCount = 0;
    const remainingImages = [];

    for (const item of pendingImages) {
      try {
        const imageUri = item.path || item.key;
        let uploadUri = imageUri;

        // إذا كانت الصورة في localStorage (للويب)
        if (item.key && Platform.OS === 'web') {
          const stored = await AsyncStorage.getItem(item.key);
          if (!stored) {
            console.warn(`⚠️ Image not found in storage: ${item.key}`);
            continue;
          }
          uploadUri = stored;
        }

        console.log(`⬆️ Retrying upload for: ${imageUri.substring(0, 50)}...`);
        
        // محاولة الرفع (بدون حفظ محلي مرة أخرى)
        const cloudinaryUrl = await uploadImageToCloudinary(uploadUri, false);
        
        // التحقق من أن الرابط ليس محلياً
        if (cloudinaryUrl.startsWith('local://')) {
          throw new Error('Upload returned local path instead of Cloudinary URL');
        }
        
        console.log(`✅ Successfully uploaded: ${cloudinaryUrl.substring(0, 60)}...`);
        successCount++;

        // حذف الصورة المحلية بعد النجاح
        if (item.path && Platform.OS !== 'web') {
          await FileSystem.deleteAsync(item.path, { idempotent: true });
        } else if (item.key) {
          await AsyncStorage.removeItem(item.key);
        }
      } catch (error) {
        console.error(`❌ Failed to upload ${item.path || item.key}:`, error);
        failedCount++;
        remainingImages.push(item);
      }
    }

    // تحديث قائمة الصور المعلقة
    await AsyncStorage.setItem('pending_images', JSON.stringify(remainingImages));

    console.log(`✅ Retry complete: ${successCount} succeeded, ${failedCount} failed`);
    return { success: successCount, failed: failedCount };
  } catch (error) {
    console.error('❌ Error during retry:', error);
    return { success: 0, failed: 0 };
  }
};

// دالة للحصول على عدد الصور المعلقة
export const getPendingUploadsCount = async (): Promise<number> => {
  try {
    const pendingImagesData = await AsyncStorage.getItem('pending_images');
    if (!pendingImagesData) return 0;
    
    const pendingImages = JSON.parse(pendingImagesData);
    return pendingImages.length;
  } catch (error) {
    console.error('Error getting pending uploads count:', error);
    return 0;
  }
};

// دالة لحذف صورة من Cloudinary (يتطلب API Key و Secret)
export const deleteImageFromCloudinary = async (publicId: string): Promise<boolean> => {
  try {
    // هذه الدالة تتطلب Server-side API للأمان
    // يُفضل إنشاء endpoint في الـ backend للحذف
    console.log('Delete image:', publicId);
    return true;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    return false;
  }
};
