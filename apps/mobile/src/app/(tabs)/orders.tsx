import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useFocusEffect, router } from 'expo-router';
import { getOrdersUrl } from '../../config/api';

const MOCK_USER_ID = "user123";

const orderStatuses = [
  { id: 'all', name: 'الكل', icon: 'apps', color: '#6B7280', bgColor: '#F3F4F6' },
  { id: 'pending', name: 'قيد الانتظار', icon: 'time', color: '#F59E0B', bgColor: '#FEF3C7' },
  { id: 'confirmed', name: 'تم التأكيد', icon: 'checkmark-circle', color: '#3B82F6', bgColor: '#DBEAFE' },
  { id: 'preparing', name: 'قيد التحضير', icon: 'restaurant', color: '#8B5CF6', bgColor: '#EDE9FE' },
  { id: 'out_for_delivery', name: 'قيد التوصيل', icon: 'bicycle', color: '#06B6D4', bgColor: '#CFFAFE' },
  { id: 'delivered', name: 'تم التوصيل', icon: 'checkmark-done-circle', color: '#22C55E', bgColor: '#D1FAE5' },
  { id: 'cancelled', name: 'ملغى', icon: 'close-circle', color: '#EF4444', bgColor: '#FEE2E2' },
];

interface OrderItem {
  meal_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  schedule_id?: string;
  delivery_day?: string;
  delivery_date?: string;
  delivery_time?: string;
  delivery_address?: string;
  meal_name?: string;
  meal_image?: string;
  meal_time?: string;
  meal_time_ar?: string;
  meal_calories?: number;
  items?: OrderItem[];
  final_amount?: number;
  total_amount?: number;
  delivery_driver_id?: string;
  estimated_delivery_time?: string;
  rating?: number;
}

