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
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface NotificationTemplate {
  id: number;
  type: string;
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  action_url?: string;
  icon?: string;
  priority: 'low' | 'medium' | 'high';
  is_active: boolean;
  variables?: string;
}

const NotificationTemplatesScreen = () => {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    type: '',
    title_ar: '',
    title_en: '',
    body_ar: '',
    body_en: '',
    action_url: '',
    icon: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    is_active: true,
    variables: '',
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8083/api/notification-templates');
      
      if (response.ok) {
        const data: any = await response.json();
        setTemplates(data.data || []);
        await AsyncStorage.setItem('notification_templates', JSON.stringify(data.data || []));
      } else {
        // Load from cache
        const cached = await AsyncStorage.getItem('notification_templates');
        if (cached) {
          setTemplates(JSON.parse(cached));
        }
      }
    } catch (error) {
      console.log('تحميل من التخزين المحلي...');
      const cached = await AsyncStorage.getItem('notification_templates');
      if (cached) {
        setTemplates(JSON.parse(cached));
      }
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setFormData({
      type: '',
      title_ar: '',
      title_en: '',
      body_ar: '',
      body_en: '',
      action_url: '',
      icon: '',
      priority: 'medium',
      is_active: true,
      variables: '',
    });
    setModalVisible(true);
  };

  const openEditModal = (template: NotificationTemplate) => {
    setEditingTemplate(template);
    setFormData({
      type: template.type,
      title_ar: template.title_ar,
      title_en: template.title_en,
      body_ar: template.body_ar,
      body_en: template.body_en,
      action_url: template.action_url || '',
      icon: template.icon || '',
      priority: template.priority,
      is_active: template.is_active,
      variables: Array.isArray(template.variables) ? template.variables.join(', ') : (template.variables || ''),
    });
    setModalVisible(true);
  };

  const saveTemplate = async () => {
    if (!formData.type || !formData.title_ar || !formData.title_en || !formData.body_ar || !formData.body_en) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const url = editingTemplate
        ? `http://localhost:8083/api/notification-templates/${editingTemplate.id}`
        : 'http://localhost:8083/api/notification-templates';

      const method = editingTemplate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        Alert.alert('نجح', editingTemplate ? 'تم تحديث القالب' : 'تم إنشاء القالب');
        setModalVisible(false);
        loadTemplates();
      } else {
        Alert.alert('خطأ', 'فشل حفظ القالب');
      }
    } catch (error) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    }
  };

  const deleteTemplate = async (id: number) => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذا القالب؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`http://localhost:8083/api/notification-templates/${id}`, {
                method: 'DELETE',
              });

              if (response.ok) {
                Alert.alert('نجح', 'تم حذف القالب');
                loadTemplates();
              } else {
                Alert.alert('خطأ', 'فشل حذف القالب');
              }
            } catch (error) {
              Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
            }
          },
        },
      ]
    );
  };

  const toggleTemplateStatus = async (template: NotificationTemplate) => {
    try {
      const response = await fetch(`http://localhost:8083/api/notification-templates/${template.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...template, is_active: !template.is_active }),
      });

      if (response.ok) {
        loadTemplates();
      }
    } catch (error) {
      console.error('خطأ في تحديث الحالة');
    }
  };

  const filteredTemplates = templates.filter(
    t =>
      t.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title_ar.includes(searchQuery) ||
      t.title_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return 'عالية';
      case 'medium': return 'متوسطة';
      case 'low': return 'منخفضة';
      default: return priority;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={styles.loadingText}>جاري تحميل القوالب...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>قوالب التنبيهات</Text>
            <Text style={styles.headerSubtitle}>{templates.length} قالب</Text>
          </View>
          <TouchableOpacity style={styles.createButton} onPress={openCreateModal}>
            <Ionicons name="add-circle" size={24} color="#FFFFFF" />
            <Text style={styles.createButtonText}>إنشاء قالب</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="بحث في القوالب..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      {/* Templates List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {filteredTemplates.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>لا توجد قوالب</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={openCreateModal}>
              <Text style={styles.emptyButtonText}>إنشاء أول قالب</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredTemplates.map(template => (
            <View key={template.id} style={styles.templateCard}>
              <View style={styles.templateHeader}>
                <View style={styles.templateHeaderLeft}>
                  <View style={[styles.typeTag, { backgroundColor: getPriorityColor(template.priority) + '20' }]}>
                    <Text style={[styles.typeText, { color: getPriorityColor(template.priority) }]}>
                      {template.type}
                    </Text>
                  </View>
                  <View style={[styles.priorityTag, { backgroundColor: getPriorityColor(template.priority) + '20' }]}>
                    <Text style={[styles.priorityText, { color: getPriorityColor(template.priority) }]}>
                      {getPriorityLabel(template.priority)}
                    </Text>
                  </View>
                </View>
                <View style={styles.templateActions}>
                  <TouchableOpacity onPress={() => toggleTemplateStatus(template)}>
                    <Ionicons
                      name={template.is_active ? 'checkmark-circle' : 'close-circle'}
                      size={24}
                      color={template.is_active ? '#10B981' : '#9CA3AF'}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.templateContent}>
                <View style={styles.languageSection}>
                  <View style={styles.languageLabel}>
                    <Ionicons name="globe" size={16} color="#6B7280" />
                    <Text style={styles.languageText}>العربية</Text>
                  </View>
                  <Text style={styles.templateTitle}>{template.title_ar}</Text>
                  <Text style={styles.templateBody} numberOfLines={2}>
                    {template.body_ar}
                  </Text>
                </View>

                <View style={[styles.languageSection, styles.languageSectionBorder]}>
                  <View style={styles.languageLabel}>
                    <Ionicons name="globe" size={16} color="#6B7280" />
                    <Text style={styles.languageText}>English</Text>
                  </View>
                  <Text style={styles.templateTitle}>{template.title_en}</Text>
                  <Text style={styles.templateBody} numberOfLines={2}>
                    {template.body_en}
                  </Text>
                </View>

                {template.variables && (Array.isArray(template.variables) ? template.variables.length > 0 : template.variables) && (
                  <View style={styles.variablesSection}>
                    <Ionicons name="code-slash" size={16} color="#8B5CF6" />
                    <Text style={styles.variablesText}>
                      المتغيرات: {Array.isArray(template.variables) ? template.variables.join(', ') : template.variables}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.templateFooter}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => openEditModal(template)}
                >
                  <Ionicons name="pencil" size={18} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>تعديل</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteTemplate(template.id)}
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text style={[styles.actionButtonText, styles.deleteButtonText]}>حذف</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Create/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingTemplate ? 'تعديل القالب' : 'إنشاء قالب جديد'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Type */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>نوع التنبيه *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.type}
                  onChangeText={text => setFormData({ ...formData, type: text })}
                  placeholder="مثال: order, subscription, payment"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Arabic Title */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>العنوان (عربي) *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.title_ar}
                  onChangeText={text => setFormData({ ...formData, title_ar: text })}
                  placeholder="عنوان التنبيه بالعربية"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* English Title */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>العنوان (English) *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.title_en}
                  onChangeText={text => setFormData({ ...formData, title_en: text })}
                  placeholder="Notification Title in English"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Arabic Body */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>المحتوى (عربي) *</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={formData.body_ar}
                  onChangeText={text => setFormData({ ...formData, body_ar: text })}
                  placeholder="محتوى التنبيه بالعربية"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* English Body */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>المحتوى (English) *</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={formData.body_en}
                  onChangeText={text => setFormData({ ...formData, body_en: text })}
                  placeholder="Notification Body in English"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Variables */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>المتغيرات</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.variables}
                  onChangeText={text => setFormData({ ...formData, variables: text })}
                  placeholder="مثال: user_name, order_id, amount"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.formHint}>
                  المتغيرات المفصولة بفواصل يمكن استخدامها في المحتوى
                </Text>
              </View>

              {/* Priority */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>الأولوية</Text>
                <View style={styles.priorityButtons}>
                  {['low', 'medium', 'high'].map(priority => (
                    <TouchableOpacity
                      key={priority}
                      style={[
                        styles.priorityButton,
                        formData.priority === priority && styles.priorityButtonActive,
                        { borderColor: getPriorityColor(priority) },
                      ]}
                      onPress={() => setFormData({ ...formData, priority: priority as any })}
                    >
                      <Text
                        style={[
                          styles.priorityButtonText,
                          formData.priority === priority && { color: getPriorityColor(priority) },
                        ]}
                      >
                        {getPriorityLabel(priority)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Icon */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>أيقونة (اختياري)</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.icon}
                  onChangeText={text => setFormData({ ...formData, icon: text })}
                  placeholder="مثال: notifications, gift, card"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Action URL */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>رابط الإجراء (اختياري)</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.action_url}
                  onChangeText={text => setFormData({ ...formData, action_url: text })}
                  placeholder="/orders/123"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity style={styles.saveButton} onPress={saveTemplate}>
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {editingTemplate ? 'حفظ التغييرات' : 'إنشاء القالب'}
                </Text>
              </TouchableOpacity>

              <View style={styles.bottomSpacing} />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    marginTop: 2,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  createButtonText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Cairo_400Regular',
    color: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  templateCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
  },
  templateHeaderLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  typeTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
  },
  priorityTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
  },
  templateActions: {
    flexDirection: 'row',
    gap: 12,
  },
  templateContent: {
    padding: 16,
  },
  languageSection: {
    marginBottom: 16,
  },
  languageSectionBorder: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  languageLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  languageText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  templateTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
    marginBottom: 6,
  },
  templateBody: {
    fontSize: 14,
    fontFamily: 'Cairo_400Regular',
    color: '#6B7280',
    lineHeight: 22,
  },
  variablesSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 8,
  },
  variablesText: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#8B5CF6',
  },
  templateFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  actionButtonText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#3B82F6',
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
  },
  deleteButtonText: {
    color: '#EF4444',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'Cairo_600SemiBold',
    color: '#9CA3AF',
    marginTop: 16,
  },
  emptyButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#10B981',
    borderRadius: 10,
  },
  emptyButtonText: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Cairo_700Bold',
    color: '#111827',
  },
  modalScroll: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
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
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  formHint: {
    fontSize: 12,
    fontFamily: 'Cairo_400Regular',
    color: '#9CA3AF',
    marginTop: 6,
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  priorityButtonActive: {
    backgroundColor: '#F9FAFB',
  },
  priorityButtonText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#6B7280',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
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

export default NotificationTemplatesScreen;
