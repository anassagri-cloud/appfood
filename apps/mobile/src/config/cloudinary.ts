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

    // تحويل الصورة إلى base64 للويب أو استخدام URI للموبايل
    let fileData: any;
    
    if (imageUri.startsWith('blob:') || imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
      // للويب: تحويل blob إلى base64
      console.log('🌐 Converting blob to base64 for web...');
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      
      fileData = await base64Promise;
      console.log('✅ Image converted to base64');
    } else {
      // للموبايل: استخدام URI مباشرة
      console.log('📱 Using mobile URI format...');
      const filename = imageUri.split('/').pop() || 'image.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      fileData = {
        uri: imageUri,
        name: filename,
        type,
      };
    }

    const formData = new FormData();
    formData.append('file', fileData as any);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('folder', 'meals');

    console.log('⬆️ Uploading to Cloudinary...');

    // رفع الصورة بدون header Content-Type (يتم تعيينه تلقائياً)
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData as any,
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
