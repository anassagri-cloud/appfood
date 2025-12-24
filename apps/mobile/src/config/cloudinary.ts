// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloudName: 'diopvbdxu', // استبدل بـ Cloud Name من حسابك
  uploadPreset: 'rdjzmbiz', // استبدل بـ Upload Preset من حسابك
  apiKey: '829534231115657', // اختياري للتطبيق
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

// دالة لرفع الصورة إلى Cloudinary مع fallback للحفظ المحلي
export const uploadImageToCloudinary = async (imageUri: string, saveLocallyOnFailure = true): Promise<string> => {
  try {
    console.log('📤 Starting image upload to Cloudinary...');
    console.log('📸 Image URI:', imageUri);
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
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: 'base64' as any,
      });
      // إضافة data URI prefix
      base64Data = `data:image/jpeg;base64,${base64}`;
      console.log('✅ Mobile image converted to base64');
    }

    console.log('⬆️ Uploading to Cloudinary...');

    // رفع الصورة باستخدام base64
    const response = await fetch(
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
    console.log('✅ Image uploaded successfully!');
    console.log('🔗 Secure URL:', data.secure_url);
    
    // إرجاع رابط الصورة
    return data.secure_url;
  } catch (error: any) {
    console.error('❌ Error uploading to Cloudinary:', error);
    console.error('❌ Error message:', error.message);
    
    // إذا فشل الرفع، احفظ الصورة محلياً
    if (saveLocallyOnFailure) {
      try {
        console.log('💾 Attempting to save image locally as fallback...');
        const localPath = await saveImageLocally(imageUri);
        console.log('✅ Image saved locally. Will retry upload later.');
        
        // إرجاع مسار محلي مؤقت
        return `local://${localPath}`;
      } catch (saveError) {
        console.error('❌ Failed to save image locally:', saveError);
      }
    }
    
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
          uploadUri = await AsyncStorage.getItem(item.key) || '';
        }

        console.log(`⬆️ Retrying upload for: ${imageUri}`);
        
        // محاولة الرفع (بدون حفظ محلي مرة أخرى)
        const cloudinaryUrl = await uploadImageToCloudinary(uploadUri, false);
        
        console.log(`✅ Successfully uploaded: ${cloudinaryUrl}`);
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
