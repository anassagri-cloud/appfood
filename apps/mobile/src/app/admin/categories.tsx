import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Switch,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  createCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from '../../services/categories';
import { useCategories } from '../../contexts/CategoriesContext';

const { width } = Dimensions.get('window');
const isLargeScreen = width >= 768;

const iconOptions = ['🥗', '🍖', '🍲', '🥤', '🍰', '🍕', '🍔', '🌮', '🍜', '🍝', '🍱', '🍛', '🍤', '🥙', '🥘', '🫕'];
const colorOptions = [
  { name: 'أخضر', value: '#22C55E' },
  { name: 'أحمر', value: '#EF4444' },
  { name: 'أزرق', value: '#3B82F6' },
  { name: 'برتقالي', value: '#F59E0B' },
  { name: 'وردي', value: '#EC4899' },
  { name: 'بنفسجي', value: '#8B5CF6' },
  { name: 'سماوي', value: '#06B6D4' },
  { name: 'رمادي', value: '#6B7280' },
];

export default function CategoriesManagement() {
  const {
    categories,
    isLoading,
    addCategory,
    updateCategoryInContext,
    removeCategoryFromContext,
    reorderCategories,
  } = useCategories();
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    icon: '🥗',
    color: '#22C55E',
    isActive: true,
  });

  const handleAddCategory = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      icon: '🥗',
      color: '#22C55E',
      isActive: true,
    });
    setIsModalVisible(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
      isActive: category.isActive,
    });
    setIsModalVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!formData.name.trim()) {
      Alert.alert('تنبيه', 'يرجى إدخال اسم التصنيف');
      return;
    }

    try {
      if (editingCategory) {
        // تعديل تصنيف موجود
        await updateCategory(editingCategory.id, formData);
        updateCategoryInContext(editingCategory.id, formData);
        Alert.alert('نجح', 'تم تعديل التصنيف بنجاح');
      } else {
        // إضافة تصنيف جديد
        const newCategory = await createCategory(formData);
        addCategory(newCategory);
        Alert.alert('نجح', 'تم إضافة التصنيف بنجاح');
      }
      
      setIsModalVisible(false);
      setFormData({ name: '', icon: '🥗', color: '#22C55E', isActive: true });
    } catch (error) {
      console.error('خطأ في حفظ التصنيف:', error);
      Alert.alert('خطأ', 'فشل في حفظ التصنيف');
    }
  };

  const handleDeleteCategory = (category: Category) => {
    Alert.alert(
      'تأكيد الحذف',
      `هل أنت متأكد من حذف "${category.name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(category.id);
              removeCategoryFromContext(category.id);
              Alert.alert('نجح', 'تم حذف التصنيف بنجاح');
            } catch (error) {
              console.error('خطأ في حذف التصنيف:', error);
              Alert.alert('خطأ', 'فشل في حذف التصنيف');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (category: Category) => {
    try {
      await updateCategory(category.id, { isActive: !category.isActive });
      updateCategoryInContext(category.id, { isActive: !category.isActive });
    } catch (error) {
      console.error('خطأ في تحديث حالة التصنيف:', error);
      Alert.alert('خطأ', 'فشل في تحديث حالة التصنيف');
    }
  };

  const moveCategory = (category: Category, direction: 'up' | 'down') => {
    const index = categories.findIndex(cat => cat.id === category.id);
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === categories.length - 1)
    ) {
      return;
    }

    const newCategories = [...categories];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newCategories[index], newCategories[targetIndex]] = [
      newCategories[targetIndex],
      newCategories[index],
    ];

    newCategories.forEach((cat, idx) => {
      cat.order = idx + 1;
    });

    reorderCategories(newCategories);
  };

  const stats = {
    total: categories.length,
    active: categories.filter(c => c.isActive).length,
    inactive: categories.filter(c => !c.isActive).length,
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل التصنيفات...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, isLargeScreen && styles.headerLarge]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>إدارة التصنيفات</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddCategory}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
            <Text style={styles.addButtonText}>إضافة</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
          <Ionicons name="apps" size={24} color="#3B82F6" />
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>إجمالي</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
          <Ionicons name="checkmark-circle" size={24} color="#22C55E" />
          <Text style={styles.statValue}>{stats.active}</Text>
          <Text style={styles.statLabel}>نشط</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEF2F2' }]}>
          <Ionicons name="close-circle" size={24} color="#EF4444" />
          <Text style={styles.statValue}>{stats.inactive}</Text>
          <Text style={styles.statLabel}>معطل</Text>
        </View>
      </View>

      {/* Categories List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {categories.map((category, index) => (
          <View 
            key={category.id} 
            style={[
              styles.categoryCard,
              isLargeScreen && styles.categoryCardLarge
            ]}
          >
            <View style={styles.categoryMain}>
              {/* Icon & Info */}
              <View style={styles.categoryLeft}>
                <View
                  style={[
                    styles.categoryIconContainer,
                    { backgroundColor: category.color + '20' },
                  ]}
                >
                  <Text style={styles.categoryIcon}>{category.icon}</Text>
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <View style={styles.categoryMeta}>
                    <Text style={styles.orderText}>الترتيب: {category.order}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: category.isActive ? '#DEF7EC' : '#FEE2E2',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: category.isActive ? '#03543F' : '#991B1B' },
                        ]}
                      >
                        {category.isActive ? 'نشط' : 'معطل'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.categoryActions}>
                {index > 0 && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => moveCategory(category, 'up')}
                  >
                    <Ionicons name="arrow-up" size={18} color="#6B7280" />
                  </TouchableOpacity>
                )}
                {index < categories.length - 1 && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => moveCategory(category, 'down')}
                  >
                    <Ionicons name="arrow-down" size={18} color="#6B7280" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEditCategory(category)}
                >
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleToggleStatus(category)}
                >
                  <Ionicons
                    name={category.isActive ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={category.isActive ? '#EF4444' : '#22C55E'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDeleteCategory(category)}
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {categories.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>لا توجد تصنيفات</Text>
            <Text style={styles.emptySubtitle}>
              اضغط على زر "إضافة" لإنشاء تصنيف جديد
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLargeScreen && styles.modalContentLarge]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCategory ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Name Input */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>اسم التصنيف</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: السلطات"
                  placeholderTextColor="#9CA3AF"
                  value={formData.name}
                  onChangeText={(text) =>
                    setFormData(prev => ({ ...prev, name: text }))
                  }
                  textAlign="right"
                />
              </View>

              {/* Icon Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>اختر الأيقونة</Text>
                <View style={styles.iconGrid}>
                  {iconOptions.map(icon => (
                    <TouchableOpacity
                      key={icon}
                      onPress={() => setFormData(prev => ({ ...prev, icon }))}
                      style={[
                        styles.iconOption,
                        formData.icon === icon && styles.iconOptionSelected,
                      ]}
                    >
                      <Text style={styles.iconOptionText}>{icon}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Color Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>اختر اللون</Text>
                <View style={styles.colorGrid}>
                  {colorOptions.map(color => (
                    <TouchableOpacity
                      key={color.value}
                      onPress={() => setFormData(prev => ({ ...prev, color: color.value }))}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color.value },
                        formData.color === color.value && styles.colorOptionSelected,
                      ]}
                    >
                      {formData.color === color.value && (
                        <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Active Status */}
              <View style={styles.formGroup}>
                <View style={styles.switchRow}>
                  <Text style={styles.label}>تفعيل التصنيف</Text>
                  <Switch
                    value={formData.isActive}
                    onValueChange={value =>
                      setFormData(prev => ({ ...prev, isActive: value }))
                    }
                    trackColor={{ false: '#D1D5DB', true: '#22C55E' }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveCategory}
              >
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {editingCategory ? 'حفظ التعديلات' : 'إضافة التصنيف'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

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
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#22C55E',
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLarge: {
    paddingHorizontal: 0,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22C55E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  scrollView: {
    flex: 1,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryCardLarge: {
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  categoryMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  categoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  orderText: {
    fontSize: 12,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 24,
  },
  modalContentLarge: {
    maxWidth: 500,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconOptionSelected: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  iconOptionText: {
    fontSize: 24,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#111827',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#22C55E',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
