import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { getMealsUrl } from '../../config/api';
import { uploadImageToCloudinary } from '../../config/cloudinary';

// يمكن حذف initialMeals لأننا نستخدم API الآن
const initialMeals = [
  {
    id: '1',
    name: 'سلطة الكينوا الصحية',
    description: 'كينوا، خضار طازجة، جبن فيتا، صلصة الليمون',
    price: 45,
    category: 'السلطات',
    calories: 320,
    prepTime: '15 دقيقة',
    rating: 4.8,
    status: 'متاح',
    image: '🥗',
    ingredients: ['كينوا', 'خضار طازجة', 'جبن فيتا', 'زيتون'],
    nutrition: { protein: 12, carbs: 35, fat: 15 },
    createdAt: '2024-01-15',
    orders: 156,
  },
  {
    id: '2',
    name: 'سلمون مشوي مع الخضار',
    description: 'سلمون طازج، بروكلي، جزر، بطاطا حلوة',
    price: 65,
    category: 'البروتينات',
    calories: 450,
    prepTime: '25 دقيقة',
    rating: 4.9,
    status: 'متاح',
    image: '🐟',
    ingredients: ['سلمون', 'بروكلي', 'جزر', 'بطاطا حلوة'],
    nutrition: { protein: 35, carbs: 25, fat: 22 },
    createdAt: '2024-01-10',
    orders: 89,
  },
  {
    id: '3',
    name: 'باو باو الدجاج الصحي',
    description: 'دجاج مشوي، خضار طازجة، صلصة الصويا الخفيفة',
    price: 35,
    category: 'البروتينات',
    calories: 380,
    prepTime: '20 دقيقة',
    rating: 4.7,
    status: 'غير متاح',
    image: '🥙',
    ingredients: ['دجاج', 'خضار', 'صلصة الصويا'],
    nutrition: { protein: 28, carbs: 30, fat: 18 },
    createdAt: '2024-01-12',
    orders: 67,
  },
  {
    id: '4',
    name: 'حساء العدس الأحمر',
    description: 'عدس أحمر، خضار، توابل صحية',
    price: 25,
    category: 'الحساء',
    calories: 280,
    prepTime: '30 دقيقة',
    rating: 4.6,
    status: 'متاح',
    image: '🍲',
    ingredients: ['عدس أحمر', 'خضار', 'توابل'],
    nutrition: { protein: 15, carbs: 40, fat: 8 },
    createdAt: '2024-01-08',
    orders: 45,
  },
];

