import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { getOrdersUrl } from '../../../config/api';

// Types
interface Order {
  id: number | string;
  order_id?: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  delivery_address: string;
  items?: Array<{
    meal_id: number;
    meal_name: string;
    quantity: number;
    price: number;
  }>;
  // حقول طلبات الجدول
  schedule_id?: string;
  meal_id?: string;
  meal_name?: string;
  meal_image?: string;
  meal_calories?: number;
  meal_prep_time?: string;
  meal_time?: string;
  meal_time_ar?: string;
  delivery_day?: string;
  delivery_date?: string;
  delivery_time?: string;
  quantity?: number;
  // حقول الطلب العادي
  total_amount: number;
  delivery_fee?: number;
  discount?: number;
  final_amount?: number;
  price?: number;
  status: string;
  payment_method?: string;
  payment_status: string;
  delivery_type?: string;
  delivery_driver_id?: string | null;
  subscription_id?: string | null;
  notes?: string;
  created_at: string;
  updated_at?: string;
  estimated_delivery_time?: string | null;
  actual_delivery_time?: string | null;
  estimated_delivery?: string;
}

const STATUS_COLORS = {
  pending: '#F59E0B',
  confirmed: '#3B82F6',
  preparing: '#8B5CF6',
  ready: '#10B981',
  out_for_delivery: '#06B6D4',
  delivered: '#22C55E',
  cancelled: '#EF4444',
};

const STATUS_LABELS = {
  pending: 'قيد المعالجة',
  confirmed: 'تم التأكيد',
  preparing: 'قيد التحضير',
  ready: 'جاهز',
  out_for_delivery: 'في التوصيل',
  delivered: 'مكتمل',
  cancelled: 'ملغى',
};

