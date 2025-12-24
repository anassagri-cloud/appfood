import { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors } from '../../theme/colors';
import { getMealsUrl } from '../../config/api';
import { useUISettings } from '../../contexts/UISettingsContext';
import { useQuery } from '@tanstack/react-query';
import { fetchActiveCategories, type Category } from '../../services/categories';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

interface Meal {
  id: string;
  name: string;
  description: string;
  image: string;
  price: string;
  calories: number;
  prepTime: string;
  rating: number;
  image_url?: string;
  category?: string;
  protein?: number;
  carbs?: number;
  fat?: number;
  is_available?: boolean;
}

// Default meals (fallback)
const defaultMeals: Meal[] = [
  {
    id: '1',
    name: 'سلطة الكينوا الصحية',
    description: 'كينوا، خضار طازجة، جبن فيتا، صلصة الليمون',
    image: '🥗',
    price: '45 ريال',
    calories: 320,
    prepTime: '15 دقيقة',
    rating: 4.8,
    category: 'السلطات',
  },
  {
    id: '2',
    name: 'سلمون مشوي مع الخضار',
    description: 'سلمون طازج، بروكلي، جزر، بطاطا حلوة',
    image: '🐟',
    price: '65 ريال',
    calories: 450,
    prepTime: '25 دقيقة',
    rating: 4.9,
    category: 'البروتينات',
  },
  {
    id: '3',
    name: 'باو باو الدجاج الصحي',
    description: 'دجاج مشوي، خضار طازجة، صلصة الصويا الخفيفة',
    image: '🥙',
    price: '35 ريال',
    calories: 380,
    prepTime: '20 دقيقة',
    rating: 4.7,
    category: 'البروتينات',
  },
];

