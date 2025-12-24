import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

interface NotificationStats {
  total_sent: number;
  total_delivered: number;
  total_read: number;
  total_failed: number;
  delivery_rate: number;
  read_rate: number;
  by_type: { [key: string]: number };
  by_status: { [key: string]: number };
  recent_logs: Array<{
    id: number;
    type: string;
    title: string;
    status: string;
    sent_at: string;
    user_name: string;
  }>;
}

const NotificationAnalyticsScreen = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'all'>('week');

  useEffect(() => {
    loadStats();
  }, [timeRange]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8083/api/notifications/analytics?range=${timeRange}`);
      
      if (response.ok) {
        const data: any = await response.json();
        setStats(data.data);
        await AsyncStorage.setItem('notification_analytics', JSON.stringify(data.data));
      } else {
        // Load from cache
        const cached = await AsyncStorage.getItem('notification_analytics');
        if (cached) {
          setStats(JSON.parse(cached));
        }
      }
    } catch (error) {
      console.log('تحميل من التخزين المحلي...');
      const cached = await AsyncStorage.getItem('notification_analytics');
      if (cached) {
        setStats(JSON.parse(cached));
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return '#10B981';
      case 'read': return '#3B82F6';
      case 'failed': return '#EF4444';
      case 'pending': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'delivered': return 'تم التسليم';
      case 'read': return 'مقروء';
      case 'failed': return 'فشل';
      case 'pending': return 'قيد الإرسال';
      default: return status;
    }
  };

  const getTypeIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'order': return 'fast-food';
      case 'subscription': return 'calendar';
      case 'payment': return 'card';
      case 'menu': return 'restaurant';
      case 'promotion': return 'pricetag';
      case 'reminder': return 'notifications';
      default: return 'notifications-outline';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={styles.loadingText}>جاري تحميل الإحصائيات...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="bar-chart-outline" size={64} color="#D1D5DB" />
        <Text style={styles.emptyText}>لا توجد بيانات</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="analytics" size={40} color="#10B981" />
          <Text style={styles.headerTitle}>تقارير التنبيهات</Text>
          <Text style={styles.headerSubtitle}>
            تحليلات وإحصائيات شاملة للتنبيهات
          </Text>
        </View>

        {/* Time Range Filter */}
        <View style={styles.timeRangeContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.timeRangeButtons}>
              {[
                { key: 'today', label: 'اليوم' },
                { key: 'week', label: 'هذا الأسبوع' },
                { key: 'month', label: 'هذا الشهر' },
                { key: 'all', label: 'الكل' },
              ].map(option => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.timeRangeButton,
                    timeRange === option.key && styles.timeRangeButtonActive,
                  ]}
                  onPress={() => setTimeRange(option.key as any)}
                >
                  <Text
                    style={[
                      styles.timeRangeButtonText,
                      timeRange === option.key && styles.timeRangeButtonTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Main Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderLeftColor: '#10B981' }]}>
            <View style={[styles.statIcon, { backgroundColor: '#10B98120' }]}>
              <Ionicons name="send" size={24} color="#10B981" />
            </View>
            <Text style={styles.statValue}>{stats.total_sent.toLocaleString()}</Text>
            <Text style={styles.statLabel}>إجمالي المرسل</Text>
          </View>

          <View style={[styles.statCard, { borderLeftColor: '#3B82F6' }]}>
            <View style={[styles.statIcon, { backgroundColor: '#3B82F620' }]}>
              <Ionicons name="checkmark-done" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.statValue}>{stats.total_delivered.toLocaleString()}</Text>
            <Text style={styles.statLabel}>تم التسليم</Text>
          </View>

          <View style={[styles.statCard, { borderLeftColor: '#8B5CF6' }]}>
            <View style={[styles.statIcon, { backgroundColor: '#8B5CF620' }]}>
              <Ionicons name="eye" size={24} color="#8B5CF6" />
            </View>
            <Text style={styles.statValue}>{stats.total_read.toLocaleString()}</Text>
            <Text style={styles.statLabel}>تم القراءة</Text>
          </View>

          <View style={[styles.statCard, { borderLeftColor: '#EF4444' }]}>
            <View style={[styles.statIcon, { backgroundColor: '#EF444420' }]}>
              <Ionicons name="close-circle" size={24} color="#EF4444" />
            </View>
            <Text style={styles.statValue}>{stats.total_failed.toLocaleString()}</Text>
            <Text style={styles.statLabel}>فشل</Text>
          </View>
        </View>

        {/* Performance Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معدلات الأداء</Text>
          
          <View style={styles.performanceCard}>
            <View style={styles.performanceHeader}>
              <View style={styles.performanceInfo}>
                <Ionicons name="trending-up" size={20} color="#10B981" />
                <Text style={styles.performanceLabel}>معدل التسليم</Text>
              </View>
              <Text style={styles.performanceValue}>{stats.delivery_rate.toFixed(1)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${stats.delivery_rate}%`, backgroundColor: '#10B981' }]} />
            </View>
          </View>

          <View style={styles.performanceCard}>
            <View style={styles.performanceHeader}>
              <View style={styles.performanceInfo}>
                <Ionicons name="eye" size={20} color="#3B82F6" />
                <Text style={styles.performanceLabel}>معدل القراءة</Text>
              </View>
              <Text style={styles.performanceValue}>{stats.read_rate.toFixed(1)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${stats.read_rate}%`, backgroundColor: '#3B82F6' }]} />
            </View>
          </View>
        </View>

        {/* By Type */}
        {stats.by_type && Object.keys(stats.by_type).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>حسب النوع</Text>
            {Object.entries(stats.by_type)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <View key={type} style={styles.typeCard}>
                  <View style={styles.typeLeft}>
                    <View style={styles.typeIconContainer}>
                      <Ionicons name={getTypeIcon(type)} size={20} color="#6B7280" />
                    </View>
                    <View style={styles.typeInfo}>
                      <Text style={styles.typeName}>{type}</Text>
                      <Text style={styles.typeCount}>{count} تنبيه</Text>
                    </View>
                  </View>
                  <View style={styles.typePercentage}>
                    <Text style={styles.typePercentageText}>
                      {((count / stats.total_sent) * 100).toFixed(0)}%
                    </Text>
                  </View>
                </View>
              ))}
          </View>
        )}

        {/* By Status */}
        {stats.by_status && Object.keys(stats.by_status).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>حسب الحالة</Text>
            <View style={styles.statusGrid}>
              {Object.entries(stats.by_status).map(([status, count]) => (
                <View key={status} style={styles.statusCard}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
                  <Text style={styles.statusLabel}>{getStatusLabel(status)}</Text>
                  <Text style={styles.statusCount}>{count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recent Logs */}
        {stats.recent_logs && stats.recent_logs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>آخر التنبيهات المرسلة</Text>
            {stats.recent_logs.map(log => (
              <View key={log.id} style={styles.logCard}>
                <View style={styles.logHeader}>
                  <View style={styles.logHeaderLeft}>
                    <Ionicons name={getTypeIcon(log.type)} size={16} color="#6B7280" />
                    <Text style={styles.logType}>{log.type}</Text>
                  </View>
                  <View style={[styles.logStatus, { backgroundColor: getStatusColor(log.status) + '20' }]}>
                    <Text style={[styles.logStatusText, { color: getStatusColor(log.status) }]}>
                      {getStatusLabel(log.status)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.logTitle}>{log.title}</Text>
                <View style={styles.logFooter}>
                  <View style={styles.logUser}>
                    <Ionicons name="person" size={14} color="#9CA3AF" />
                    <Text style={styles.logUserText}>{log.user_name}</Text>
                  </View>
                  <View style={styles.logTime}>
                    <Ionicons name="time" size={14} color="#9CA3AF" />
                    <Text style={styles.logTimeText}>
                      {new Date(log.sent_at).toLocaleString('ar-EG', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Export Button */}
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download" size={24} color="#FFFFFF" />
          <Text style={styles.exportButtonText}>تصدير التقرير</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Cairo_400Regular',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: 'Cairo_600SemiBold',
    color: '#9CA3AF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginTop: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  timeRangeContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  timeRangeButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  timeRangeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  timeRangeButtonActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  timeRangeButtonText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  timeRangeButtonTextActive: {
    color: '#FFFFFF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: (width - 44) / 2,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginBottom: 16,
  },
  performanceCard: {
    marginBottom: 16,
  },
  performanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  performanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  performanceLabel: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#374151',
  },
  performanceValue: {
    fontSize: 20,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  typeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    marginBottom: 8,
  },
  typeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  typeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
  },
  typeCount: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginTop: 2,
  },
  typePercentage: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
  },
  typePercentageText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#374151',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusCard: {
    flex: 1,
    minWidth: (width - 56) / 2,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginBottom: 4,
  },
  statusCount: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
  },
  logCard: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logType: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  logStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  logStatusText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
  },
  logTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
    marginBottom: 8,
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logUserText: {
    fontSize: 12,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
  },
  logTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logTimeText: {
    fontSize: 12,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3B82F6',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  exportButtonText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 32,
  },
});

export default NotificationAnalyticsScreen;