export default function OrdersManagement() {
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('all');
  const [selectedDayFilter, setSelectedDayFilter] = useState<'all' | 'yesterday' | 'today' | 'tomorrow' | 'custom'>('all');

  // استخدام React Query مع refetch تلقائي
  const { data: orders = [], isLoading: loading, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await fetch(getOrdersUrl(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();
      return data.success ? data.orders : [];
    },
    refetchOnWindowFocus: true,
    refetchInterval: 15000, // تحديث كل 15 ثانية
  });

  // إعادة تحميل عند العودة للصفحة
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedStatus, selectedPaymentStatus, selectedDayFilter, orders]);

  // دالة للحصول على تاريخ بدون وقت (للمقارنة)
  const getDateWithoutTime = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  };

  // دالة لتحويل التاريخ العربي إلى تاريخ قابل للقراءة
  const parseArabicDate = (dateStr: string): Date | null => {
    try {
      // محاولة التحويل المباشر أولاً
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }

      // إذا فشل، نحاول تحويل الأرقام العربية
      const normalizedDate = dateStr
        .replace(/[٠-٩]/g, (d: string) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString())
        .replace(/‏/g, ''); // إزالة علامات التنسيق
      
      // تنسيق التاريخ: DD/MM/YYYY
      const parts = normalizedDate.split('/');
      if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // الشهر يبدأ من 0
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
      }

      return null;
    } catch {
      return null;
    }
  };

  const applyFilters = () => {
    let filtered = [...orders];

    // Day filter (based on delivery_date or created_at)
    if (selectedDayFilter !== 'all') {
      const today = getDateWithoutTime(new Date());
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      filtered = filtered.filter(order => {
        // استخدام delivery_date إن وجد، وإلا created_at
        const orderDateStr = order.delivery_date || order.created_at;
        if (!orderDateStr) return false;
        
        // محاولة تحويل التاريخ
        let orderDate = parseArabicDate(orderDateStr);
        if (!orderDate) {
          orderDate = new Date(orderDateStr);
        }
        
        if (!orderDate || isNaN(orderDate.getTime())) return false;
        
        const normalizedOrderDate = getDateWithoutTime(orderDate);
        
        if (selectedDayFilter === 'yesterday') {
          return normalizedOrderDate.getTime() === yesterday.getTime();
        } else if (selectedDayFilter === 'today') {
          return normalizedOrderDate.getTime() === today.getTime();
        } else if (selectedDayFilter === 'tomorrow') {
          return normalizedOrderDate.getTime() === tomorrow.getTime();
        }
        return true;
      });
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(order => order.status === selectedStatus);
    }

    // Payment status filter
    if (selectedPaymentStatus !== 'all') {
      filtered = filtered.filter(order => order.payment_status === selectedPaymentStatus);
    }

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(order =>
        order.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer_phone.includes(searchQuery)
      );
    }

    setFilteredOrders(filtered);
  };

  const getStatusIcon = (status: string) => {
    const icons: any = {
      pending: 'hourglass-outline',
      confirmed: 'checkmark-circle-outline',
      preparing: 'restaurant-outline',
      ready: 'cube-outline',
      out_for_delivery: 'bicycle-outline',
      delivered: 'checkmark-done-circle',
      cancelled: 'close-circle-outline',
    };
    return icons[status] || 'help-outline';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'الآن';
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays < 7) return `منذ ${diffDays} يوم`;

    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderOrderCard = (order: Order) => (
    <TouchableOpacity
      key={order.id}
      style={styles.orderCard}
      onPress={() => router.push(`/admin/orders/${order.id}`)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderNumberContainer}>
          <Ionicons name="receipt-outline" size={20} color={colors.green} />
          <Text style={styles.orderNumber}>{order.order_number}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: (STATUS_COLORS as any)[order.status] + '20' }]}>
          <Ionicons
            name={getStatusIcon(order.status)}
            size={16}
            color={(STATUS_COLORS as any)[order.status]}
          />
          <Text style={[styles.statusText, { color: (STATUS_COLORS as any)[order.status] }]}>
            {(STATUS_LABELS as any)[order.status]}
          </Text>
        </View>
      </View>

      <View style={styles.orderInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={18} color={colors.gray} />
          <Text style={styles.infoText}>{order.customer_name || 'عميل'}</Text>
        </View>
        {order.customer_phone && (
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={18} color={colors.gray} />
            <Text style={styles.infoText}>{order.customer_phone}</Text>
          </View>
        )}
        
        {/* معلومات طلب الجدول */}
        {order.schedule_id && (
          <>
            <View style={styles.infoRow}>
              <Ionicons name="restaurant-outline" size={18} color={colors.green} />
              <Text style={styles.infoText}>
                {order.meal_image || '🍽️'} {order.meal_name}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.gray} />
              <Text style={styles.infoText}>
                {order.delivery_day} - {order.meal_time_ar || order.meal_time}
              </Text>
            </View>
            {order.delivery_date && (
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={18} color={colors.gray} />
                <Text style={styles.infoText}>
                  {new Date(order.delivery_date).toLocaleDateString('ar-SA')}
                  {order.delivery_time && ` - ${order.delivery_time}`}
                </Text>
              </View>
            )}
          </>
        )}
        
        {/* طلب عادي */}
        {!order.schedule_id && order.delivery_address && (
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={colors.gray} />
            <Text style={styles.infoText} numberOfLines={1}>
              {order.delivery_address}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.orderFooter}>
        <View style={styles.itemsCount}>
          <Ionicons name="fast-food-outline" size={18} color={colors.green} />
          <Text style={styles.itemsCountText}>
            {order.items ? order.items.reduce((sum, item) => sum + item.quantity, 0) : (order.quantity || 1)} وجبة
          </Text>
        </View>
        <View style={styles.orderPrice}>
          <Text style={styles.priceLabel}>الإجمالي:</Text>
          <Text style={styles.priceValue}>{order.final_amount || order.total_amount || 0} ريال</Text>
        </View>
      </View>

      <View style={styles.orderMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="card-outline" size={16} color={colors.gray} />
          <Text style={styles.metaText}>
            {order.payment_method === 'cash' ? 'نقداً' : order.payment_method === 'card' ? 'بطاقة' : 'أونلاين'}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={16} color={colors.gray} />
          <Text style={styles.metaText}>{formatDate(order.created_at)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFilters = () => {
    // حساب عدد الطلبات لكل فلتر يوم
    const today = getDateWithoutTime(new Date());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const yesterdayCount = orders.filter((order: Order) => {
      const orderDateStr = order.delivery_date || order.created_at;
      if (!orderDateStr) return false;
      let orderDate = parseArabicDate(orderDateStr);
      if (!orderDate) orderDate = new Date(orderDateStr);
      if (!orderDate || isNaN(orderDate.getTime())) return false;
      const normalizedOrderDate = getDateWithoutTime(orderDate);
      return normalizedOrderDate.getTime() === yesterday.getTime();
    }).length;

    const todayCount = orders.filter((order: Order) => {
      const orderDateStr = order.delivery_date || order.created_at;
      if (!orderDateStr) return false;
      let orderDate = parseArabicDate(orderDateStr);
      if (!orderDate) orderDate = new Date(orderDateStr);
      if (!orderDate || isNaN(orderDate.getTime())) return false;
      const normalizedOrderDate = getDateWithoutTime(orderDate);
      return normalizedOrderDate.getTime() === today.getTime();
    }).length;

    const tomorrowCount = orders.filter((order: Order) => {
      const orderDateStr = order.delivery_date || order.created_at;
      if (!orderDateStr) return false;
      let orderDate = parseArabicDate(orderDateStr);
      if (!orderDate) orderDate = new Date(orderDateStr);
      if (!orderDate || isNaN(orderDate.getTime())) return false;
      const normalizedOrderDate = getDateWithoutTime(orderDate);
      return normalizedOrderDate.getTime() === tomorrow.getTime();
    }).length;

    return (
      <View style={styles.filtersContainer}>
        {/* فلتر الأيام */}
        <View style={styles.dayFilterContainer}>
          <Text style={styles.filterSectionTitle}>تاريخ التسليم:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <TouchableOpacity
              style={[styles.dayFilterChip, selectedDayFilter === 'all' && styles.dayFilterChipActive]}
              onPress={() => setSelectedDayFilter('all')}
            >
              <Ionicons 
                name="calendar-outline" 
                size={16} 
                color={selectedDayFilter === 'all' ? colors.white : colors.primary} 
              />
              <Text style={[styles.dayFilterText, selectedDayFilter === 'all' && styles.dayFilterTextActive]}>
                كل الأيام ({orders.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dayFilterChip, selectedDayFilter === 'yesterday' && styles.dayFilterChipActive]}
              onPress={() => setSelectedDayFilter('yesterday')}
            >
              <Ionicons 
                name="arrow-back-outline" 
                size={16} 
                color={selectedDayFilter === 'yesterday' ? colors.white : colors.orange} 
              />
              <Text style={[styles.dayFilterText, selectedDayFilter === 'yesterday' && styles.dayFilterTextActive]}>
                أمس ({yesterdayCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dayFilterChip, selectedDayFilter === 'today' && styles.dayFilterChipActive]}
              onPress={() => setSelectedDayFilter('today')}
            >
              <Ionicons 
                name="today-outline" 
                size={16} 
                color={selectedDayFilter === 'today' ? colors.white : colors.green} 
              />
              <Text style={[styles.dayFilterText, selectedDayFilter === 'today' && styles.dayFilterTextActive]}>
                اليوم ({todayCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dayFilterChip, selectedDayFilter === 'tomorrow' && styles.dayFilterChipActive]}
              onPress={() => setSelectedDayFilter('tomorrow')}
            >
              <Ionicons 
                name="arrow-forward-outline" 
                size={16} 
                color={selectedDayFilter === 'tomorrow' ? colors.white : colors.blue} 
              />
              <Text style={[styles.dayFilterText, selectedDayFilter === 'tomorrow' && styles.dayFilterTextActive]}>
                غداً ({tomorrowCount})
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* فلتر حالة الطلب */}
        <Text style={styles.filterSectionTitle}>حالة الطلب:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <TouchableOpacity
            style={[styles.filterChip, selectedStatus === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedStatus('all')}
          >
            <Text style={[styles.filterText, selectedStatus === 'all' && styles.filterTextActive]}>
              الكل ({orders.length})
            </Text>
          </TouchableOpacity>

          {Object.keys(STATUS_LABELS).map(status => {
            const count = orders.filter((o: Order) => o.status === status).length;
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterChip,
                  selectedStatus === status && styles.filterChipActive,
                  { borderColor: (STATUS_COLORS as any)[status] },
                ]}
                onPress={() => setSelectedStatus(status)}
              >
                <Ionicons
                  name={getStatusIcon(status)}
                  size={16}
                  color={selectedStatus === status ? colors.white : (STATUS_COLORS as any)[status]}
                />
                <Text
                  style={[
                    styles.filterText,
                    selectedStatus === status && styles.filterTextActive,
                  ]}
                >
                  {(STATUS_LABELS as any)[status]} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>جاري تحميل الطلبات...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>إدارة الطلبات</Text>
        <TouchableOpacity onPress={() => router.push('/admin/orders/stats')} style={styles.statsButton}>
          <Ionicons name="stats-chart-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="بحث برقم الطلب، اسم العميل، أو رقم الهاتف..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.textSecondary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      {renderFilters()}

      {/* Stats Summary */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{filteredOrders.length}</Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: colors.orange }]}>
            {filteredOrders.filter(o => o.status === 'pending' || o.status === 'confirmed').length}
          </Text>
          <Text style={styles.statLabel}>قيد المعالجة</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: colors.green }]}>
            {filteredOrders.filter(o => o.status === 'delivered').length}
          </Text>
          <Text style={styles.statLabel}>مكتملة</Text>
        </View>
      </View>

      {/* Orders List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={() => refetch()} 
            colors={[colors.green]}
            tintColor={colors.green}
          />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyText}>لا توجد طلبات</Text>
            <Text style={styles.emptySubText}>
              {searchQuery || selectedStatus !== 'all'
                ? 'جرب تغيير الفلاتر أو البحث'
                : 'لم يتم تقديم أي طلبات بعد'}
            </Text>
          </View>
        ) : (
          filteredOrders.map(order => renderOrderCard(order))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    fontFamily: 'Cairo-Bold',
  },
  statsButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: 12,
    fontSize: 16,
    color: colors.text,
    fontFamily: 'Cairo-Regular',
    textAlign: 'right',
  },
  filtersContainer: {
    marginTop: 16,
    paddingLeft: 20,
  },
  filterScroll: {
    paddingRight: 20,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginLeft: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
    marginLeft: 6,
  },
  filterTextActive: {
    color: colors.white,
  },
  dayFilterContainer: {
    marginBottom: 16,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    paddingHorizontal: 4,
    fontFamily: 'Cairo-SemiBold',
  },
  dayFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 8,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 6,
  },
  dayFilterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayFilterText: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  dayFilterTextActive: {
    color: colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Cairo-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    fontFamily: 'Cairo-Regular',
  },
  scrollView: {
    flex: 1,
    marginTop: 16,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  orderNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    fontFamily: 'Cairo-Bold',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Cairo-SemiBold',
  },
  orderInfo: {
    gap: 8,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemsCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemsCountText: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  orderPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Cairo-Bold',
  },
  orderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    fontFamily: 'Cairo-Bold',
  },
  emptySubText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    fontFamily: 'Cairo-Regular',
  },
});
