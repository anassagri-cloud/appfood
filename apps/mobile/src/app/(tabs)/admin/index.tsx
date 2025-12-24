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

const notificationMenuItems = [
  {
    id: 'notification-templates',
    title: 'قوالب التنبيهات',
    description: 'إدارة قوالب الرسائل والتنبيهات',
    icon: 'document-text-outline',
    color: '#3B82F6',
    route: '/(tabs)/admin/notification-templates',
  },
  {
    id: 'send-notifications',
    title: 'إرسال التنبيهات',
    description: 'إرسال وجدولة التنبيهات للمستخدمين',
    icon: 'send-outline',
    color: '#10B981',
    route: '/(tabs)/admin/send-notifications',
  },
  {
    id: 'notification-analytics',
    title: 'تقارير التنبيهات',
    description: 'إحصائيات وتحليلات التنبيهات',
    icon: 'analytics-outline',
    color: '#8B5CF6',
    route: '/(tabs)/admin/notification-analytics',
  },
  {
    id: 'notification-settings',
    title: 'إعدادات التنبيهات',
    description: 'الإعدادات العامة لنظام التنبيهات',
    icon: 'settings-outline',
    color: '#F59E0B',
    route: '/(tabs)/admin/notification-settings',
  },
];

export default function AdminDashboard() {
  const renderMenuItem = (item: any) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItem}
      onPress={() => router.push(item.route)}
    >
      <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={28} color="#FFFFFF" />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuDescription}>{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#D1D5DB" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="notifications" size={32} color="#F59E0B" />
            </View>
            <View>
              <Text style={styles.headerTitle}>إدارة التنبيهات</Text>
              <Text style={styles.headerSubtitle}>
                نظام إدارة وإرسال التنبيهات
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Statistics Cards */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: '#3B82F620' }]}>
              <Ionicons name="document-text" size={24} color="#3B82F6" />
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>قالب</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#10B98120' }]}>
              <Ionicons name="send" size={24} color="#10B981" />
              <Text style={styles.statValue}>847</Text>
              <Text style={styles.statLabel}>مرسل</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#F59E0B20' }]}>
              <Ionicons name="eye" size={24} color="#F59E0B" />
              <Text style={styles.statValue}>92%</Text>
              <Text style={styles.statLabel}>معدل القراءة</Text>
            </View>
          </View>

          {/* Menu Section */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>إدارة النظام</Text>
            <View style={styles.menuList}>
              {notificationMenuItems.map(renderMenuItem)}
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsSection}>
            <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
            <View style={styles.quickActionsGrid}>
              <TouchableOpacity
                style={[styles.quickAction, { backgroundColor: '#EF444420' }]}
                onPress={() => router.push('/(tabs)/admin/send-notifications')}
              >
                <Ionicons name="megaphone" size={28} color="#EF4444" />
                <Text style={[styles.quickActionText, { color: '#EF4444' }]}>
                  إرسال عاجل
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.quickAction, { backgroundColor: '#3B82F620' }]}
                onPress={() => router.push('/(tabs)/admin/notification-templates')}
              >
                <Ionicons name="add-circle" size={28} color="#3B82F6" />
                <Text style={[styles.quickActionText, { color: '#3B82F6' }]}>
                  قالب جديد
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F59E0B',
  },
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#FFFBEB',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginTop: 4,
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginBottom: 16,
  },
  menuList: {
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
  },
  quickActionsSection: {
    marginTop: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickAction: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
});
