// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloudName: 'diopvbdxu', // استبدل بـ Cloud Name من حسابك
  uploadPreset: 'ml_default', // استبدل بـ Upload Preset من حسابك
  apiKey: '829534231115657', // اختياري للتطبيق
};

// دالة لرفع الصورة إلى Cloudinary
export const uploadImageToCloudinary = async (imageUri: string): Promise<string> => {
  try {
    console.log('📤 Starting image upload to Cloudinary...');
    console.log('📸 Image URI:', imageUri);
    console.log('☁️ Cloud Name:', CLOUDINARY_CONFIG.cloudName);
    console.log('🔑 Upload Preset:', CLOUDINARY_CONFIG.uploadPreset);

    let base64Data: string;
    
    // تحويل الصورة إلى base64 (يعمل على الويب والموبايل)
    if (imageUri.startsWith('blob:') || imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
      // للويب: تحويل blob إلى base64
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
      // للموبايل: قراءة الملف وتحويله إلى base64
      console.log('📱 Converting mobile image to base64...');
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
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
    console.error('❌ Error stack:', error.stack);
    throw error;
  }
};

// دالة للحصول على رابط صورة محسّنة
export const getOptimizedImageUrl = (publicId: string, width = 400, quality = 'auto') => {
  return `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/w_${width},q_${quality},f_auto/${publicId}`;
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
