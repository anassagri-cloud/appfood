import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const initialFavorites = [
  {
    id: '1',
    name: 'سلطة الكينوا الصحية',
    category: 'السلطات',
    calories: 320,
    prepTime: '15 دقيقة',
    price: 45,
    image: '🥗',
    rating: 4.8,
    orders: 156,
  },
  {
    id: '2',
    name: 'سلمون مشوي مع الخضار',
    category: 'البروتينات',
    calories: 450,
    prepTime: '25 دقيقة',
    price: 85,
    image: '🐟',
    rating: 4.9,
    orders: 243,
  },
  {
    id: '3',
    name: 'عصير الأخضر المتنوع',
    category: 'العصائر',
    calories: 150,
    prepTime: '5 دقائق',
    price: 25,
    image: '🥤',
    rating: 4.7,
    orders: 189,
  },
  {
    id: '4',
    name: 'حساء العدس الأحمر',
    category: 'الحساء',
    calories: 280,
    prepTime: '30 دقيقة',
    price: 35,
    image: '🍲',
    rating: 4.6,
    orders: 134,
  },
  {
    id: '5',
    name: 'بودينغ الشيا بالفراولة',
    category: 'الحلويات الصحية',
    calories: 200,
    prepTime: '10 دقائق',
    price: 30,
    image: '🍓',
    rating: 4.5,
    orders: 98,
  },
];

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'الكل', count: favorites.length },
    { id: 'السلطات', name: 'السلطات', count: favorites.filter(f => f.category === 'السلطات').length },
    { id: 'البروتينات', name: 'البروتينات', count: favorites.filter(f => f.category === 'البروتينات').length },
    { id: 'العصائر', name: 'العصائر', count: favorites.filter(f => f.category === 'العصائر').length },
    { id: 'الحساء', name: 'الحساء', count: favorites.filter(f => f.category === 'الحساء').length },
  ];

  const filteredFavorites = selectedCategory === 'all'
    ? favorites
    : favorites.filter(fav => fav.category === selectedCategory);

  const handleRemoveFavorite = (item: any) => {
    Alert.alert(
      'إزالة من المفضلة',
      `هل تريد إزالة "${item.name}" من المفضلة؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'إزالة',
          style: 'destructive',
          onPress: () => {
            setFavorites(favorites.filter(f => f.id !== item.id));
            Alert.alert('تم', 'تمت الإزالة من المفضلة');
          },
        },
      ]
    );
  };

  const handleOrder = (item: any) => {
    Alert.alert('طلب الوجبة', `هل تريد طلب "${item.name}"؟`);
  };

  const renderFavorite = ({ item }: any) => (
    <View style={styles.favoriteCard}>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveFavorite(item)}
      >
        <Ionicons name="heart" size={24} color="#EF4444" />
      </TouchableOpacity>

      <Text style={styles.mealImage}>{item.image}</Text>
      
      <View style={styles.mealInfo}>
        <Text style={styles.mealName}>{item.name}</Text>
        <Text style={styles.mealCategory}>{item.category}</Text>

        <View style={styles.mealStats}>
          <View style={styles.statItem}>
            <Ionicons name="flame" size={14} color="#EF4444" />
            <Text style={styles.statText}>{item.calories} سعرة</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time" size={14} color="#64748B" />
            <Text style={styles.statText}>{item.prepTime}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.statText}>{item.rating}</Text>
          </View>
        </View>

        <View style={styles.mealFooter}>
          <Text style={styles.mealPrice}>{item.price} ريال</Text>
          <TouchableOpacity
            style={styles.orderButton}
            onPress={() => handleOrder(item)}
          >
            <Ionicons name="cart" size={16} color="#FFFFFF" />
            <Text style={styles.orderButtonText}>طلب</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>المفضلة</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="heart" size={24} color="#EF4444" />
          <Text style={styles.statValue}>{favorites.length}</Text>
          <Text style={styles.statLabel}>وجبة مفضلة</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="restaurant" size={24} color="#22C55E" />
          <Text style={styles.statValue}>
            {favorites.reduce((sum, f) => sum + f.orders, 0)}
          </Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star" size={24} color="#F59E0B" />
          <Text style={styles.statValue}>
            {(favorites.reduce((sum, f) => sum + f.rating, 0) / favorites.length).toFixed(1)}
          </Text>
          <Text style={styles.statLabel}>متوسط التقييم</Text>
        </View>
      </View>

      {/* Categories Filter */}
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
              selectedCategory === category.id && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive,
              ]}
            >
              {category.name}
            </Text>
            <View
              style={[
                styles.categoryCount,
                selectedCategory === category.id && styles.categoryCountActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryCountText,
                  selectedCategory === category.id && styles.categoryCountTextActive,
                ]}
              >
                {category.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Favorites List */}
      <FlatList
        data={filteredFavorites}
        renderItem={renderFavorite}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.favoritesList}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyStateTitle}>لا توجد مفضلات</Text>
            <Text style={styles.emptyStateSubtitle}>
              ابحث عن وجباتك المفضلة وأضفها هنا
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)' as any)}
            >
              <Text style={styles.browseButtonText}>تصفح الوجبات</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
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
    backgroundColor: '#F1F5F9',
    marginRight: 12,
  },
  categoryButtonActive: {
    backgroundColor: '#EF4444',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 8,
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  categoryCount: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryCountActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  categoryCountTextActive: {
    color: '#FFFFFF',
  },
  favoritesList: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  favoriteCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
  },
  mealImage: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 12,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
    textAlign: 'center',
  },
  mealCategory: {
    fontSize: 12,
    color: '#22C55E',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    textAlign: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  mealStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 4,
  },
  mealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22C55E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  orderButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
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
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  browseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
