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

interface NotificationPreference {
  type: string;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  enabled: boolean;
}

interface ChannelPreference {
  channel: 'push' | 'email' | 'sms';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  enabled: boolean;
}

const NotificationSettingsScreen = () => {
  const userId = 'user123'; // TODO: Get from auth context
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Notification Types
  const [notificationTypes, setNotificationTypes] = useState<NotificationPreference[]>([
    {
      type: 'order',
      label: 'تنبيهات الطلبات',
      description: 'تحديثات حالة الطلب والتوصيل',
      icon: 'fast-food',
      enabled: true,
    },
    {
      type: 'subscription',
      label: 'تنبيهات الاشتراك',
      description: 'التجديد والتفعيل والإلغاء',
      icon: 'calendar',
      enabled: true,
    },
    {
      type: 'payment',
      label: 'تنبيهات الدفع',
      description: 'فواتير ومدفوعات وإيصالات',
      icon: 'card',
      enabled: true,
    },
    {
      type: 'menu',
      label: 'قائمة جديدة',
      description: 'وجبات وقوائم أسبوعية جديدة',
      icon: 'restaurant',
      enabled: false,
    },
    {
      type: 'promotion',
      label: 'العروض الترويجية',
      description: 'خصومات وعروض خاصة',
      icon: 'pricetag',
      enabled: false,
    },
    {
      type: 'reminder',
      label: 'التذكيرات',
      description: 'تذكيرات الاشتراك والتسليم',
      icon: 'notifications',
      enabled: true,
    },
  ]);

  // Channels
  const [channels, setChannels] = useState<ChannelPreference[]>([
    {
      channel: 'push',
      label: 'إشعارات التطبيق',
      icon: 'phone-portrait',
      enabled: true,
    },
    {
      channel: 'email',
      label: 'البريد الإلكتروني',
      icon: 'mail',
      enabled: true,
    },
    {
      channel: 'sms',
      label: 'الرسائل النصية',
      icon: 'chatbubble',
      enabled: false,
    },
  ]);

  // Do Not Disturb
  const [doNotDisturb, setDoNotDisturb] = useState({
    enabled: false,
    startTime: '22:00',
    endTime: '08:00',
  });

  // Load settings from backend
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Try to load from backend
      const response = await fetch(`http://localhost:8083/api/notification-settings/${userId}`);
      
      if (response.ok) {
        const data: any = await response.json();
        if (data.success && data.data) {
          applySettings(data.data);
        }
      } else {
        // Load from AsyncStorage as fallback
        const saved = await AsyncStorage.getItem('notification_settings');
        if (saved) {
          applySettings(JSON.parse(saved));
        }
      }
    } catch (error) {
      console.log('تحميل الإعدادات من التخزين المحلي...');
      try {
        const saved = await AsyncStorage.getItem('notification_settings');
        if (saved) {
          applySettings(JSON.parse(saved));
        }
      } catch (e) {
        console.error('خطأ في تحميل الإعدادات:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  const applySettings = (settings: any) => {
    if (settings.enabled_types) {
      setNotificationTypes(prev =>
        prev.map(type => ({
          ...type,
          enabled: settings.enabled_types.includes(type.type),
        }))
      );
    }

    if (settings.preferred_channels) {
      setChannels(prev =>
        prev.map(ch => ({
          ...ch,
          enabled: settings.preferred_channels.includes(ch.channel),
        }))
      );
    }

    if (settings.do_not_disturb_start && settings.do_not_disturb_end) {
      setDoNotDisturb({
        enabled: true,
        startTime: settings.do_not_disturb_start,
        endTime: settings.do_not_disturb_end,
      });
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);

      const settings = {
        user_id: userId,
        enabled_types: notificationTypes
          .filter(t => t.enabled)
          .map(t => t.type),
        preferred_channels: channels
          .filter(c => c.enabled)
          .map(c => c.channel),
        do_not_disturb_start: doNotDisturb.enabled ? doNotDisturb.startTime : null,
        do_not_disturb_end: doNotDisturb.enabled ? doNotDisturb.endTime : null,
      };

      // Save to AsyncStorage first
      await AsyncStorage.setItem('notification_settings', JSON.stringify(settings));

      // Try to save to backend
      try {
        const response = await fetch('http://localhost:8083/api/notification-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(settings),
        });

        if (response.ok) {
          Alert.alert('نجح', 'تم حفظ الإعدادات بنجاح ✅');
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

  const toggleNotificationType = (type: string) => {
    setNotificationTypes(prev =>
      prev.map(t =>
        t.type === type ? { ...t, enabled: !t.enabled } : t
      )
    );
  };

  const toggleChannel = (channel: string) => {
    setChannels(prev =>
      prev.map(c =>
        c.channel === channel ? { ...c, enabled: !c.enabled } : c
      )
    );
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
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="settings" size={40} color="#10B981" />
          <Text style={styles.headerTitle}>إعدادات التنبيهات</Text>
          <Text style={styles.headerSubtitle}>
            تحكم في التنبيهات التي تريد تلقيها
          </Text>
        </View>

        {/* Notification Types Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="list" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>أنواع التنبيهات</Text>
          </View>

          {notificationTypes.map((item, index) => (
            <View
              key={item.type}
              style={[
                styles.settingItem,
                index === notificationTypes.length - 1 && styles.lastItem,
              ]}
            >
              <View style={styles.itemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: item.enabled ? '#10B98120' : '#F3F4F6' }]}>
                  <Ionicons
                    name={item.icon}
                    size={24}
                    color={item.enabled ? '#10B981' : '#9CA3AF'}
                  />
                </View>
                <View style={styles.itemText}>
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                </View>
              </View>
              <Switch
                value={item.enabled}
                onValueChange={() => toggleNotificationType(item.type)}
                trackColor={{ false: '#E5E7EB', true: '#10B981' }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        {/* Channels Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="megaphone" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>قنوات التنبيه المفضلة</Text>
          </View>

          {channels.map((item, index) => (
            <View
              key={item.channel}
              style={[
                styles.settingItem,
                index === channels.length - 1 && styles.lastItem,
              ]}
            >
              <View style={styles.itemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: item.enabled ? '#3B82F620' : '#F3F4F6' }]}>
                  <Ionicons
                    name={item.icon}
                    size={24}
                    color={item.enabled ? '#3B82F6' : '#9CA3AF'}
                  />
                </View>
                <Text style={styles.itemLabel}>{item.label}</Text>
              </View>
              <Switch
                value={item.enabled}
                onValueChange={() => toggleChannel(item.channel)}
                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        {/* Do Not Disturb Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="moon" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>وضع عدم الإزعاج</Text>
          </View>

          <View style={[styles.settingItem, styles.lastItem]}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: doNotDisturb.enabled ? '#8B5CF620' : '#F3F4F6' }]}>
                <Ionicons
                  name="moon"
                  size={24}
                  color={doNotDisturb.enabled ? '#8B5CF6' : '#9CA3AF'}
                />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemLabel}>تفعيل وضع عدم الإزعاج</Text>
                <Text style={styles.itemDescription}>
                  {doNotDisturb.enabled
                    ? `من ${doNotDisturb.startTime} إلى ${doNotDisturb.endTime}`
                    : 'لن تتلقى تنبيهات خلال الفترة المحددة'}
                </Text>
              </View>
            </View>
            <Switch
              value={doNotDisturb.enabled}
              onValueChange={(value) => setDoNotDisturb(prev => ({ ...prev, enabled: value }))}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={20} color="#3B82F6" />
          <Text style={styles.infoText}>
            يتم حفظ إعداداتك تلقائياً ومزامنتها عبر جميع أجهزتك
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveSettings}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EFF6FF',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#1E40AF',
    lineHeight: 20,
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

export default NotificationSettingsScreen;
