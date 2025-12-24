import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const orders = [
  {
    id: '1',
    orderNumber: '#ORD-2024-001',
    date: '2024-01-20',
    time: '14:30',
    status: 'مكتمل',
    statusColor: '#22C55E',
    items: [
      { name: 'سلطة الكينوا الصحية', quantity: 2, price: 45 },
      { name: 'سلمون مشوي مع الخضار', quantity: 1, price: 85 },
    ],
    total: 175,
    deliveryAddress: 'الرياض، حي النرجس، شارع التخصصي',
  },
  {
    id: '2',
    orderNumber: '#ORD-2024-002',
    date: '2024-01-18',
    time: '12:15',
    status: 'قيد التوصيل',
    statusColor: '#3B82F6',
    items: [
      { name: 'حساء العدس الأحمر', quantity: 3, price: 35 },
      { name: 'عصير الأخضر المتنوع', quantity: 2, price: 25 },
    ],
    total: 155,
    deliveryAddress: 'الرياض، حي النرجس، شارع التخصصي',
  },
  {
    id: '3',
    orderNumber: '#ORD-2024-003',
    date: '2024-01-15',
    time: '19:45',
    status: 'ملغي',
    statusColor: '#EF4444',
    items: [
      { name: 'بودينغ الشيا بالفراولة', quantity: 1, price: 30 },
    ],
    total: 30,
    deliveryAddress: 'الرياض، حي النرجس، شارع التخصصي',
  },
  {
    id: '4',
    orderNumber: '#ORD-2024-004',
    date: '2024-01-12',
    time: '13:00',
    status: 'مكتمل',
    statusColor: '#22C55E',
    items: [
      { name: 'سلطة الكينوا الصحية', quantity: 1, price: 45 },
      { name: 'حساء العدس الأحمر', quantity: 2, price: 35 },
      { name: 'سلمون مشوي مع الخضار', quantity: 1, price: 85 },
    ],
    total: 200,
    deliveryAddress: 'الرياض، حي النرجس، شارع التخصصي',
  },
];

export default function OrdersScreen() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', name: 'الكل', count: orders.length },
    { id: 'completed', name: 'مكتمل', count: orders.filter(o => o.status === 'مكتمل').length },
    { id: 'pending', name: 'قيد التوصيل', count: orders.filter(o => o.status === 'قيد التوصيل').length },
    { id: 'cancelled', name: 'ملغي', count: orders.filter(o => o.status === 'ملغي').length },
  ];

  const filteredOrders = selectedFilter === 'all' 
    ? orders 
    : orders.filter(order => {
        if (selectedFilter === 'completed') return order.status === 'مكتمل';
        if (selectedFilter === 'pending') return order.status === 'قيد التوصيل';
        if (selectedFilter === 'cancelled') return order.status === 'ملغي';
        return true;
      });

  const renderOrder = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.orderCard}
      onPress={() => {}}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <Text style={styles.orderDate}>{item.date} - {item.time}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.statusColor }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.orderItems}>
        {item.items.map((orderItem: any, index: number) => (
          <View key={index} style={styles.orderItem}>
            <Text style={styles.itemName}>
              {orderItem.quantity}x {orderItem.name}
            </Text>
            <Text style={styles.itemPrice}>{orderItem.price} ريال</Text>
          </View>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <View style={styles.deliveryInfo}>
          <Ionicons name="location" size={16} color="#64748B" />
          <Text style={styles.deliveryAddress} numberOfLines={1}>
            {item.deliveryAddress}
          </Text>
        </View>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>الإجمالي:</Text>
          <Text style={styles.totalAmount}>{item.total} ريال</Text>
        </View>
      </View>

      <View style={styles.orderActions}>
        {item.status === 'مكتمل' && (
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="refresh" size={16} color="#3B82F6" />
            <Text style={styles.actionButtonText}>إعادة الطلب</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.actionButton, styles.viewButton]}>
          <Ionicons name="eye" size={16} color="#FFFFFF" />
          <Text style={[styles.actionButtonText, styles.viewButtonText]}>عرض التفاصيل</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>طلباتي</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterButton,
              selectedFilter === filter.id && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === filter.id && styles.filterTextActive,
              ]}
            >
              {filter.name}
            </Text>
            <View
              style={[
                styles.filterCount,
                selectedFilter === filter.id && styles.filterCountActive,
              ]}
            >
              <Text
                style={[
                  styles.filterCountText,
                  selectedFilter === filter.id && styles.filterCountTextActive,
                ]}
              >
                {filter.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.ordersList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyStateTitle}>لا توجد طلبات</Text>
            <Text style={styles.emptyStateSubtitle}>
              لم تقم بأي طلبات بعد
            </Text>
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
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
  },
  filtersContent: {
    paddingHorizontal: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 12,
  },
  filterButtonActive: {
    backgroundColor: '#22C55E',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 8,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  filterCount: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  filterCountActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  filterCountTextActive: {
    color: '#FFFFFF',
  },
  ordersList: {
    padding: 20,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 13,
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  orderItems: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 14,
    color: '#1E293B',
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
  },
  orderFooter: {
    marginBottom: 12,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  deliveryAddress: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 6,
    flex: 1,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  orderActions: {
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
  viewButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
    marginLeft: 6,
  },
  viewButtonText: {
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
});
