import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getMealsUrl } from '../../config/api';

const { width } = Dimensions.get('window');

export default function MealDetailsScreen() {
  const { id } = useLocalSearchParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('medium');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  // جلب بيانات الوجبة من API
  const { data: mealsData, isLoading, error } = useQuery({
    queryKey: ['meals'],
    queryFn: async () => {
      const response = await fetch(getMealsUrl());
      
      if (!response.ok) {
        throw new Error('فشل في جلب الوجبات');
      }
      
      const result: any = await response.json();
      return result.meals || [];
    },
  });

  // البحث عن الوجبة المحددة
  const meal = mealsData?.find((m: any) => {
    // تحويل كلا المعرفين إلى string للمقارنة
    const mealId = String(m.id);
    const searchId = String(id);
    return mealId === searchId;
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل تفاصيل الوجبة...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!meal || error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="restaurant-outline" size={64} color="#D1D5DB" />
          <Text style={styles.errorText}>الوجبة غير متوفرة</Text>
          <Text style={styles.errorSubtext}>
            {error ? 'حدث خطأ في تحميل البيانات' : 'لم نتمكن من العثور على هذه الوجبة'}
          </Text>
          {__DEV__ && (
            <View style={styles.debugInfo}>
              <Text style={styles.debugText}>ID المطلوب: {id}</Text>
              <Text style={styles.debugText}>عدد الوجبات: {mealsData?.length || 0}</Text>
              <Text style={styles.debugText}>
                IDs المتوفرة: {mealsData?.map((m: any) => m.id).join(', ') || 'لا يوجد'}
              </Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.backButtonLarge}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            <Text style={styles.backButtonText}>العودة للقائمة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddToCart = () => {
    Alert.alert(
      'تمت الإضافة',
      `تم إضافة ${quantity} من ${meal.name} إلى السلة`,
      [
        { text: 'متابعة التسوق', onPress: () => router.back() },
        { text: 'عرض السلة', onPress: () => router.push('/checkout') },
      ]
    );
  };

  const toggleExtra = (extra: string) => {
    setSelectedExtras(prev => 
      prev.includes(extra) 
        ? prev.filter(item => item !== extra)
        : [...prev, extra]
    );
  };

  const extras = [
    { name: 'خبز صحي إضافي', price: 5 },
    { name: 'سلطة جانبية', price: 8 },
    { name: 'عصير طازج', price: 12 },
    { name: 'حلوى صحية', price: 15 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.favoriteButton}>
            <Ionicons name="heart-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Meal Image */}
        <View style={styles.imageContainer}>
          {meal.image_url ? (
            <Image 
              source={{ uri: meal.image_url }} 
              style={styles.mealPhoto}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.mealEmoji}>{meal.image}</Text>
          )}
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>{meal.rating}</Text>
            <Text style={styles.reviewsText}>({meal.reviews} تقييم)</Text>
          </View>
        </View>

        {/* Meal Info */}
        <View style={styles.mealInfo}>
          <Text style={styles.mealName}>{meal.name}</Text>
          <Text style={styles.mealDescription}>{meal.fullDescription || meal.description}</Text>
          
          <View style={styles.mealStats}>
            <View style={styles.statItem}>
              <Ionicons name="flame" size={16} color="#EF4444" />
              <Text style={styles.statText}>{meal.calories || 0} سعرة</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="time" size={16} color="#6B7280" />
              <Text style={styles.statText}>{meal.prepTime || '15 دقيقة'}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="person" size={16} color="#22C55E" />
              <Text style={styles.statText}>{meal.chef || 'الشيف'}</Text>
            </View>
          </View>
        </View>

        {/* Nutrition Info */}
        <View style={styles.nutritionSection}>
          <Text style={styles.sectionTitle}>المعلومات الغذائية</Text>
          <View style={styles.nutritionGrid}>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{meal.calories || 0}</Text>
              <Text style={styles.nutritionLabel}>سعرة حرارية</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{meal.protein || 0}g</Text>
              <Text style={styles.nutritionLabel}>بروتين</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{meal.carbs || 0}g</Text>
              <Text style={styles.nutritionLabel}>كربوهيدرات</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{meal.fat || 0}g</Text>
              <Text style={styles.nutritionLabel}>دهون</Text>
            </View>
          </View>
        </View>

        {/* Ingredients */}
        {meal.ingredients && meal.ingredients.length > 0 && (
          <View style={styles.ingredientsSection}>
            <Text style={styles.sectionTitle}>المكونات</Text>
            <View style={styles.ingredientsList}>
              {meal.ingredients.map((ingredient: any, index: number) => (
                <View key={index} style={styles.ingredientItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Allergens */}
        {meal.allergens && meal.allergens.length > 0 && (
          <View style={styles.allergensSection}>
            <Text style={styles.sectionTitle}>مسببات الحساسية</Text>
            <View style={styles.allergensList}>
              {meal.allergens.map((allergen: any, index: number) => (
                <View key={index} style={styles.allergenItem}>
                  <Ionicons name="warning" size={16} color="#EF4444" />
                  <Text style={styles.allergenText}>{allergen}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Extras */}
        <View style={styles.extrasSection}>
          <Text style={styles.sectionTitle}>إضافات اختيارية</Text>
          {extras.map((extra, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.extraItem,
                selectedExtras.includes(extra.name) && styles.selectedExtraItem,
              ]}
              onPress={() => toggleExtra(extra.name)}
            >
              <View style={styles.extraInfo}>
                <Text style={styles.extraName}>{extra.name}</Text>
                <Text style={styles.extraPrice}>+{extra.price} ريال</Text>
              </View>
              <View style={[
                styles.extraCheckbox,
                selectedExtras.includes(extra.name) && styles.selectedExtraCheckbox,
              ]}>
                {selectedExtras.includes(extra.name) && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chef Info */}
        <View style={styles.chefSection}>
          <Text style={styles.sectionTitle}>عن الشيف</Text>
          <View style={styles.chefInfo}>
            <View style={styles.chefAvatar}>
              <Ionicons name="person" size={24} color="#6B7280" />
            </View>
            <View style={styles.chefDetails}>
              <Text style={styles.chefName}>{meal.chef}</Text>
              <Text style={styles.chefExperience}>{meal.chefExperience}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Ionicons name="remove" size={20} color="#6B7280" />
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Ionicons name="add" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.totalPrice}>
            {(meal.price * quantity) + selectedExtras.length * 10} ريال
          </Text>
        </View>
        
        <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
          <Text style={styles.addToCartText}>أضف للسلة</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    height: 200,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  mealPhoto: {
    width: '100%',
    height: '100%',
  },
  mealEmoji: {
    fontSize: 80,
  },
  ratingContainer: {
    position: 'absolute',
    bottom: 16,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 4,
  },
  reviewsText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  mealInfo: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  mealName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  mealDescription: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    marginBottom: 16,
  },
  mealStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  nutritionSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#22C55E',
    marginBottom: 4,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  ingredientsSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  ingredientsList: {
    gap: 8,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
  },
  allergensSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  allergensList: {
    gap: 8,
  },
  allergenItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  allergenText: {
    fontSize: 14,
    color: '#EF4444',
    marginLeft: 8,
  },
  extrasSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  extraItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectedExtraItem: {
    backgroundColor: '#F0FDF4',
  },
  extraInfo: {
    flex: 1,
  },
  extraName: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 2,
  },
  extraPrice: {
    fontSize: 14,
    color: '#22C55E',
    fontWeight: '600',
  },
  extraCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedExtraCheckbox: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  chefSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 8,
  },
  chefInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chefAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  chefDetails: {
    flex: 1,
  },
  chefName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  chefExperience: {
    fontSize: 14,
    color: '#6B7280',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginHorizontal: 16,
  },
  priceContainer: {
    flex: 1,
    alignItems: 'center',
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  addToCartButton: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addToCartText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 24,
  },
  debugInfo: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  debugText: {
    fontSize: 12,
    color: '#92400E',
    marginBottom: 4,
  },
  backButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22C55E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
});