export default function MealsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [newMeal, setNewMeal] = useState({
    name: '',
    description: '',
    category: 'الوجبات الرئيسية',
    price: '',
    calories: '',
    prepTime: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  // جلب الوجبات من API
  const { data: mealsData, isLoading } = useQuery({
    queryKey: ['admin-meals'],
    queryFn: async () => {
      const response = await fetch(getMealsUrl());
      
      if (!response.ok) {
        throw new Error('فشل في جلب الوجبات');
      }
      
      const result: any = await response.json();
      return result.meals || [];
    },
  });

  const meals = mealsData || [];

  const categories = [
    { id: 'all', name: 'الكل', count: meals.length },
    { id: 'السلطات', name: 'السلطات', count: meals.filter((m: any) => m.category === 'السلطات').length },
    { id: 'البروتينات', name: 'البروتينات', count: meals.filter((m: any) => m.category === 'البروتينات').length },
    { id: 'الحساء', name: 'الحساء', count: meals.filter((m: any) => m.category === 'الحساء').length },
    { id: 'العصائر', name: 'العصائر', count: meals.filter((m: any) => m.category === 'العصائر').length },
  ];

  const filteredMeals = meals.filter((meal: any) => {
    const matchesSearch = meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         meal.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || meal.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: any) => {
    return status === 'متاح' ? '#22C55E' : '#EF4444';
  };

  const handleEditMeal = (meal: any) => {
    setEditingMeal(meal);
    setSelectedImage(meal.image_url || null);
    setNewMeal({
      name: meal.name,
      description: meal.description,
      category: meal.category,
      price: meal.price.toString(),
      calories: meal.calories.toString(),
      prepTime: meal.prepTime || '15 دقيقة',
      protein: (meal.protein || meal.nutrition?.protein || 0).toString(),
      carbs: (meal.carbs || meal.nutrition?.carbs || 0).toString(),
      fat: (meal.fat || meal.nutrition?.fat || 0).toString(),
    });
    setShowAddModal(true);
  };

  // دالة لاختيار الصورة من المعرض
  const pickImage = async () => {
    try {
      // طلب الأذونات
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('خطأ', 'نحتاج إذن الوصول إلى معرض الصور');
        return;
      }

      // اختيار الصورة
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('خطأ', 'فشل في اختيار الصورة');
    }
  };

  // دالة لالتقاط صورة بالكاميرا
  const takePhoto = async () => {
    try {
      // طلب الأذونات
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('خطأ', 'نحتاج إذن الوصول إلى الكاميرا');
        return;
      }

      // التقاط الصورة
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('خطأ', 'فشل في التقاط الصورة');
    }
  };

  // دالة لاختيار طريقة إضافة الصورة
  const handleImageSelection = () => {
    Alert.alert(
      'اختر الصورة',
      'كيف تريد إضافة صورة الوجبة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'من المعرض 🖼️', onPress: pickImage },
        { text: 'التقاط صورة 📷', onPress: takePhoto },
      ]
    );
  };

  // إضافة وجبة جديدة
  const addMealMutation = useMutation({
    mutationFn: async (mealData: any) => {
      const response = await fetch(getMealsUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mealData),
      });

      if (!response.ok) {
        const error: any = await response.json();
        throw new Error(error.error || 'فشل في إضافة الوجبة');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      Alert.alert('نجح!', 'تم إضافة الوجبة بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message);
    },
  });

  // تحديث وجبة
  const updateMealMutation = useMutation({
    mutationFn: async ({ id, ...mealData }: any) => {
      const response = await fetch(`${getMealsUrl()}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mealData),
      });

      if (!response.ok) {
        const error: any = await response.json();
        throw new Error(error.error || 'فشل في تحديث الوجبة');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      Alert.alert('نجح!', 'تم تحديث الوجبة بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message);
    },
  });

  // حذف وجبة
  const deleteMealMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${getMealsUrl()}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error: any = await response.json();
        throw new Error(error.error || 'فشل في حذف الوجبة');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      Alert.alert('تم الحذف', 'تم حذف الوجبة بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message);
    },
  });

  const handleDeleteMeal = (meal: any) => {
    Alert.alert(
      'حذف الوجبة',
      `هل أنت متأكد من حذف وجبة "${meal.name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'حذف', 
          style: 'destructive', 
          onPress: () => deleteMealMutation.mutate(meal.id)
        },
      ]
    );
  };

  const handleToggleStatus = (meal: any) => {
    const newStatus = meal.status === 'متاح' ? 'غير متاح' : 'متاح';
    updateMealMutation.mutate({
      id: meal.id,
      ...meal,
      status: newStatus,
    });
  };

  const handleSaveMeal = async () => {
    if (!newMeal.name || !newMeal.description || !newMeal.price) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    let imageUrl = editingMeal?.image_url || editingMeal?.image || '';

    // إذا تم اختيار صورة جديدة، ارفعها إلى Cloudinary
    if (selectedImage && (selectedImage.startsWith('file://') || selectedImage.startsWith('blob:'))) {
      setIsUploadingImage(true);
      try {
        console.log('🚀 Attempting to upload image:', selectedImage.substring(0, 50) + '...');
        imageUrl = await uploadImageToCloudinary(selectedImage);
        console.log('✅ Image uploaded successfully:', imageUrl);
        
        // تحقق أن الرابط من Cloudinary وليس محلياً
        if (imageUrl.startsWith('local://')) {
          throw new Error('تم حفظ الصورة محلياً فقط. فشل في رفعها إلى Cloudinary.');
        }
        
        setIsUploadingImage(false);
      } catch (error: any) {
        setIsUploadingImage(false);
        console.error('❌ Failed to upload image:', error);
        Alert.alert(
          'تحذير ⚠️', 
          `فشل في رفع الصورة:\n${error.message || 'خطأ غير معروف'}\n\nسيتم حفظ الوجبة بدون صورة.\n\nتأكد من:\n• اتصالك بالإنترنت\n• إعدادات Cloudinary صحيحة\n• Upload Preset مفعّل`,
          [{ text: 'حسناً' }]
        );
        imageUrl = ''; // استخدام فارغ بدلاً من إيموجي
      }
    } else if (selectedImage && selectedImage.startsWith('http')) {
      imageUrl = selectedImage;
    }

    if (editingMeal) {
      // تحديث وجبة موجودة
      const updatedMealData = {
        id: editingMeal.id,
        name: newMeal.name,
        description: newMeal.description,
        category: newMeal.category,
        price: parseFloat(newMeal.price),
        calories: parseInt(newMeal.calories) || editingMeal.calories || 0,
        prepTime: newMeal.prepTime || editingMeal.prepTime || '15 دقيقة',
        protein: parseInt(newMeal.protein) || editingMeal.protein || 0,
        carbs: parseInt(newMeal.carbs) || editingMeal.carbs || 0,
        fat: parseInt(newMeal.fat) || editingMeal.fat || 0,
        status: editingMeal.status,
        image: imageUrl && imageUrl.startsWith('http') ? '🍽️' : (imageUrl || '🍽️'),
        image_url: imageUrl && imageUrl.startsWith('http') ? imageUrl : null,
        rating: editingMeal.rating,
        ingredients: editingMeal.ingredients || [],
        orders: editingMeal.orders || 0,
      };
      updateMealMutation.mutate(updatedMealData);
    } else {
      // إضافة وجبة جديدة
      const mealEmojis = ['🍽️', '🥗', '🍲', '🥘', '🍱', '🥙'];
      const randomEmoji = mealEmojis[Math.floor(Math.random() * mealEmojis.length)];
      
      const newMealData = {
        name: newMeal.name,
        description: newMeal.description,
        category: newMeal.category,
        price: parseFloat(newMeal.price),
        image: imageUrl && imageUrl.startsWith('http') ? randomEmoji : (imageUrl || randomEmoji),
        image_url: imageUrl && imageUrl.startsWith('http') ? imageUrl : null,
        calories: parseInt(newMeal.calories) || 0,
        prepTime: newMeal.prepTime || '15 دقيقة',
        rating: 4.5,
        status: 'متاح',
        ingredients: [],
        protein: parseInt(newMeal.protein) || 0,
        carbs: parseInt(newMeal.carbs) || 0,
        fat: parseInt(newMeal.fat) || 0,
        orders: 0,
      };
      addMealMutation.mutate(newMealData);
    }

    handleCloseModal();
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingMeal(null);
    setSelectedImage(null);
    setNewMeal({
      name: '',
      description: '',
      category: 'الوجبات الرئيسية',
      price: '',
      calories: '',
      prepTime: '',
      protein: '',
      carbs: '',
      fat: '',
    });
  };

  const renderMeal = ({ item }: any) => (
    <View style={styles.mealCard}>
      <View style={styles.mealHeader}>
        <View style={styles.mealInfo}>
          {item.image_url ? (
            <Image 
              source={{ uri: item.image_url }} 
              style={styles.mealImagePhoto}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.mealImage}>{item.image}</Text>
          )}
          <View style={styles.mealDetails}>
            <Text style={styles.mealName}>{item.name}</Text>
            <Text style={styles.mealDescription} numberOfLines={2}>
              {item.description}
            </Text>
            <View style={styles.mealMeta}>
              <Text style={styles.mealCategory}>{item.category}</Text>
              <Text style={styles.mealPrice}>{item.price} ريال</Text>
            </View>
          </View>
        </View>
        <View style={styles.mealActions}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mealStats}>
        <View style={styles.statItem}>
          <Ionicons name="flame" size={16} color="#EF4444" />
          <Text style={styles.statText}>{item.calories} سعرة</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="time" size={16} color="#6B7280" />
          <Text style={styles.statText}>{item.prepTime}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="star" size={16} color="#F59E0B" />
          <Text style={styles.statText}>{item.rating}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="receipt" size={16} color="#3B82F6" />
          <Text style={styles.statText}>{item.orders} طلب</Text>
        </View>
      </View>

      <View style={styles.mealNutrition}>
        <Text style={styles.nutritionTitle}>المعلومات الغذائية:</Text>
        <View style={styles.nutritionGrid}>
          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{item.protein || 0}g</Text>
            <Text style={styles.nutritionLabel}>بروتين</Text>
          </View>
          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{item.carbs || 0}g</Text>
            <Text style={styles.nutritionLabel}>كربوهيدرات</Text>
          </View>
          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{item.fat || 0}g</Text>
            <Text style={styles.nutritionLabel}>دهون</Text>
          </View>
        </View>
      </View>

      <View style={styles.mealActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleEditMeal(item)}
        >
          <Ionicons name="create" size={16} color="#3B82F6" />
          <Text style={styles.actionButtonText}>تعديل</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.toggleButton]}
          onPress={() => handleToggleStatus(item)}
        >
          <Ionicons name="eye" size={16} color="#F59E0B" />
          <Text style={[styles.actionButtonText, styles.toggleButtonText]}>
            {item.status === 'متاح' ? 'إخفاء' : 'إظهار'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.dangerButton]}
          onPress={() => handleDeleteMeal(item)}
        >
          <Ionicons name="trash" size={16} color="#FFFFFF" />
          <Text style={[styles.actionButtonText, styles.dangerButtonText]}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إدارة الوجبات</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="البحث في الوجبات..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.selectedCategoryButton,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.selectedCategoryText,
              ]}
            >
              {category.name}
            </Text>
            <View style={[
              styles.categoryCount,
              selectedCategory === category.id && styles.selectedCategoryCount,
            ]}>
              <Text style={[
                styles.categoryCountText,
                selectedCategory === category.id && styles.selectedCategoryCountText,
              ]}>
                {category.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Meals List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل الوجبات...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredMeals}
          renderItem={renderMeal}
          keyExtractor={(item: any) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.mealsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>لا توجد وجبات</Text>
              <Text style={styles.emptyStateSubtitle}>
                لم يتم العثور على وجبات تطابق معايير البحث
              </Text>
            </View>
          }
        />
      )}

      {/* Add/Edit Meal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingMeal ? 'تعديل الوجبة' : 'إضافة وجبة جديدة'}
              </Text>
              <TouchableOpacity onPress={handleCloseModal}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Image Upload Section */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>صورة الوجبة</Text>
                <TouchableOpacity 
                  style={styles.imageUploadContainer}
                  onPress={handleImageSelection}
                  disabled={isUploadingImage}
                >
                  {selectedImage ? (
                    <View style={styles.selectedImageContainer}>
                      {selectedImage.startsWith('http') || selectedImage.startsWith('file://') ? (
                        <Image 
                          source={{ uri: selectedImage }} 
                          style={styles.selectedImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <Text style={styles.selectedImageEmoji}>{selectedImage}</Text>
                      )}
                      {!isUploadingImage && (
                        <TouchableOpacity 
                          style={styles.changeImageButton}
                          onPress={handleImageSelection}
                        >
                          <Ionicons name="camera" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="image-outline" size={48} color="#9CA3AF" />
                      <Text style={styles.uploadPlaceholderText}>
                        اضغط لإضافة صورة
                      </Text>
                      <Text style={styles.uploadPlaceholderSubtext}>
                        من المعرض أو الكاميرا
                      </Text>
                    </View>
                  )}
                  {isUploadingImage && (
                    <View style={styles.uploadingOverlay}>
                      <ActivityIndicator size="large" color="#22C55E" />
                      <Text style={styles.uploadingText}>جاري رفع الصورة...</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>اسم الوجبة *</Text>
                <TextInput
                  style={styles.input}
                  value={newMeal.name}
                  onChangeText={(text) => setNewMeal({ ...newMeal, name: text })}
                  placeholder="أدخل اسم الوجبة"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>الوصف *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={newMeal.description}
                  onChangeText={(text) => setNewMeal({ ...newMeal, description: text })}
                  placeholder="أدخل وصف الوجبة"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>الفئة</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPicker}>
                  {['الوجبات الرئيسية', 'السلطات', 'البروتينات', 'الحساء', 'العصائر'].map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        newMeal.category === cat && styles.categoryOptionSelected,
                      ]}
                      onPress={() => setNewMeal({ ...newMeal, category: cat })}
                    >
                      <Text
                        style={[
                          styles.categoryOptionText,
                          newMeal.category === cat && styles.categoryOptionTextSelected,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>السعر (ريال) *</Text>
                  <TextInput
                    style={styles.input}
                    value={newMeal.price}
                    onChangeText={(text) => setNewMeal({ ...newMeal, price: text })}
                    placeholder="0.00"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="decimal-pad"
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>السعرات</Text>
                  <TextInput
                    style={styles.input}
                    value={newMeal.calories}
                    onChangeText={(text) => setNewMeal({ ...newMeal, calories: text })}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>وقت التحضير</Text>
                <TextInput
                  style={styles.input}
                  value={newMeal.prepTime}
                  onChangeText={(text) => setNewMeal({ ...newMeal, prepTime: text })}
                  placeholder="مثال: 15 دقيقة"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <Text style={styles.sectionTitleModal}>المعلومات الغذائية</Text>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>بروتين (g)</Text>
                  <TextInput
                    style={styles.input}
                    value={newMeal.protein}
                    onChangeText={(text) => setNewMeal({ ...newMeal, protein: text })}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginHorizontal: 8 }]}>
                  <Text style={styles.inputLabel}>كربوهيدرات (g)</Text>
                  <TextInput
                    style={styles.input}
                    value={newMeal.carbs}
                    onChangeText={(text) => setNewMeal({ ...newMeal, carbs: text })}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>دهون (g)</Text>
                  <TextInput
                    style={styles.input}
                    value={newMeal.fat}
                    onChangeText={(text) => setNewMeal({ ...newMeal, fat: text })}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleCloseModal}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButtonModal]}
                onPress={handleSaveMeal}
              >
                <Text style={styles.saveButtonText}>
                  {editingMeal ? 'تحديث' : 'إضافة'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1E293B',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1E293B',
  },
  categoriesContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
  },
  categoriesContent: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#F1F5F9',
  },
  selectedCategoryButton: {
    backgroundColor: '#22C55E',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 8,
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  categoryCount: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  selectedCategoryCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  selectedCategoryCountText: {
    color: '#FFFFFF',
  },
  mealsList: {
    padding: 20,
  },
  mealCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  mealInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealImage: {
    fontSize: 48,
    marginRight: 16,
  },
  mealImagePhoto: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: '#F1F5F9',
  },
  mealDetails: {
    flex: 1,
  },
  mealName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  mealDescription: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 20,
  },
  mealMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealCategory: {
    fontSize: 12,
    color: '#22C55E',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  mealPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  moreButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  mealNutrition: {
    marginBottom: 16,
  },
  nutritionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22C55E',
    marginBottom: 2,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  mealActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginHorizontal: 4,
  },
  toggleButton: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  dangerButton: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
  },
  toggleButtonText: {
    color: '#FFFFFF',
  },
  dangerButtonText: {
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1E293B',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryPicker: {
    flexDirection: 'row',
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  categoryOptionSelected: {
    backgroundColor: '#22C55E',
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  categoryOptionTextSelected: {
    color: '#FFFFFF',
  },
  rowInputs: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  sectionTitleModal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  saveButtonModal: {
    backgroundColor: '#22C55E',
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
  },
  // Image Upload Styles
  imageUploadContainer: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
    position: 'relative',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPlaceholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 12,
  },
  uploadPlaceholderSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  selectedImageContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  selectedImageEmoji: {
    fontSize: 120,
    textAlign: 'center',
    lineHeight: 200,
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
    marginTop: 12,
  },
});