// Function to fetch meals from API
const fetchMealsFromAPI = async (): Promise<Meal[]> => {
  try {
    const response = await fetch(getMealsUrl(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json() as { success: boolean; meals: any[] };
    if (data.success && data.meals) {
      return data.meals.map((meal: any) => ({
        id: meal.id,
        name: meal.name,
        description: meal.description,
        image: '🥗', // Default emoji, can be replaced with actual image
        price: `${meal.price} ريال`,
        calories: meal.calories,
        prepTime: '15 دقيقة', // Default prep time
        rating: meal.rating,
        image_url: meal.image_url,
        category: meal.category,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        is_available: meal.is_available
      }));
    }
  } catch (error: any) {
    // Silently fall back to defaults - API is optional
    if (__DEV__ && !error.name?.includes('Abort')) {
      console.warn('Using default meals (API unavailable)');
    }
  }
  return defaultMeals; // Return default meals if API fails
};

export default function HomeScreen() {
  const { settings } = useUISettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Fetch meals using useQuery instead of useEffect
  const { data: meals = defaultMeals, isLoading: mealsLoading } = useQuery({
    queryKey: ['meals'],
    queryFn: fetchMealsFromAPI,
  });

  const { data: apiCategories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: fetchActiveCategories,
  });

  // Fetch unread notifications count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const userId = 'user123'; // Replace with actual user ID from auth
        const cached = await AsyncStorage.getItem(`notifications_${userId}`);
        if (cached) {
          const notifications = JSON.parse(cached);
          const unread = notifications.filter((n: any) => !n.isRead).length;
          setUnreadNotifications(unread);
        }
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Use settings or fallback to defaults
  const uiColors = settings?.colors || { primary: colors.green, secondary: colors.orange, cardBackground: colors.white, buttonColor: colors.green, tabBarColor: colors.white };
  const homepage = settings?.homepage || { greetingText: 'مرحباً بك!', subGreetingText: 'ما الذي تريد تناوله اليوم؟', searchPlaceholder: 'ابحث عن وجبة صحية...', showSettingsIcon: true, showNotificationsIcon: true };
  
  // Use API categories if available, otherwise fallback to settings or defaults
  const categoriesData = apiCategories || settings?.categories?.filter(c => c.isActive).sort((a, b) => a.order - b.order) || [
    { id: 1, name: 'السلطات', icon: '🥗', color: colors.green, order: 1, isActive: true },
    { id: 2, name: 'البروتينات', icon: '🍖', color: colors.orange, order: 2, isActive: true },
    { id: 3, name: 'الحساء', icon: '🍲', color: colors.red, order: 3, isActive: true },
    { id: 4, name: 'العصائر', icon: '🥤', color: colors.blue, order: 4, isActive: true },
  ];
  
  const mealCards = settings?.mealCards || { showRating: true, showPrice: true, showCalories: true, showPrepTime: true, showAddButton: true, addButtonColor: colors.green };
  const banner = settings?.promotionalBanner || { isEnabled: true, title: 'اشترك في الخطة الشهرية', subtitle: 'وفر حتى 30% على جميع الوجبات', backgroundColor: colors.green, textColor: colors.white };

  // Filter meals based on search query using useMemo
  const filteredMeals = useMemo(() => {
    let result = meals;

    // Filter by Category
    if (selectedCategory) {
      result = result.filter(meal => meal.category === selectedCategory);
    }
    
    // Filter by Search Query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(meal => 
        meal.name.toLowerCase().includes(query) ||
        meal.description.toLowerCase().includes(query) ||
        meal.category?.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [searchQuery, meals, selectedCategory]);

  const handleMealPress = (mealId: string) => {
    router.push((`/meal-details/${mealId}`) as any);
  };

  const handleCategoryPress = (categoryName: string) => {
    // Toggle category selection
    setSelectedCategory(prev => prev === categoryName ? null : categoryName);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.cartButton}>
            <Ionicons name="cart-outline" size={24} color="#1F2937" />
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>2</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.greeting}>{homepage.greetingText}</Text>
          <Text style={styles.subGreeting}>{homepage.subGreetingText}</Text>
        </View>
        <View style={styles.headerButtons}>
          {homepage.showSettingsIcon && (
            <TouchableOpacity 
              style={styles.adminButton}
              onPress={() => router.push('/admin')}
            >
              <Ionicons name="settings-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
          {homepage.showNotificationsIcon && (
            <TouchableOpacity 
              style={styles.notificationButton}
              onPress={() => router.push('/notifications')}
            >
              <Ionicons name="notifications-outline" size={20} color="#6B7280" />
              {unreadNotifications > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarWrapper}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder={homepage.searchPlaceholder}
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>التصنيفات</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContentContainer}
          >
            {categoriesData.map((category, index) => {
              const isSelected = selectedCategory === category.name;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryWrapper}
                  onPress={() => handleCategoryPress(category.name)}
                >
                  <View style={[
                    styles.categoryCard, 
                    { 
                      backgroundColor: isSelected ? category.color : '#F3F4F6',
                      transform: [{ scale: isSelected ? 1.05 : 1 }]
                    }
                  ]}>
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                  </View>
                  <Text style={[
                    styles.categoryName,
                    isSelected && { color: category.color, fontWeight: '800' }
                  ]}>{category.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Featured Meals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الوجبات المميزة</Text>
            {(searchQuery.length > 0 || selectedCategory) && (
              <Text style={styles.searchResultsText}>
                {filteredMeals.length} نتيجة
              </Text>
            )}
          </View>
          {mealsLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>جاري تحميل الوجبات...</Text>
            </View>
          ) : filteredMeals.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="fast-food-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>لا توجد نتائج</Text>
              <Text style={styles.emptySubtext}>جرب تغيير الفلتر أو البحث</Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mealsContainer}>
            {filteredMeals.map((meal) => (
              <TouchableOpacity
                key={meal.id}
                style={styles.mealCard}
                onPress={() => handleMealPress(meal.id)}
              >
                <View style={styles.mealImageContainer}>
                  {meal.image_url ? (
                    <Image 
                      source={{ uri: meal.image_url }} 
                      style={styles.mealPhoto}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.mealEmoji}>{meal.image}</Text>
                  )}
                  {mealCards.showRating && (
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.ratingText}>{meal.rating}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>{meal.name}</Text>
                  <Text style={styles.mealDescription} numberOfLines={2}>
                    {meal.description}
                  </Text>
                  <View style={styles.mealDetails}>
                    {mealCards.showCalories && (
                      <View style={styles.detailItem}>
                        <Ionicons name="flame" size={14} color="#EF4444" />
                        <Text style={styles.detailText}>{meal.calories} سعرة</Text>
                      </View>
                    )}
                    {mealCards.showPrepTime && (
                      <View style={styles.detailItem}>
                        <Ionicons name="time" size={14} color="#6B7280" />
                        <Text style={styles.detailText}>{meal.prepTime}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.priceContainer}>
                    {mealCards.showPrice && (
                      <Text style={[styles.price, { color: uiColors.primary }]}>{meal.price}</Text>
                    )}
                    {mealCards.showAddButton && (
                      <TouchableOpacity style={[styles.addButton, { backgroundColor: mealCards.addButtonColor }]}>
                        <Ionicons name="add" size={20} color="#FFFFFF" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            </ScrollView>
          )}
        </View>

        {/* Subscription Banner */}
        {banner.isEnabled && (
          <TouchableOpacity 
            style={[styles.subscriptionBanner, { backgroundColor: banner.backgroundColor }]} 
            onPress={() => router.push('/(tabs)/subscriptions' as any)}
          >
            <View style={styles.bannerContent}>
              <View>
                <Text style={[styles.bannerTitle, { color: banner.textColor }]}>{banner.title}</Text>
                <Text style={[styles.bannerSubtitle, { color: banner.textColor, opacity: 0.8 }]}>{banner.subtitle}</Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color={banner.textColor} />
            </View>
          </TouchableOpacity>
        )}

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>150+</Text>
            <Text style={styles.statLabel}>وجبة صحية</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>5000+</Text>
            <Text style={styles.statLabel}>عميل سعيد</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.9</Text>
            <Text style={styles.statLabel}>تقييم العملاء</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.red,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  cartBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  adminButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  subGreeting: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 2,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchBarWrapper: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 8,
    paddingVertical: 0,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  searchResultsText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  categoriesContainer: {
    paddingLeft: 20,
  },
  categoriesContentContainer: {
    paddingVertical: 16,
    paddingRight: 20,
  },
  categoryWrapper: {
    alignItems: 'center',
    marginRight: 20,
  },
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryIcon: {
    fontSize: 40,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  mealsContainer: {
    paddingLeft: 20,
  },
  mealCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    marginRight: 16,
    width: 260,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  mealImageContainer: {
    height: 140,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    overflow: 'hidden',
  },
  mealPhoto: {
    width: '100%',
    height: '100%',
  },
  mealEmoji: {
    fontSize: 56,
  },
  ratingContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 4,
  },
  mealInfo: {
    padding: 16,
  },
  mealName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  mealDescription: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 12,
    lineHeight: 20,
  },
  mealDetails: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.green,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.green,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  subscriptionBanner: {
    backgroundColor: '#22C55E',
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  bannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: colors.lightGreen,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.green,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray,
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 8,
    margin: 10,
  },
  errorText: {
    fontSize: 16,
    color: colors.red,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
