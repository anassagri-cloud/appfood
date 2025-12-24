import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { getOrdersUrl } from '../../../config/api';
import { useCallback } from 'react';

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
  ready: 'جاهز للتوصيل',
  out_for_delivery: 'في طريق التوصيل',
  delivered: 'تم التوصيل',
  cancelled: 'ملغى',
};

const STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

export default function OrderDetails() {
  const { id } = useLocalSearchParams();
  const [updating, setUpdating] = useState(false);
  const queryClient = useQueryClient();

  // استخدام React Query لجلب تفاصيل الطلب مع refetch تلقائي
  const { data: order, isLoading: loading, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const response = await fetch(`${getOrdersUrl()}/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();
      if (!data.success) {
        throw new Error('Order not found');
      }
      return data.order;
    },
    refetchOnWindowFocus: true, // إعادة التحميل عند العودة للصفحة
    refetchInterval: 10000, // تحديث كل 10 ثواني
  });

  // إعادة تحميل البيانات عند العودة للصفحة
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const updateOrderStatus = async (newStatus: string) => {
    try {
      setUpdating(true);
      const response = await fetch(`${getOrdersUrl()}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          updated_by: 'admin',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();
      if (data.success) {
        // تحديث الـ cache المحلي
        await refetch();
        
        // تحديث قائمة الطلبات في الصفحة الرئيسية
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'user123'] });
        
        Alert.alert('تم التحديث ✅', `تم تغيير حالة الطلب إلى: ${(STATUS_LABELS as any)[newStatus]}`);
      }
    } catch (error: any) {
      console.error('Error updating order:', error);
      Alert.alert('خطأ', 'فشل في تحديث حالة الطلب');
    } finally {
      setUpdating(false);
    }
  };

  const confirmStatusChange = (newStatus: string) => {
    Alert.alert(
      'تأكيد التغيير',
      `هل أنت متأكد من تغيير حالة الطلب إلى: ${(STATUS_LABELS as any)[newStatus]}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => updateOrderStatus(newStatus),
          style: 'default',
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderStatusTimeline = () => {
    if (!order?.activity_log || order.activity_log.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تتبع حالة الطلب</Text>
        <View style={styles.timeline}>
          {order.activity_log.map((log: any, index: number) => (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineIconContainer}>
                <View
                  style={[
                    styles.timelineIcon,
                    { backgroundColor: (STATUS_COLORS as any)[log.status] || colors.primary },
                  ]}
                >
                  <Ionicons name="checkmark" size={16} color={colors.white} />
                </View>
                {index < order.activity_log.length - 1 && <View style={styles.timelineLine} />}
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineDescription}>{log.description}</Text>
                <Text style={styles.timelineTime}>{formatDate(log.timestamp)}</Text>
                {log.user && log.user !== 'system' && (
                  <Text style={styles.timelineUser}>بواسطة: {log.user}</Text>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderCustomerInfo = () => {
    if (!order?.customer) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات العميل</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>الاسم</Text>
              <Text style={styles.infoValue}>
                {order.customer.first_name} {order.customer.last_name}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>رقم الهاتف</Text>
              <Text style={styles.infoValue}>{order.customer.phone}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>البريد الإلكتروني</Text>
              <Text style={styles.infoValue}>{order.customer.email}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderDeliveryInfo = () => {
    if (!order?.address) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات التوصيل</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>العنوان</Text>
              <Text style={styles.infoValue}>{order.address.full_address}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="home-outline" size={20} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>التفاصيل</Text>
              <Text style={styles.infoValue}>
                مبنى {order.address.building_number} • طابق {order.address.floor_number} • شقة{' '}
                {order.address.apartment_number}
              </Text>
            </View>
          </View>
          {order.address.special_instructions && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>ملاحظات العنوان</Text>
                  <Text style={styles.infoValue}>{order.address.special_instructions}</Text>
                </View>
              </View>
            </>
          )}
          {order.delivery_driver_id && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Ionicons name="bicycle-outline" size={20} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>المندوب</Text>
                  <Text style={styles.infoValue}>{order.delivery_driver_id}</Text>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    );
  };

  const renderOrderItems = () => {
    if (!order) return null;

    // طلب من الجدول الأسبوعي
    if (order.schedule_id) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>تفاصيل الطلب</Text>
          <View style={styles.itemsCard}>
            <View style={styles.scheduleOrderHeader}>
              <Ionicons name="calendar-outline" size={20} color={colors.green} />
              <Text style={styles.scheduleOrderLabel}>طلب من الجدول الأسبوعي</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <View style={styles.mealHeaderRow}>
                  <Text style={styles.mealEmoji}>{order.meal_image || '🍽️'}</Text>
                  <View style={styles.mealDetailsColumn}>
                    <Text style={styles.itemName}>{order.meal_name}</Text>
                    <View style={styles.mealMetaRow}>
                      <Ionicons name="flame-outline" size={14} color={colors.orange} />
                      <Text style={styles.mealCalories}>{order.meal_calories} سعرة</Text>
                      {order.meal_prep_time && (
                        <>
                          <Text style={styles.mealMetaDivider}>•</Text>
                          <Ionicons name="time-outline" size={14} color={colors.gray} />
                          <Text style={styles.mealPrepTime}>{order.meal_prep_time}</Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
                <View style={styles.scheduleInfoRow}>
                  <View style={styles.scheduleInfoItem}>
                    <Ionicons name="calendar" size={16} color={colors.blue} />
                    <Text style={styles.scheduleInfoText}>{order.delivery_day}</Text>
                  </View>
                  <View style={styles.scheduleInfoItem}>
                    <Ionicons name="time" size={16} color={colors.blue} />
                    <Text style={styles.scheduleInfoText}>{order.meal_time_ar || order.meal_time}</Text>
                  </View>
                </View>
                {order.delivery_date && (
                  <View style={styles.deliveryDateRow}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={colors.green} />
                    <Text style={styles.deliveryDateText}>
                      موعد التوصيل: {new Date(order.delivery_date).toLocaleDateString('ar-SA')}
                      {order.delivery_time && ` - ${order.delivery_time}`}
                    </Text>
                  </View>
                )}
              </View>
              <View style={styles.itemPriceContainer}>
                <Text style={styles.itemQuantity}>الكمية: {order.quantity || 1}</Text>
                <Text style={styles.itemPrice}>{order.price || order.total_amount} ريال</Text>
              </View>
            </View>
          </View>
        </View>
      );
    }

    // طلب عادي
    if (!order.items || order.items.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تفاصيل الطلب</Text>
        <View style={styles.itemsCard}>
          {order.items.map((item: any, index: number) => (
            <View key={index}>
              <View style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.meal_name}</Text>
                  <Text style={styles.itemQuantity}>الكمية: {item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>{item.price * item.quantity} ريال</Text>
              </View>
              {index < order.items.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderPaymentSummary = () => {
    if (!order) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ملخص الدفع</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>قيمة الوجبات</Text>
            <Text style={styles.summaryValue}>{order.total_amount} ريال</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>رسوم التوصيل</Text>
            <Text style={styles.summaryValue}>{order.delivery_fee} ريال</Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.green }]}>الخصم</Text>
              <Text style={[styles.summaryValue, { color: colors.green }]}>
                -{order.discount} ريال
              </Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelTotal}>الإجمالي</Text>
            <Text style={styles.summaryValueTotal}>{order.final_amount} ريال</Text>
          </View>
          <View style={styles.paymentMethodRow}>
            <View style={styles.paymentMethod}>
              <Ionicons name="card-outline" size={18} color={colors.primary} />
              <Text style={styles.paymentMethodText}>
                {order.payment_method === 'cash'
                  ? 'نقداً'
                  : order.payment_method === 'card'
                  ? 'بطاقة'
                  : 'أونلاين'}
              </Text>
            </View>
            <View
              style={[
                styles.paymentStatus,
                {
                  backgroundColor:
                    order.payment_status === 'paid'
                      ? colors.green + '20'
                      : order.payment_status === 'cancelled'
                      ? colors.red + '20'
                      : colors.orange + '20',
                },
              ]}
            >
              <Text
                style={[
                  styles.paymentStatusText,
                  {
                    color:
                      order.payment_status === 'paid'
                        ? colors.green
                        : order.payment_status === 'cancelled'
                        ? colors.red
                        : colors.orange,
                  },
                ]}
              >
                {order.payment_status === 'paid'
                  ? 'مدفوع'
                  : order.payment_status === 'cancelled'
                  ? 'ملغى'
                  : 'معلق'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderActionButtons = () => {
    if (!order || order.status === 'delivered' || order.status === 'cancelled') return null;

    const currentIndex = STATUS_FLOW.indexOf(order.status);
    const nextStatus = STATUS_FLOW[currentIndex + 1];

    return (
      <View style={styles.actionsContainer}>
        {nextStatus && (
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => confirmStatusChange(nextStatus)}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Ionicons name="arrow-back-outline" size={20} color={colors.white} />
                <Text style={styles.primaryButtonText}>الخطوة التالية: {(STATUS_LABELS as any)[nextStatus]}</Text>
              </>
            )}
          </TouchableOpacity>
        )}
        {order.status !== 'cancelled' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.dangerButton]}
            onPress={() => confirmStatusChange('cancelled')}
            disabled={updating}
          >
            <Ionicons name="close-circle-outline" size={20} color={colors.red} />
            <Text style={styles.dangerButtonText}>إلغاء الطلب</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>جاري تحميل تفاصيل الطلب...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.red} />
          <Text style={styles.errorText}>لم يتم العثور على الطلب</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backToListButton}>
            <Text style={styles.backToListText}>العودة إلى القائمة</Text>
          </TouchableOpacity>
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
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
          <Text style={styles.headerSubtitle}>{order.order_number}</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Status Badge */}
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusBadgeLarge,
            { backgroundColor: (STATUS_COLORS as any)[order.status] + '20' },
          ]}
        >
          <Ionicons name="checkmark-circle" size={24} color={(STATUS_COLORS as any)[order.status]} />
          <Text style={[styles.statusTextLarge, { color: (STATUS_COLORS as any)[order.status] }]}>
            {(STATUS_LABELS as any)[order.status]}
          </Text>
        </View>
        <Text style={styles.orderDate}>
          تم الإنشاء: {formatDate(order.created_at)}
        </Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {renderOrderItems()}
        {renderPaymentSummary()}
        {renderCustomerInfo()}
        {renderDeliveryInfo()}
        {renderStatusTimeline()}
        
        {order.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ملاحظات الطلب</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{order.notes}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      {renderActionButtons()}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    fontFamily: 'Cairo-Bold',
  },
  backToListButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  backToListText: {
    fontSize: 16,
    color: colors.white,
    fontWeight: '600',
    fontFamily: 'Cairo-SemiBold',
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
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    fontFamily: 'Cairo-Bold',
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
    marginTop: 2,
  },
  headerRight: {
    width: 40,
  },
  statusContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statusBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  statusTextLarge: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Cairo-Bold',
  },
  orderDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
    fontFamily: 'Cairo-Regular',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
    fontFamily: 'Cairo-Bold',
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    fontFamily: 'Cairo-Regular',
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  itemsCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Cairo-SemiBold',
  },
  itemQuantity: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Cairo-Bold',
  },
  itemPriceContainer: {
    alignItems: 'flex-end',
  },
  scheduleOrderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  scheduleOrderLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.green,
    fontFamily: 'Cairo-SemiBold',
  },
  mealHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  mealEmoji: {
    fontSize: 48,
  },
  mealDetailsColumn: {
    flex: 1,
  },
  mealMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  mealCalories: {
    fontSize: 12,
    color: colors.orange,
    fontFamily: 'Cairo-Regular',
  },
  mealMetaDivider: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  mealPrepTime: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  scheduleInfoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  scheduleInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scheduleInfoText: {
    fontSize: 13,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  deliveryDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  deliveryDateText: {
    fontSize: 12,
    color: colors.green,
    fontFamily: 'Cairo-SemiBold',
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  summaryLabelTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    fontFamily: 'Cairo-Bold',
  },
  summaryValueTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Cairo-Bold',
  },
  paymentMethodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentMethodText: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Cairo-SemiBold',
  },
  paymentStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  paymentStatusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Cairo-SemiBold',
  },
  timeline: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineIconContainer: {
    alignItems: 'center',
    marginLeft: 16,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Cairo-SemiBold',
  },
  timelineTime: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Cairo-Regular',
  },
  timelineUser: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    fontFamily: 'Cairo-Regular',
  },
  notesCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  notesText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
    fontFamily: 'Cairo-Regular',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
    fontFamily: 'Cairo-Bold',
  },
  dangerButton: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.red,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.red,
    fontFamily: 'Cairo-SemiBold',
  },
});
