import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface NotificationTemplate {
  id: number;
  type: string;
  title_ar: string;
  body_ar: string;
  variables?: string;
}

interface User {
  id: string | number;
  name: string;
  email: string;
}

const SendNotificationsScreen = () => {
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Form state
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
  const [selectedUsers, setSelectedUsers] = useState<(string | number)[]>([]);
  const [scheduleType, setScheduleType] = useState<'immediate' | 'scheduled'>('immediate');
  const [scheduledDate, setScheduledDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customVariables, setCustomVariables] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load templates
      const templatesResponse = await fetch('http://localhost:8083/api/notification-templates');
      if (templatesResponse.ok) {
        const templatesData: any = await templatesResponse.json();
        setTemplates(templatesData.data || []);
      }

      // Load users
      const usersResponse = await fetch('http://localhost:8083/api/users/all');
      if (usersResponse.ok) {
        const usersData: any = await usersResponse.json();
        // API returns users in 'users' property, not 'data'
        const usersList = usersData.users || usersData.data || [];
        // Map to simple format with id, name, email
        const mappedUsers = usersList.map((u: any) => ({
          id: u.user_id || u.id,
          name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.name || 'مستخدم',
          email: u.email || 'لا يوجد بريد'
        }));
        setUsers(mappedUsers);
      }
    } catch (error) {
      console.error('خطأ في تحميل البيانات:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTemplate = () => {
    return templates.find(t => t.id === selectedTemplate);
  };

  const parseTemplateVariables = (): string[] => {
    const template = getSelectedTemplate();
    if (!template?.variables) return [];
    
    // Handle if variables is already an array
    if (Array.isArray(template.variables)) {
      return template.variables.filter(v => v && typeof v === 'string');
    }
    
    // Handle if variables is a string
    if (typeof template.variables === 'string') {
      return template.variables.split(',').map(v => v.trim()).filter(v => v.length > 0);
    }
    
    return [];
  };

  const toggleUserSelection = (userId: string | number) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    setSelectedUsers(users.map(u => u.id));
  };

  const deselectAllUsers = () => {
    setSelectedUsers([]);
  };

  const sendNotifications = async () => {
    if (!selectedTemplate) {
      Alert.alert('خطأ', 'يرجى اختيار قالب التنبيه');
      return;
    }

    if (targetType === 'specific' && selectedUsers.length === 0) {
      Alert.alert('خطأ', 'يرجى اختيار مستخدم واحد على الأقل');
      return;
    }

    const template = getSelectedTemplate();
    const variables = parseTemplateVariables();
    
    // Check if all required variables are filled
    const missingVariables = variables.filter(v => !customVariables[v]);
    if (missingVariables.length > 0) {
      Alert.alert('خطأ', `يرجى ملء جميع المتغيرات: ${missingVariables.join(', ')}`);
      return;
    }

    try {
      setSending(true);

      const targetUserIds = targetType === 'all' 
        ? users.map(u => u.id)
        : selectedUsers;

      const notificationData = {
        templateId: selectedTemplate,  // API expects camelCase
        userIds: targetUserIds,        // API expects camelCase
        variables: customVariables,
        scheduled_at: scheduleType === 'scheduled' ? scheduledDate.toISOString() : null,
      };

      const response = await fetch('http://localhost:8083/api/notifications/send-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notificationData),
      });

      if (response.ok) {
        const result: any = await response.json();
        Alert.alert(
          'نجح',
          scheduleType === 'immediate'
            ? `تم إرسال ${result.sent || 0} تنبيه بنجاح`
            : `تم جدولة ${result.sent || 0} تنبيه`
        );
        resetForm();
      } else {
        const errorData: any = await response.json();
        Alert.alert('خطأ', errorData.error || 'فشل إرسال التنبيهات');
      }
    } catch (error) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setTargetType('all');
    setSelectedUsers([]);
    setScheduleType('immediate');
    setScheduledDate(new Date());
    setCustomVariables({});
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
      </View>
    );
  }

  const variableKeys = parseTemplateVariables();
  const selectedUsersCount = targetType === 'all' ? users.length : selectedUsers.length;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="send" size={40} color="#10B981" />
          <Text style={styles.headerTitle}>إرسال تنبيهات</Text>
          <Text style={styles.headerSubtitle}>
            إرسال تنبيهات يدوية أو جدولتها للمستخدمين
          </Text>
        </View>

        {/* Step 1: Select Template */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepText}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>اختر قالب التنبيه</Text>
          </View>

          {templates.map(template => (
            <TouchableOpacity
              key={template.id}
              style={[
                styles.templateOption,
                selectedTemplate === template.id && styles.templateOptionSelected,
              ]}
              onPress={() => setSelectedTemplate(template.id)}
            >
              <View style={styles.radioButton}>
                {selectedTemplate === template.id && <View style={styles.radioButtonInner} />}
              </View>
              <View style={styles.templateOptionContent}>
                <View style={styles.templateOptionHeader}>
                  <Text style={styles.templateOptionTitle}>{template.title_ar}</Text>
                  <View style={styles.typeTag}>
                    <Text style={styles.typeText}>{template.type}</Text>
                  </View>
                </View>
                <Text style={styles.templateOptionBody} numberOfLines={2}>
                  {template.body_ar}
                </Text>
                {template.variables && (
                  <View style={styles.variablesTag}>
                    <Ionicons name="code-slash" size={12} color="#8B5CF6" />
                    <Text style={styles.variablesText}>{template.variables}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Step 2: Fill Variables */}
        {selectedTemplate && variableKeys.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepText}>2</Text>
              </View>
              <Text style={styles.sectionTitle}>املأ المتغيرات</Text>
            </View>

            {variableKeys.map(variable => (
              <View key={variable} style={styles.variableInput}>
                <Text style={styles.variableLabel}>{variable}</Text>
                <TextInput
                  style={styles.input}
                  value={customVariables[variable] || ''}
                  onChangeText={text =>
                    setCustomVariables(prev => ({ ...prev, [variable]: text }))
                  }
                  placeholder={`أدخل قيمة ${variable}`}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            ))}
          </View>
        )}

        {/* Step 3: Select Target Users */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepText}>{variableKeys.length > 0 ? '3' : '2'}</Text>
            </View>
            <Text style={styles.sectionTitle}>اختر المستخدمين</Text>
          </View>

          {/* Target Type */}
          <View style={styles.targetTypeContainer}>
            <TouchableOpacity
              style={[
                styles.targetTypeButton,
                targetType === 'all' && styles.targetTypeButtonActive,
              ]}
              onPress={() => setTargetType('all')}
            >
              <Ionicons
                name="people"
                size={20}
                color={targetType === 'all' ? '#10B981' : '#6B7280'}
              />
              <Text
                style={[
                  styles.targetTypeText,
                  targetType === 'all' && styles.targetTypeTextActive,
                ]}
              >
                جميع المستخدمين ({users.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.targetTypeButton,
                targetType === 'specific' && styles.targetTypeButtonActive,
              ]}
              onPress={() => setTargetType('specific')}
            >
              <Ionicons
                name="person"
                size={20}
                color={targetType === 'specific' ? '#10B981' : '#6B7280'}
              />
              <Text
                style={[
                  styles.targetTypeText,
                  targetType === 'specific' && styles.targetTypeTextActive,
                ]}
              >
                مستخدمين محددين
              </Text>
            </TouchableOpacity>
          </View>

          {/* User Selection (if specific) */}
          {targetType === 'specific' && (
            <>
              <View style={styles.selectionActions}>
                <TouchableOpacity style={styles.selectionAction} onPress={selectAllUsers}>
                  <Text style={styles.selectionActionText}>تحديد الكل</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.selectionAction} onPress={deselectAllUsers}>
                  <Text style={styles.selectionActionText}>إلغاء التحديد</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.usersList}>
                {users.map(user => (
                  <TouchableOpacity
                    key={user.id}
                    style={[
                      styles.userOption,
                      selectedUsers.includes(user.id) && styles.userOptionSelected,
                    ]}
                    onPress={() => toggleUserSelection(user.id)}
                  >
                    <View style={styles.checkbox}>
                      {selectedUsers.includes(user.id) && (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      )}
                    </View>
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{user.name}</Text>
                      <Text style={styles.userEmail}>{user.email}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Step 4: Schedule */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepText}>{variableKeys.length > 0 ? '4' : '3'}</Text>
            </View>
            <Text style={styles.sectionTitle}>توقيت الإرسال</Text>
          </View>

          <View style={styles.scheduleTypeContainer}>
            <TouchableOpacity
              style={[
                styles.scheduleTypeButton,
                scheduleType === 'immediate' && styles.scheduleTypeButtonActive,
              ]}
              onPress={() => setScheduleType('immediate')}
            >
              <Ionicons
                name="flash"
                size={20}
                color={scheduleType === 'immediate' ? '#10B981' : '#6B7280'}
              />
              <Text
                style={[
                  styles.scheduleTypeText,
                  scheduleType === 'immediate' && styles.scheduleTypeTextActive,
                ]}
              >
                إرسال فوري
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.scheduleTypeButton,
                scheduleType === 'scheduled' && styles.scheduleTypeButtonActive,
              ]}
              onPress={() => setScheduleType('scheduled')}
            >
              <Ionicons
                name="calendar"
                size={20}
                color={scheduleType === 'scheduled' ? '#10B981' : '#6B7280'}
              />
              <Text
                style={[
                  styles.scheduleTypeText,
                  scheduleType === 'scheduled' && styles.scheduleTypeTextActive,
                ]}
              >
                جدولة
              </Text>
            </TouchableOpacity>
          </View>

          {scheduleType === 'scheduled' && (
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => Alert.alert('تنبيه', 'يرجى تثبيت @react-native-community/datetimepicker لتفعيل هذه الميزة')}
            >
              <Ionicons name="time" size={20} color="#6B7280" />
              <Text style={styles.datePickerText}>
                {scheduledDate.toLocaleString('ar-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>
          )}

          {/* Commented DateTimePicker until installation
          {showDatePicker && (
            <DateTimePicker
              value={scheduledDate}
              mode="datetime"
              display="default"
              onChange={(_event: any, date?: Date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) setScheduledDate(date);
              }}
              minimumDate={new Date()}
            />
          )}
          */}
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryHeader}>
            <Ionicons name="information-circle" size={24} color="#3B82F6" />
            <Text style={styles.summaryTitle}>ملخص الإرسال</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>القالب:</Text>
            <Text style={styles.summaryValue}>
              {getSelectedTemplate()?.title_ar || 'لم يتم الاختيار'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>عدد المستخدمين:</Text>
            <Text style={styles.summaryValue}>{selectedUsersCount} مستخدم</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>التوقيت:</Text>
            <Text style={styles.summaryValue}>
              {scheduleType === 'immediate' ? 'فوري' : 'مجدول'}
            </Text>
          </View>
        </View>

        {/* Send Button */}
        <TouchableOpacity
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          onPress={sendNotifications}
          disabled={sending || !selectedTemplate}
        >
          {sending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="send" size={24} color="#FFFFFF" />
              <Text style={styles.sendButtonText}>
                {scheduleType === 'immediate' ? 'إرسال الآن' : 'جدولة الإرسال'}
              </Text>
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
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
  },
  templateOption: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    marginBottom: 12,
  },
  templateOptionSelected: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  templateOptionContent: {
    flex: 1,
  },
  templateOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  templateOptionTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    flex: 1,
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
  },
  typeText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#3B82F6',
  },
  templateOptionBody: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    lineHeight: 22,
  },
  variablesTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  variablesText: {
    fontSize: 12,
    fontFamily: 'Cairo_400Regular',
    color: '#8B5CF6',
  },
  variableInput: {
    marginBottom: 16,
  },
  variableLabel: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'Cairo_400Regular',
    color: '#111827',
  },
  targetTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  targetTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  targetTypeButtonActive: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  targetTypeText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  targetTypeTextActive: {
    color: '#10B981',
  },
  selectionActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  selectionAction: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  selectionActionText: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  usersList: {
    gap: 8,
  },
  userOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  userOptionSelected: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
  },
  userEmail: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginTop: 2,
  },
  scheduleTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  scheduleTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  scheduleTypeButtonActive: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  scheduleTypeText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  scheduleTypeTextActive: {
    color: '#10B981',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  datePickerText: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#111827',
  },
  summary: {
    backgroundColor: '#EFF6FF',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#1E40AF',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#3B82F6',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#1E40AF',
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 18,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 32,
  },
});

export default SendNotificationsScreen;
