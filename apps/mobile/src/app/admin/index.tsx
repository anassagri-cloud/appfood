import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const adminStats = [
  {
    title: 'إجمالي المستخدمين',
    value: '2,847',
    change: '+12%',
    icon: 'people',
    color: '#3B82F6',
  },
  {
    title: 'الطلبات اليوم',
    value: '156',
    change: '+8%',
    icon: 'receipt',
    color: '#22C55E',
  },
  {
    title: 'الإيرادات الشهرية',
    value: '45,230 ريال',
    change: '+15%',
    icon: 'cash',
    color: '#F59E0B',
  },
  {
    title: 'الوجبات المتاحة',
    value: '89',
    change: '+3',
    icon: 'restaurant',
    color: '#EF4444',
  },
];

const adminMenuItems = [
  {
    id: 'users',
    title: 'إدارة المستخدمين',
    description: 'عرض وإدارة حسابات المستخدمين',
    icon: 'people-outline',
    color: '#3B82F6',
    route: '/admin/users',
  },
  {
    id: 'meals',
    title: 'إدارة الوجبات',
    description: 'إضافة وتعديل الوجبات الصحية',
    icon: 'restaurant-outline',
    color: '#22C55E',
    route: '/admin/meals',
  },
  {
    id: 'categories',
    title: 'إدارة التصنيفات',
    description: 'إضافة وتعديل تصنيفات الوجبات',
    icon: 'grid-outline',
    color: '#10B981',
    route: '/admin/categories',
  },
  {
    id: 'orders',
    title: 'إدارة الطلبات',
    description: 'تتبع وإدارة جميع الطلبات',
    icon: 'receipt-outline',
    color: '#F59E0B',
    route: '/admin/orders',
  },
  {
    id: 'ui-customization',
    title: 'تخصيص الواجهة',
    description: 'تخصيص ألوان وإعدادات واجهة التطبيق',
    icon: 'color-palette-outline',
    color: '#EC4899',
    route: '/admin/ui-customization',
  },
  {
    id: 'analytics',
    title: 'التقارير والإحصائيات',
    description: 'تحليل الأداء والمبيعات',
    icon: 'analytics-outline',
    color: '#8B5CF6',
    route: '/admin/analytics',
  },
  {
    id: 'subscriptions',
    title: 'إدارة الاشتراكات',
    description: 'إدارة خطط الاشتراك والمستخدمين',
    icon: 'calendar-outline',
    color: '#06B6D4',
    route: '/admin/subscriptions',
  },
  {
    id: 'notifications',
    title: 'إدارة التنبيهات',
    description: 'إعدادات وقوالب وإرسال التنبيهات',
    icon: 'notifications-outline',
    color: '#EF4444',
    route: '/(tabs)/admin/notification-templates',
  },
  {
    id: 'notification-settings',
    title: 'إعدادات التنبيهات',
    description: 'الإعدادات العامة لنظام التنبيهات',
    icon: 'settings-outline',
    color: '#F59E0B',
    route: '/(tabs)/admin/notification-settings',
  },
  {
    id: 'settings',
    title: 'إعدادات النظام',
    description: 'تكوين التطبيق والإعدادات العامة',
    icon: 'settings-outline',
    color: '#6B7280',
    route: '/admin/settings',
  },
];

const recentActivities = [
  {
    id: '1',
    type: 'order',
    message: 'طلب جديد من أحمد محمد',
    time: 'منذ 5 دقائق',
    amount: '145 ريال',
  },
  {
    id: '2',
    type: 'user',
    message: 'مستخدم جديد: فاطمة أحمد',
    time: 'منذ 12 دقيقة',
    amount: null,
  },
  {
    id: '3',
    type: 'meal',
    message: 'تم إضافة وجبة جديدة: سلطة الكينوا',
    time: 'منذ 30 دقيقة',
    amount: null,
  },
  {
    id: '4',
    type: 'subscription',
    message: 'اشتراك جديد - الخطة المميزة',
    time: 'منذ ساعة',
    amount: '499 ريال',
  },
];

export default function AdminDashboard() {
  const renderStatCard = (stat: any) => (
    <View key={stat.title} style={[styles.statCard, { backgroundColor: stat.color }]}>
      <View style={styles.statContent}>
        <View style={styles.statInfo}>
          <Text style={styles.statValue}>{stat.value}</Text>
          <Text style={styles.statTitle}>{stat.title}</Text>
          <Text style={styles.statChange}>{stat.change}</Text>
        </View>
        <View style={styles.statIcon}>
          <Ionicons name={stat.icon} size={32} color="#FFFFFF" />
        </View>
      </View>
    </View>
  );

  const renderMenuItem = (item: any) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItem}
      onPress={() => router.push(item.route)}
    >
      <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={24} color="#FFFFFF" />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuDescription}>{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );

  const renderActivity = (activity: any) => (
    <View key={activity.id} style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: getActivityColor(activity.type) }]}>
        <Ionicons name={getActivityIcon(activity.type)} size={16} color="#FFFFFF" />
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityMessage}>{activity.message}</Text>
        <Text style={styles.activityTime}>{activity.time}</Text>
      </View>
      {activity.amount && (
        <Text style={styles.activityAmount}>{activity.amount}</Text>
      )}
    </View>
  );

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'order': return '#22C55E';
      case 'user': return '#3B82F6';
      case 'meal': return '#F59E0B';
      case 'subscription': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'order': return 'receipt';
      case 'user': return 'person-add';
      case 'meal': return 'restaurant';
      case 'subscription': return 'calendar';
      default: return 'notifications';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>لوحة الإدارة</Text>
            <Text style={styles.headerSubtitle}>مرحباً بك في نظام إدارة التطبيق</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Ionicons name="person-circle" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>الإحصائيات العامة</Text>
          <View style={styles.statsGrid}>
            {adminStats.map(renderStatCard)}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>الإجراءات السريعة</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={[styles.quickAction, { backgroundColor: '#22C55E' }]}>
              <Ionicons name="add" size={24} color="#FFFFFF" />
              <Text style={styles.quickActionText}>إضافة وجبة</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickAction, { backgroundColor: '#3B82F6' }]}>
              <Ionicons name="notifications" size={24} color="#FFFFFF" />
              <Text style={styles.quickActionText}>إرسال إشعار</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickAction, { backgroundColor: '#F59E0B' }]}>
              <Ionicons name="analytics" size={24} color="#FFFFFF" />
              <Text style={styles.quickActionText}>عرض التقارير</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickAction, { backgroundColor: '#8B5CF6' }]}>
              <Ionicons name="settings" size={24} color="#FFFFFF" />
              <Text style={styles.quickActionText}>الإعدادات</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Admin Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>قائمة الإدارة</Text>
          {adminMenuItems.map(renderMenuItem)}
        </View>

        {/* Recent Activities */}
        <View style={styles.activitiesContainer}>
          <View style={styles.activitiesHeader}>
            <Text style={styles.sectionTitle}>الأنشطة الأخيرة</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>عرض الكل</Text>
            </TouchableOpacity>
          </View>
          {recentActivities.map(renderActivity)}
        </View>
      </ScrollView>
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
    paddingVertical: 20,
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
  headerContent: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#CBD5E1',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 2,
  },
  statChange: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickAction: {
    width: (width - 60) / 2,
    height: 80,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 8,
  },
  menuContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 14,
    color: '#64748B',
  },
  activitiesContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activitiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#64748B',
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
  },
});

