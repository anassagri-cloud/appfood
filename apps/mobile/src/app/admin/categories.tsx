import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Switch,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory as deleteAPICategory,
  reorderCategories,
  type Category,
} from '../../services/categories';

const colorOptions = [
  { name: 'أخضر', value: '#22C55E' },
  { name: 'برتقالي', value: '#F97316' },
  { name: 'أحمر', value: '#EF4444' },
  { name: 'أزرق', value: '#3B82F6' },
  { name: 'وردي', value: '#EC4899' },
  { name: 'بنفسجي', value: '#8B5CF6' },
  { name: 'أصفر', value: '#F59E0B' },
  { name: 'سماوي', value: '#06B6D4' },
];

const iconOptions = ['🥗', '🍖', '🍲', '🥤', '🍓', '🍕', '🌮', '🍜', '🍱', '🥘', '🍛', '🥙', '🌯', '🥪', '🍝', '🍔'];

export default function CategoriesScreen() {
  const queryClient = useQueryClient();
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isLargeScreen = width >= 768;
  
  // Fetch categories from API
  const { data: categories = [], isLoading, error } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    icon: '🥗',
    color: '#22C55E',
    isActive: true,
  });

  // Create category mutation
  const createMutation = useMutation({
    mutationFn: (data: Omit<Category, 'id' | 'order'>) => createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      Alert.alert('نجاح', 'تم إضافة التصنيف بنجاح');
      setIsModalVisible(false);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message || 'فشل في إضافة التصنيف');
    },
  });

  // Update category mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number | string; updates: Partial<Omit<Category, 'id'>> }) =>
      updateCategory(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      Alert.alert('نجاح', 'تم تحديث التصنيف بنجاح');
      setIsModalVisible(false);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message || 'فشل في تحديث التصنيف');
    },
  });

  // Delete category mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number | string) => deleteAPICategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      Alert.alert('نجاح', 'تم حذف التصنيف');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message || 'فشل في حذف التصنيف');
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: (categories: { id: number | string; order: number }[]) => reorderCategories(categories),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message || 'فشل في تغيير الترتيب');
    },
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

  const handleSaveCategory = () => {
    if (!formData.name.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم التصنيف');
      return;
    }

    if (editingCategory) {
      // تحديث تصنيف موجود
      updateMutation.mutate({
        id: editingCategory.id,
        updates: formData,
      });
    } else {
      // إضافة تصنيف جديد
      createMutation.mutate(formData);
    }
  };

  const handleDeleteCategory = (id: number | string) => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذا التصنيف؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(id);
          },
        },
      ]
    );
  };

  const handleToggleActive = (id: number | string) => {
    const category = categories.find(cat => cat.id === id);
    if (category) {
      updateMutation.mutate({
        id,
        updates: { isActive: !category.isActive },
      });
    }
  };

  const moveCategory = (id: number | string, direction: 'up' | 'down') => {
    const index = categories.findIndex(cat => cat.id === id);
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

    // تحديث الترتيب
    const reorderedCategories = newCategories.map((cat, idx) => ({
      id: cat.id,
      order: idx + 1,
    }));

    reorderMutation.mutate(reorderedCategories);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل التصنيفات...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text style={styles.errorText}>فشل في تحميل التصنيفات</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => queryClient.invalidateQueries({ queryKey: ['categories'] })}
          >
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, isLargeScreen && styles.headerLarge]}>
        <View style={[styles.headerContent, isLargeScreen && styles.headerContentLarge]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>إدارة التصنيفات</Text>
          <TouchableOpacity onPress={handleAddCategory} style={styles.addButton}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsContainer, isLargeScreen && styles.statsContainerLarge]}>
        <View style={isLargeScreen ? styles.statsContentLarge : styles.statsContent}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{categories.length}</Text>
            <Text style={styles.statLabel}>إجمالي التصنيفات</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {categories.filter(cat => cat.isActive).length}
            </Text>
            <Text style={styles.statLabel}>نشط</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {categories.filter(cat => !cat.isActive).length}
            </Text>
            <Text style={styles.statLabel}>معطل</Text>
          </View>
        </View>
      </View>

      {/* Categories List */}
      <ScrollView 
        style={styles.listContainer} 
        contentContainerStyle={isLargeScreen && styles.listContentLarge}
        showsVerticalScrollIndicator={false}
      >
        <View style={isLargeScreen ? styles.categoriesGrid : styles.categoriesList}>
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
                {/* Move Up */}
                <TouchableOpacity
                  onPress={() => moveCategory(category.id, 'up')}
                  disabled={index === 0}
                  style={[
                    styles.actionButton,
                    index === 0 && styles.actionButtonDisabled,
                  ]}
                >
                  <Ionicons
                    name="arrow-up"
                    size={16}
                    color={index === 0 ? '#D1D5DB' : '#6B7280'}
                  />
                </TouchableOpacity>

                {/* Move Down */}
                <TouchableOpacity
                  onPress={() => moveCategory(category.id, 'down')}
                  disabled={index === categories.length - 1}
                  style={[
                    styles.actionButton,
                    index === categories.length - 1 && styles.actionButtonDisabled,
                  ]}
                >
                  <Ionicons
                    name="arrow-down"
                    size={16}
                    color={index === categories.length - 1 ? '#D1D5DB' : '#6B7280'}
                  />
                </TouchableOpacity>

                {/* Edit */}
                <TouchableOpacity
                  onPress={() => handleEditCategory(category)}
                  style={styles.actionButton}
                >
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </TouchableOpacity>

                {/* Toggle Active */}
                <Switch
                  value={category.isActive}
                  onValueChange={() => handleToggleActive(category.id)}
                  trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                  thumbColor={category.isActive ? '#22C55E' : '#F3F4F6'}
                />

                {/* Delete */}
                <TouchableOpacity
                  onPress={() => handleDeleteCategory(category.id)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCategory ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
              </Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Name Input */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>اسم التصنيف</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={text => setFormData(prev => ({ ...prev, name: text }))}
                  placeholder="مثال: السلطات الصحية"
                  placeholderTextColor="#9CA3AF"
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
                    trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                    thumbColor={formData.isActive ? '#22C55E' : '#F3F4F6'}
                  />
                </View>
                <Text style={styles.helperText}>
                  {formData.isActive
                    ? 'سيظهر هذا التصنيف للمستخدمين'
                    : 'لن يظهر هذا التصنيف للمستخدمين'}
                </Text>
              </View>
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveCategory} style={styles.saveButton}>
                <Text style={styles.saveButtonText}>
                  {editingCategory ? 'تحديث' : 'إضافة'}
                </Text>
              </TouchableOpacity>
            </View>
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
  headerContentLarge: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statsContainerLarge: {
    paddingHorizontal: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContent: {
    flexDirection: 'row',
    gap: 12,
  },
  statsContentLarge: {
    flexDirection: 'row',
    maxWidth: 1200,
    width: '100%',
    paddingHorizontal: 40,
    gap: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22C55E',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContentLarge: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 40,
  },
  categoriesList: {
    width: '100%',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    width: '100%',
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryCardLarge: {
    width: '48%',
    minWidth: 400,
    marginBottom: 20,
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
    gap: 8,
  },
  orderText: {
    fontSize: 12,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalBody: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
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
    backgroundColor: '#DEF7EC',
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
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#22C55E',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