export default function OrdersScreen() {
  const [selectedStatus, setSelectedStatus] = useState('all');

  // جلب الطلبات من API مع تحديث تلقائي
  const { data: ordersData, isLoading, refetch } = useQuery<Order[]>({
    queryKey: ['orders', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getOrdersUrl()}?user_id=${MOCK_USER_ID}`);
      
      if (!response.ok) {
        throw new Error('فشل في جلب الطلبات');
      }
      
      const result = await response.json() as { orders: Order[] };
      return result.orders || [];
    },
    refetchOnWindowFocus: true, // إعادة التحميل عند العودة للصفحة
    refetchInterval: 10000, // تحديث كل 10 ثواني
  });

  // إعادة تحميل البيانات عند العودة للتبويب
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const orders = ordersData || [];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => 
      selectedStatus === 'all' || order.status === selectedStatus
    );
  }, [orders, selectedStatus]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'confirmed': return '#3B82F6';
      case 'preparing': return '#8B5CF6';
      case 'ready': return '#10B981';
      case 'out_for_delivery': return '#06B6D4';
      case 'delivered': return '#22C55E';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'confirmed': return 'checkmark-circle-outline';
      case 'preparing': return 'restaurant-outline';
      case 'ready': return 'cube-outline';
      case 'out_for_delivery': return 'car-outline';
      case 'delivered': return 'checkmark-done-circle';
      case 'cancelled': return 'close-circle-outline';
      default: return 'document-outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'قيد الانتظار';
      case 'confirmed': return 'تم التأكيد';
      case 'preparing': return 'قيد التحضير';
      case 'ready': return 'جاهز';
      case 'out_for_delivery': return 'قيد التوصيل';
      case 'delivered': return 'تم التوصيل';
      case 'cancelled': return 'ملغى';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'pending': return 0.1;      // 10%
      case 'confirmed': return 0.25;   // 25%
      case 'preparing': return 0.50;   // 50%
      case 'ready': return 0.75;       // 75%
      case 'out_for_delivery': return 0.90; // 90%
      case 'delivered': return 1.0;    // 100%
      default: return 0;
    }
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>{item.order_number}</Text>
          <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Ionicons name={getStatusIcon(item.status)} size={16} color="#FFFFFF" />
          <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>

      {/* Progress Bar - شريط التقدم */}
      {item.status !== 'cancelled' && (
        <View style={styles.progressBarContainer}>
          <View 
            style={[
              styles.progressBarFill, 
              { 
                width: `${getProgressValue(item.status) * 100}%`,
                backgroundColor: getStatusColor(item.status)
              }
            ]} 
          />
        </View>
      )}

      <View style={styles.orderItems}>
        {/* طلب من الجدول */}
        {item.schedule_id ? (
          <View style={styles.scheduleOrderItem}>
            <View style={styles.scheduleHeader}>
              <Ionicons name="calendar-outline" size={18} color="#22C55E" />
              <Text style={styles.scheduleLabel}>طلب من الجدول الأسبوعي</Text>
            </View>
            <View style={styles.orderItem}>
              <View style={styles.mealInfoRow}>
                <Text style={styles.mealEmoji}>{item.meal_image || '🍽️'}</Text>
                <View style={styles.mealDetails}>
                  <Text style={styles.itemName}>{item.meal_name}</Text>
                  <View style={styles.scheduleTimeInfo}>
                    <Ionicons name="time-outline" size={14} color="#6B7280" />
                    <Text style={styles.scheduleTimeText}>
                      {item.delivery_day} - {item.meal_time_ar || item.meal_time}
                    </Text>
                  </View>
                </View>
              </View>
              {item.meal_calories && (
                <Text style={styles.caloriesText}>🔥 {item.meal_calories} سعرة</Text>
              )}
            </View>
          </View>
        ) : (
          /* طلب عادي */
          item.items && item.items.map((orderItem, index) => (
            <View key={index} style={styles.orderItem}>
              <Text style={styles.itemName}>{orderItem.meal_name}</Text>
              <View style={styles.itemDetails}>
                <Text style={styles.itemQuantity}>x{orderItem.quantity}</Text>
                <Text style={styles.itemPrice}>{orderItem.price} ريال</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.orderFooter}>
        {item.schedule_id ? (
          <View style={styles.deliveryInfo}>
            <Ionicons name="calendar" size={16} color="#6B7280" />
            <Text style={styles.deliveryAddress} numberOfLines={1}>
              {item.delivery_date ? new Date(item.delivery_date).toLocaleDateString('ar-SA') : item.delivery_day}
              {item.delivery_time && ` - ${item.delivery_time}`}
            </Text>
          </View>
        ) : (
          <View style={styles.deliveryInfo}>
            <Ionicons name="location" size={16} color="#6B7280" />
            <Text style={styles.deliveryAddress} numberOfLines={1}>
              {item.delivery_address}
            </Text>
          </View>
        )}
        <Text style={styles.totalPrice}>{item.final_amount || item.total_amount || 0} ريال</Text>
      </View>

      {item.status === 'out_for_delivery' && (
        <View style={styles.trackingInfo}>
          <View style={styles.trackingHeader}>
            <Ionicons name="car" size={16} color="#06B6D4" />
            <Text style={styles.trackingTitle}>تتبع الطلب</Text>
          </View>
          {item.delivery_driver_id && (
            <Text style={styles.trackingNumber}>المندوب: {item.delivery_driver_id}</Text>
          )}
          {item.estimated_delivery_time && (
            <Text style={styles.estimatedDelivery}>
              التوصيل المتوقع: {formatDate(item.estimated_delivery_time)}
            </Text>
          )}
        </View>
      )}

      {item.status === 'delivered' && item.rating && (
        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>تقييمك:</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= (item.rating || 0) ? 'star' : 'star-outline'}
                size={16}
                color="#F59E0B"
              />
            ))}
          </View>
        </View>
      )}

      <View style={styles.orderActions}>
        {item.status === 'delivered' && (
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>إعادة الطلب</Text>
          </TouchableOpacity>
        )}
        {item.status === 'out_for_delivery' && (
          <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
            <Text style={[styles.actionButtonText, styles.primaryButtonText]}>
              تتبع الطلب
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>تفاصيل الطلب</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>طلباتي</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Status Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statusFilter}
        contentContainerStyle={styles.statusFilterContent}
      >
        {orderStatuses.map((status) => {
          const isSelected = selectedStatus === status.id;
          const count = orders.filter(o => status.id === 'all' || o.status === status.id).length;
          
          return (
            <TouchableOpacity
              key={status.id}
              style={[
                styles.statusButton,
                isSelected && styles.selectedStatusButton,
                isSelected && { backgroundColor: status.color, borderColor: status.color }
              ]}
              onPress={() => setSelectedStatus(status.id)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.statusIconCircle,
                { backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.25)' : status.bgColor }
              ]}>
                <Ionicons 
                  name={status.icon as any} 
                  size={20} 
                  color={isSelected ? '#FFFFFF' : status.color} 
                />
              </View>
              <Text
                style={[
                  styles.statusName,
                  isSelected && styles.selectedStatusName,
                ]}
              >
                {status.name}
              </Text>
              {count > 0 && (
                <View style={[
                  styles.statusBadgeCount,
                  { backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.3)' : status.color }
                ]}>
                  <Text style={[
                    styles.statusBadgeCountText,
                    { color: isSelected ? '#FFFFFF' : '#FFFFFF' }
                  ]}>
                    {count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Orders List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل الطلبات...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id?.toString() || item.order_number}
          contentContainerStyle={styles.ordersList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>لا توجد طلبات</Text>
              <Text style={styles.emptyStateSubtitle}>
                لم تقم بأي طلبات بعد. ابدأ بالتسوق الآن!
              </Text>
              <TouchableOpacity 
                style={styles.shopNowButton}
                onPress={() => router.push('/(tabs)/menu' as any)}
              >
                <Text style={styles.shopNowButtonText}>تسوق الآن</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusFilter: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statusFilterContent: {
    paddingHorizontal: 20,
  },
  statusButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginRight: 12,
    backgroundColor: '#FFFFFF',
    minWidth: 110,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedStatusButton: {
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    transform: [{ scale: 1.02 }],
  },
  statusIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statusName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 4,
  },
  selectedStatusName: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statusBadgeCount: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  statusBadgeCountText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  ordersList: {
    padding: 20,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  orderDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  orderItems: {
    marginBottom: 16,
  },
  scheduleOrderItem: {
    marginBottom: 8,
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#F0FDF4',
    borderRadius: 6,
  },
  scheduleLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
    marginLeft: 6,
  },
  mealInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  mealDetails: {
    flex: 1,
  },
  scheduleTimeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  scheduleTimeText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  caloriesText: {
    fontSize: 11,
    color: '#F59E0B',
    marginTop: 4,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemName: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  itemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemQuantity: {
    fontSize: 12,
    color: '#6B7280',
    marginRight: 8,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deliveryAddress: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
    flex: 1,
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  trackingInfo: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  trackingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  trackingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#06B6D4',
    marginLeft: 4,
  },
  trackingNumber: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  estimatedDelivery: {
    fontSize: 12,
    color: '#6B7280',
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    marginHorizontal: 6,
    backgroundColor: '#FFFFFF',
  },
  primaryButton: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  shopNowButton: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  shopNowButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
