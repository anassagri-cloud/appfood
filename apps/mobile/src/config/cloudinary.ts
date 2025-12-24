// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloudName: 'diopvbdxu', // استبدل بـ Cloud Name من حسابك
  uploadPreset: 'ml_default', // استبدل بـ Upload Preset من حسابك
  apiKey: '829534231115657', // اختياري للتطبيق
};

// دالة لرفع الصورة إلى Cloudinary
export const uploadImageToCloudinary = async (imageUri: string): Promise<string> => {
  try {
    const formData: any = new FormData();
    
    // تحضير الصورة للرفع
    const filename = imageUri.split('/').pop() || 'image.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    
    formData.append('file', {
      uri: imageUri,
      name: filename,
      type,
    } as any);
    
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName);
    formData.append('folder', 'meals'); // حفظ الصور في مجلد meals

    // رفع الصورة
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (!response.ok) {
      const errorData: any = await response.json();
      throw new Error(errorData.error?.message || 'فشل في رفع الصورة');
    }

    const data: any = await response.json();
    
    // إرجاع رابط الصورة
    return data.secure_url;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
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
