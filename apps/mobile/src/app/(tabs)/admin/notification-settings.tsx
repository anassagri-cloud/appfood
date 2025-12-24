import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface GlobalSettings {
  notifications_enabled: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  push_notifications: boolean;
  auto_send_order_updates: boolean;
  auto_send_subscription_reminders: boolean;
  auto_send_payment_confirmations: boolean;
  daily_digest_enabled: boolean;
  digest_time: string;
  rate_limit_per_user: number;
  max_retries: number;
}

const AdminNotificationSettingsScreen = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({
    notifications_enabled: true,
    email_notifications: true,
    sms_notifications: false,
    push_notifications: true,
    auto_send_order_updates: true,
    auto_send_subscription_reminders: true,
    auto_send_payment_confirmations: true,
    daily_digest_enabled: false,
    digest_time: '09:00',
    rate_limit_per_user: 50,
    max_retries: 3,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('http://localhost:8083/api/notification-settings/global');
      
      if (response.ok) {
        const data: any = await response.json();
        if (data.success && data.data) {
          setGlobalSettings(data.data);
        }
      } else {
        const cached = await AsyncStorage.getItem('admin_notification_settings');
        if (cached) {
          setGlobalSettings(JSON.parse(cached));
        }
      }
    } catch (error) {
      console.log('تحميل من التخزين المحلي...');
      try {
        const cached = await AsyncStorage.getItem('admin_notification_settings');
        if (cached) {
          setGlobalSettings(JSON.parse(cached));
        }
      } catch (e) {
        console.error('خطأ في تحميل الإعدادات:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);

      await AsyncStorage.setItem('admin_notification_settings', JSON.stringify(globalSettings));

      try {
        const response = await fetch('http://localhost:8083/api/notification-settings/global', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(globalSettings),
        });

        if (response.ok) {
          Alert.alert('نجح', 'تم حفظ الإعدادات العامة بنجاح ✅');
        } else {
          Alert.alert('تم الحفظ محلياً', 'سيتم مزامنة الإعدادات عند الاتصال بالإنترنت');
        }
      } catch (error) {
        Alert.alert('تم الحفظ محلياً', 'سيتم مزامنة الإعدادات عند الاتصال بالإنترنت');
      }
    } catch (error) {
      Alert.alert('خطأ', 'فشل حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  const toggleSetting = (key: keyof GlobalSettings) => {
    setGlobalSettings(prev => ({
      ...prev,
      [key]: typeof prev[key] === 'boolean' ? !prev[key] : prev[key],
    }));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={styles.loadingText}>جاري تحميل الإعدادات...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Ionicons name="settings" size={40} color="#10B981" />
          <Text style={styles.headerTitle}>الإعدادات العامة للتنبيهات</Text>
          <Text style={styles.headerSubtitle}>
            إدارة إعدادات نظام التنبيهات للتطبيق
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="power" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>حالة النظام</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: globalSettings.notifications_enabled ? '#10B98120' : '#EF444420' }]}>
                <Ionicons
                  name={globalSettings.notifications_enabled ? 'checkmark-circle' : 'close-circle'}
                  size={24}
                  color={globalSettings.notifications_enabled ? '#10B981' : '#EF4444'}
                />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>تفعيل نظام التنبيهات</Text>
                <Text style={styles.itemDescription}>
                  {globalSettings.notifications_enabled ? 'النظام يعمل بشكل طبيعي' : 'النظام متوقف مؤقتاً'}
                </Text>
              </View>
            </View>
            <Switch
              value={globalSettings.notifications_enabled}
              onValueChange={() => toggleSetting('notifications_enabled')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="megaphone" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>قنوات التنبيه</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="phone-portrait" size={24} color="#3B82F6" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>إشعارات التطبيق (Push)</Text>
                <Text style={styles.itemDescription}>تنبيهات فورية داخل التطبيق</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.push_notifications}
              onValueChange={() => toggleSetting('push_notifications')}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name="mail" size={24} color="#8B5CF6" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>البريد الإلكتروني</Text>
                <Text style={styles.itemDescription}>إرسال تنبيهات عبر Email</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.email_notifications}
              onValueChange={() => toggleSetting('email_notifications')}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.settingItem, styles.lastItem]}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#F59E0B20' }]}>
                <Ionicons name="chatbubble" size={24} color="#F59E0B" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>الرسائل النصية (SMS)</Text>
                <Text style={styles.itemDescription}>إرسال تنبيهات عبر SMS</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.sms_notifications}
              onValueChange={() => toggleSetting('sms_notifications')}
              trackColor={{ false: '#E5E7EB', true: '#F59E0B' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="flash" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>الإرسال التلقائي</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#10B98120' }]}>
                <Ionicons name="fast-food" size={24} color="#10B981" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>تحديثات الطلبات</Text>
                <Text style={styles.itemDescription}>إرسال تلقائي عند تغيير حالة الطلب</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.auto_send_order_updates}
              onValueChange={() => toggleSetting('auto_send_order_updates')}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="calendar" size={24} color="#3B82F6" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>تذكير الاشتراكات</Text>
                <Text style={styles.itemDescription}>تذكير قبل انتهاء الاشتراك</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.auto_send_subscription_reminders}
              onValueChange={() => toggleSetting('auto_send_subscription_reminders')}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.settingItem, styles.lastItem]}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name="card" size={24} color="#8B5CF6" />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>تأكيدات الدفع</Text>
                <Text style={styles.itemDescription}>إرسال تلقائي عند إتمام الدفع</Text>
              </View>
            </View>
            <Switch
              value={globalSettings.auto_send_payment_confirmations}
              onValueChange={() => toggleSetting('auto_send_payment_confirmations')}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveSettings}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="save" size={24} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>حفظ الإعدادات</Text>
            </>
          )}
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
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Cairo_400Regular',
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
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 32,
  },
});

export default AdminNotificationSettingsScreen;
