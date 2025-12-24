import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsersUrl } from '../../config/api';

const users = [
  {
    id: '1',
    name: 'أحمد محمد',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    subscription: 'الخطة المميزة',
    status: 'نشط',
    joinDate: '2024-01-15',
    totalOrders: 24,
    totalSpent: 1250,
    avatar: '👨‍💼',
  },
  {
    id: '2',
    name: 'فاطمة أحمد',
    email: 'fatima@example.com',
    phone: '+966501234568',
    subscription: 'الخطة الأساسية',
    status: 'نشط',
    joinDate: '2024-01-20',
    totalOrders: 12,
    totalSpent: 650,
    avatar: '👩‍💼',
  },
  {
    id: '3',
    name: 'محمد علي',
    email: 'mohammed@example.com',
    phone: '+966501234569',
    subscription: 'خطة العائلة',
    status: 'معلق',
    joinDate: '2024-01-10',
    totalOrders: 8,
    totalSpent: 420,
    avatar: '👨‍👩‍👧‍👦',
  },
  {
    id: '4',
    name: 'نورا السعد',
    email: 'nora@example.com',
    phone: '+966501234570',
    subscription: 'الخطة المميزة',
    status: 'نشط',
    joinDate: '2024-01-25',
    totalOrders: 18,
    totalSpent: 980,
    avatar: '👩‍🍳',
  },
  {
    id: '5',
    name: 'خالد الرشيد',
    email: 'khalid@example.com',
    phone: '+966501234571',
    subscription: 'بدون اشتراك',
    status: 'غير نشط',
    joinDate: '2024-01-05',
    totalOrders: 3,
    totalSpent: 150,
    avatar: '👨‍💻',
  },
];

export default function UsersManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showOptionsMenu, setShowOptionsMenu] = useState<string | null>(null);
  const [showUserDetails, setShowUserDetails] = useState<any>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  
  // Form state for new user
  const [newUser, setNewUser] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    phone: '',
    gender: 'male' as 'male' | 'female',
    date_of_birth: '',
    address: '',
    city: '',
    postal_code: '',
    preferences: {
      dietary_restrictions: [] as string[],
      allergies: [] as string[],
      favorite_cuisines: [] as string[],
    },
    notifications: {
      email: true,
      sms: true,
      push: true,
    },
    role: 'customer' as 'customer' | 'admin',
  });

  const [formErrors, setFormErrors] = useState<any>({});
  
  // Fetch all users
  const { data: usersData, isLoading, refetch } = useQuery({
    queryKey: ['admin-users', selectedFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedFilter !== 'all') params.append('status', selectedFilter);
      if (searchQuery) params.append('search', searchQuery);
      
      const response = await fetch(`${getUsersUrl()}/all?${params}`);
      if (!response.ok) throw new Error('Failed to fetch users');
      return response.json();
    },
  });

  const users: any[] = (usersData as any)?.users || [];

  // Suspend/Activate user
  const suspendMutation = useMutation({
    mutationFn: async ({ user_id, is_suspended }: { user_id: string; is_suspended: boolean }) => {
      const response = await fetch(`${getUsersUrl()}/${user_id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_suspended, reason: 'إجراء من لوحة التحكم' }),
      });
      if (!response.ok) throw new Error('Failed to update user status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowOptionsMenu(null);
      Alert.alert('نجح', 'تم تحديث حالة المستخدم');
    },
  });

  // Delete user
  const deleteMutation = useMutation({
    mutationFn: async (user_id: string) => {
      const response = await fetch(`${getUsersUrl()}/${user_id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete user');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowOptionsMenu(null);
      Alert.alert('نجح', 'تم حذف المستخدم');
    },
  });

  // Create new user
  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      try {
        const response = await fetch(getUsersUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData),
        });
        
        const contentType = response.headers.get('content-type');
        
        if (!response.ok) {
          // Try to parse error response
          if (contentType && contentType.includes('application/json')) {
            const error: any = await response.json();
            throw new Error(error.error || error.message || 'فشل في إضافة المستخدم');
          } else {
            const text = await response.text();
            throw new Error(text || `خطأ في الخادم: ${response.status}`);
          }
        }
        
        // Parse success response
        if (contentType && contentType.includes('application/json')) {
          return response.json();
        } else {
          const text = await response.text();
          console.log('Response text:', text);
          return { success: true, message: text };
        }
      } catch (error: any) {
        console.error('Create user error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowAddUserModal(false);
      resetForm();
      Alert.alert('نجح', 'تم إضافة المستخدم بنجاح');
    },
    onError: (error: any) => {
      console.error('Mutation error:', error);
      Alert.alert('خطأ', error.message || 'فشل في إضافة المستخدم');
    },
  });

  const resetForm = () => {
    setNewUser({
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      phone: '',
      gender: 'male',
      date_of_birth: '',
      address: '',
      city: '',
      postal_code: '',
      preferences: {
        dietary_restrictions: [],
        allergies: [],
        favorite_cuisines: [],
      },
      notifications: {
        email: true,
        sms: true,
        push: true,
      },
      role: 'customer',
    });
    setFormErrors({});
  };

  const validateForm = () => {
    const errors: any = {};
    
    if (!newUser.first_name.trim()) errors.first_name = 'الاسم الأول مطلوب';
    if (!newUser.last_name.trim()) errors.last_name = 'الاسم الأخير مطلوب';
    if (!newUser.email.trim()) {
      errors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(newUser.email)) {
      errors.email = 'البريد الإلكتروني غير صالح';
    }
    if (!newUser.password || newUser.password.length < 6) {
      errors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    if (!newUser.phone.trim()) {
      errors.phone = 'رقم الهاتف مطلوب';
    } else if (!/^(\+966|00966|0)?5\d{8}$/.test(newUser.phone.replace(/\s/g, ''))) {
      errors.phone = 'رقم الهاتف غير صالح';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = () => {
    if (!validateForm()) {
      Alert.alert('خطأ', 'الرجاء تصحيح الأخطاء في النموذج');
      return;
    }
    
    // Generate user_id
    const user_id = `user_${Date.now()}`;
    const userDataWithId = {
      ...newUser,
      user_id,
      created_at: new Date().toISOString(),
    };
    
    createUserMutation.mutate(userDataWithId);
  };

  const togglePreference = (type: 'dietary_restrictions' | 'allergies' | 'favorite_cuisines', value: string) => {
    setNewUser(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [type]: prev.preferences[type].includes(value)
          ? prev.preferences[type].filter(item => item !== value)
          : [...prev.preferences[type], value],
      },
    }));
  };

  // Fetch user details
  const fetchUserDetails = async (user_id: string) => {
    try {
      const response = await fetch(`${getUsersUrl()}/${user_id}/details`);
      if (!response.ok) throw new Error('Failed to fetch user details');
      const data = await response.json();
      setShowUserDetails(data);
    } catch (error) {
      Alert.alert('خطأ', 'فشل في جلب تفاصيل المستخدم');
    }
  };

  const filters = [
    { id: 'all', name: 'الكل', count: users.length },
    { id: 'active', name: 'نشط', count: users.filter((u: any) => u.status === 'active').length },
    { id: 'suspended', name: 'معلق', count: users.filter((u: any) => u.status === 'suspended').length },
    { id: 'inactive', name: 'غير نشط', count: users.filter((u: any) => u.status === 'inactive').length },
  ];

  const getStatusColor = (status: any) => {
    switch (status) {
      case 'active': return '#22C55E';
      case 'suspended': return '#F59E0B';
      case 'inactive': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: any) => {
    switch (status) {
      case 'active': return 'نشط';
      case 'suspended': return 'معلق';
      case 'inactive': return 'غير نشط';
      default: return 'غير معروف';
    }
  };

  const getSubscriptionColor = (subscription: any) => {
    switch (subscription) {
      case 'الخطة المميزة': return '#8B5CF6';
      case 'الخطة الأساسية': return '#3B82F6';
      case 'خطة العائلة': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const renderUser = ({ item }: any) => (
    <TouchableOpacity style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userAvatar}>
            {item.avatar || (item.gender === 'male' ? '👨' : '👩')}
          </Text>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>
              {item.first_name} {item.last_name}
            </Text>
            <Text style={styles.userEmail}>{item.email}</Text>
            <Text style={styles.userPhone}>{item.phone}</Text>
          </View>
        </View>
        <View style={styles.userActionsTop}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
          <TouchableOpacity 
            style={styles.moreButton}
            onPress={() => setShowOptionsMenu(showOptionsMenu === item.user_id ? null : item.user_id)}
          >
            <Ionicons name="ellipsis-vertical" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Options Menu */}
      {showOptionsMenu === item.user_id && (
        <View style={styles.optionsMenu}>
          <TouchableOpacity 
            style={styles.optionItem}
            onPress={() => {
              fetchUserDetails(item.user_id);
              setShowOptionsMenu(null);
            }}
          >
            <Ionicons name="eye" size={18} color="#3B82F6" />
            <Text style={styles.optionText}>عرض التفاصيل</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.optionItem}
            onPress={() => {
              setShowOptionsMenu(null);
              Alert.alert('تعديل', 'قريباً...');
            }}
          >
            <Ionicons name="create" size={18} color="#10B981" />
            <Text style={styles.optionText}>تعديل المعلومات</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.optionItem}
            onPress={() => {
              const newStatus = item.status === 'active';
              Alert.alert(
                newStatus ? 'تعليق المستخدم' : 'تفعيل المستخدم',
                newStatus 
                  ? 'هل تريد تعليق هذا المستخدم؟' 
                  : 'هل تريد تفعيل هذا المستخدم؟',
                [
                  { text: 'إلغاء', style: 'cancel' },
                  {
                    text: 'تأكيد',
                    onPress: () => suspendMutation.mutate({
                      user_id: item.user_id,
                      is_suspended: newStatus
                    })
                  }
                ]
              );
            }}
          >
            <Ionicons 
              name={item.status === 'active' ? 'ban' : 'checkmark-circle'} 
              size={18} 
              color={item.status === 'active' ? '#F59E0B' : '#22C55E'} 
            />
            <Text style={styles.optionText}>
              {item.status === 'active' ? 'تعليق الحساب' : 'تفعيل الحساب'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.optionItem, styles.dangerOption]}
            onPress={() => {
              Alert.alert(
                'حذف المستخدم',
                'هل أنت متأكد من حذف هذا المستخدم؟ سيتم إلغاء جميع اشتراكاته.',
                [
                  { text: 'إلغاء', style: 'cancel' },
                  {
                    text: 'حذف',
                    style: 'destructive',
                    onPress: () => deleteMutation.mutate(item.user_id)
                  }
                ]
              );
            }}
          >
            <Ionicons name="trash" size={18} color="#EF4444" />
            <Text style={[styles.optionText, styles.dangerText]}>حذف المستخدم</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.userStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>الاشتراك</Text>
          <View style={[styles.subscriptionBadge, { backgroundColor: getSubscriptionColor(item.subscription) }]}>
            <Text style={styles.subscriptionText}>{item.subscription}</Text>
          </View>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>عدد الطلبات</Text>
          <Text style={styles.statValue}>{item.totalOrders || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>إجمالي الإنفاق</Text>
          <Text style={styles.statValue}>{item.totalSpent || 0} ريال</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>عدد الاشتراكات</Text>
          <Text style={styles.statValue}>{item.subscriptionsCount || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>عدد المدفوعات</Text>
          <Text style={styles.statValue}>{item.paymentsCount || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>تاريخ الانضمام</Text>
          <Text style={styles.statValue}>
            {new Date(item.created_at).toLocaleDateString('ar-SA')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إدارة المستخدمين</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddUserModal(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="البحث عن المستخدمين..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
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
              selectedFilter === filter.id && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === filter.id && styles.selectedFilterText,
              ]}
            >
              {filter.name}
            </Text>
            <View style={[
              styles.filterCount,
              selectedFilter === filter.id && styles.selectedFilterCount,
            ]}>
              <Text style={[
                styles.filterCountText,
                selectedFilter === filter.id && styles.selectedFilterCountText,
              ]}>
                {filter.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Users List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل المستخدمين...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUser}
          keyExtractor={(item) => item.user_id}
          contentContainerStyle={styles.usersList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>لا توجد نتائج</Text>
              <Text style={styles.emptyStateSubtitle}>
                لم يتم العثور على مستخدمين يطابقون معايير البحث
              </Text>
            </View>
          }
        />
      )}

      {/* User Details Modal */}
      <Modal
        visible={!!showUserDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUserDetails(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>تفاصيل المستخدم</Text>
              <TouchableOpacity onPress={() => setShowUserDetails(null)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {showUserDetails && (
              <ScrollView style={styles.modalBody}>
                {/* User Info */}
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>المعلومات الأساسية</Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>الاسم:</Text>
                    <Text style={styles.detailValue}>
                      {showUserDetails.user.first_name} {showUserDetails.user.last_name}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>البريد:</Text>
                    <Text style={styles.detailValue}>{showUserDetails.user.email}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>الهاتف:</Text>
                    <Text style={styles.detailValue}>{showUserDetails.user.phone}</Text>
                  </View>
                </View>

                {/* Stats */}
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>الإحصائيات</Text>
                  <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardValue}>{showUserDetails.user.stats.totalOrders}</Text>
                      <Text style={styles.statCardLabel}>إجمالي الطلبات</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardValue}>{showUserDetails.user.stats.totalSpent} ر.س</Text>
                      <Text style={styles.statCardLabel}>إجمالي الإنفاق</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardValue}>{showUserDetails.subscriptions.length}</Text>
                      <Text style={styles.statCardLabel}>الاشتراكات</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardValue}>{showUserDetails.payments.length}</Text>
                      <Text style={styles.statCardLabel}>المدفوعات</Text>
                    </View>
                  </View>
                </View>

                {/* Active Subscription */}
                {showUserDetails.activeSubscription && (
                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>الاشتراك النشط</Text>
                    <View style={styles.subscriptionCard}>
                      <Text style={styles.subscriptionName}>
                        {showUserDetails.activeSubscription.plan_name}
                      </Text>
                      <Text style={styles.subscriptionPrice}>
                        {showUserDetails.activeSubscription.price} ريال/شهرياً
                      </Text>
                      <Text style={styles.subscriptionDetails}>
                        {showUserDetails.activeSubscription.meals_per_week} وجبة/أسبوع
                      </Text>
                    </View>
                  </View>
                )}

                {/* Recent Orders */}
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>
                    آخر الطلبات ({showUserDetails.orders.slice(0, 5).length})
                  </Text>
                  {showUserDetails.orders.slice(0, 5).map((order: any) => (
                    <View key={order.id} style={styles.orderItem}>
                      <Text style={styles.orderDate}>
                        {new Date(order.created_at).toLocaleDateString('ar-SA')}
                      </Text>
                      <Text style={styles.orderTotal}>{order.total} ريال</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Add User Modal */}
      <Modal
        visible={showAddUserModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddUserModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>إضافة مستخدم جديد</Text>
              <TouchableOpacity onPress={() => {
                setShowAddUserModal(false);
                resetForm();
              }}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Personal Information */}
              <View style={styles.formSection}>
                <Text style={styles.formSectionTitle}>المعلومات الشخصية</Text>
                
                <View style={styles.formRow}>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>الاسم الأول *</Text>
                    <TextInput
                      style={[styles.formInput, formErrors.first_name && styles.formInputError]}
                      placeholder="أدخل الاسم الأول"
                      value={newUser.first_name}
                      onChangeText={(text) => setNewUser({...newUser, first_name: text})}
                    />
                    {formErrors.first_name && (
                      <Text style={styles.errorText}>{formErrors.first_name}</Text>
                    )}
                  </View>
                  
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>الاسم الأخير *</Text>
                    <TextInput
                      style={[styles.formInput, formErrors.last_name && styles.formInputError]}
                      placeholder="أدخل الاسم الأخير"
                      value={newUser.last_name}
                      onChangeText={(text) => setNewUser({...newUser, last_name: text})}
                    />
                    {formErrors.last_name && (
                      <Text style={styles.errorText}>{formErrors.last_name}</Text>
                    )}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>البريد الإلكتروني *</Text>
                  <TextInput
                    style={[styles.formInput, formErrors.email && styles.formInputError]}
                    placeholder="example@email.com"
                    value={newUser.email}
                    onChangeText={(text) => setNewUser({...newUser, email: text})}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  {formErrors.email && (
                    <Text style={styles.errorText}>{formErrors.email}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>كلمة المرور *</Text>
                  <TextInput
                    style={[styles.formInput, formErrors.password && styles.formInputError]}
                    placeholder="أدخل كلمة المرور (6 أحرف على الأقل)"
                    value={newUser.password}
                    onChangeText={(text) => setNewUser({...newUser, password: text})}
                    secureTextEntry
                  />
                  {formErrors.password && (
                    <Text style={styles.errorText}>{formErrors.password}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>رقم الهاتف *</Text>
                  <TextInput
                    style={[styles.formInput, formErrors.phone && styles.formInputError]}
                    placeholder="+966 5X XXX XXXX"
                    value={newUser.phone}
                    onChangeText={(text) => setNewUser({...newUser, phone: text})}
                    keyboardType="phone-pad"
                  />
                  {formErrors.phone && (
                    <Text style={styles.errorText}>{formErrors.phone}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>الجنس</Text>
                  <View style={styles.genderContainer}>
                    <TouchableOpacity
                      style={[
                        styles.genderButton,
                        newUser.gender === 'male' && styles.genderButtonActive
                      ]}
                      onPress={() => setNewUser({...newUser, gender: 'male'})}
                    >
                      <Ionicons 
                        name="male" 
                        size={20} 
                        color={newUser.gender === 'male' ? '#FFFFFF' : '#64748B'} 
                      />
                      <Text style={[
                        styles.genderText,
                        newUser.gender === 'male' && styles.genderTextActive
                      ]}>ذكر</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.genderButton,
                        newUser.gender === 'female' && styles.genderButtonActive
                      ]}
                      onPress={() => setNewUser({...newUser, gender: 'female'})}
                    >
                      <Ionicons 
                        name="female" 
                        size={20} 
                        color={newUser.gender === 'female' ? '#FFFFFF' : '#64748B'} 
                      />
                      <Text style={[
                        styles.genderText,
                        newUser.gender === 'female' && styles.genderTextActive
                      ]}>أنثى</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>تاريخ الميلاد</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="YYYY-MM-DD"
                    value={newUser.date_of_birth}
                    onChangeText={(text) => setNewUser({...newUser, date_of_birth: text})}
                  />
                </View>
              </View>

              {/* Address Information */}
              <View style={styles.formSection}>
                <Text style={styles.formSectionTitle}>معلومات العنوان</Text>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>العنوان</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="الشارع، الحي"
                    value={newUser.address}
                    onChangeText={(text) => setNewUser({...newUser, address: text})}
                    multiline
                    numberOfLines={2}
                  />
                </View>

                <View style={styles.formRow}>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>المدينة</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="مثل: الرياض"
                      value={newUser.city}
                      onChangeText={(text) => setNewUser({...newUser, city: text})}
                    />
                  </View>
                  
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>الرمز البريدي</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="12345"
                      value={newUser.postal_code}
                      onChangeText={(text) => setNewUser({...newUser, postal_code: text})}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
              </View>

              {/* Dietary Preferences */}
              <View style={styles.formSection}>
                <Text style={styles.formSectionTitle}>التفضيلات الغذائية</Text>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>القيود الغذائية</Text>
                  <View style={styles.tagsContainer}>
                    {['نباتي', 'خالي من الغلوتين', 'خالي من اللاكتوز', 'حلال', 'كيتو'].map(item => (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.tagButton,
                          newUser.preferences.dietary_restrictions.includes(item) && styles.tagButtonActive
                        ]}
                        onPress={() => togglePreference('dietary_restrictions', item)}
                      >
                        <Text style={[
                          styles.tagText,
                          newUser.preferences.dietary_restrictions.includes(item) && styles.tagTextActive
                        ]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>الحساسية</Text>
                  <View style={styles.tagsContainer}>
                    {['المكسرات', 'الحليب', 'البيض', 'السمك', 'الصويا', 'القمح'].map(item => (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.tagButton,
                          newUser.preferences.allergies.includes(item) && styles.tagButtonActive
                        ]}
                        onPress={() => togglePreference('allergies', item)}
                      >
                        <Text style={[
                          styles.tagText,
                          newUser.preferences.allergies.includes(item) && styles.tagTextActive
                        ]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>المطابخ المفضلة</Text>
                  <View style={styles.tagsContainer}>
                    {['عربي', 'إيطالي', 'آسيوي', 'مكسيكي', 'هندي', 'يوناني'].map(item => (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.tagButton,
                          newUser.preferences.favorite_cuisines.includes(item) && styles.tagButtonActive
                        ]}
                        onPress={() => togglePreference('favorite_cuisines', item)}
                      >
                        <Text style={[
                          styles.tagText,
                          newUser.preferences.favorite_cuisines.includes(item) && styles.tagTextActive
                        ]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Notifications Settings */}
              <View style={styles.formSection}>
                <Text style={styles.formSectionTitle}>إعدادات الإشعارات</Text>
                
                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>إشعارات البريد الإلكتروني</Text>
                  <Switch
                    value={newUser.notifications.email}
                    onValueChange={(value: boolean) => setNewUser({
                      ...newUser,
                      notifications: {...newUser.notifications, email: value}
                    })}
                    trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                    thumbColor={newUser.notifications.email ? '#22C55E' : '#F3F4F6'}
                  />
                </View>

                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>إشعارات الرسائل النصية</Text>
                  <Switch
                    value={newUser.notifications.sms}
                    onValueChange={(value: boolean) => setNewUser({
                      ...newUser,
                      notifications: {...newUser.notifications, sms: value}
                    })}
                    trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                    thumbColor={newUser.notifications.sms ? '#22C55E' : '#F3F4F6'}
                  />
                </View>

                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>الإشعارات الفورية</Text>
                  <Switch
                    value={newUser.notifications.push}
                    onValueChange={(value: boolean) => setNewUser({
                      ...newUser,
                      notifications: {...newUser.notifications, push: value}
                    })}
                    trackColor={{ false: '#D1D5DB', true: '#86EFAC' }}
                    thumbColor={newUser.notifications.push ? '#22C55E' : '#F3F4F6'}
                  />
                </View>
              </View>

              {/* Role Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formSectionTitle}>صلاحيات المستخدم</Text>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>الدور</Text>
                  <View style={styles.roleContainer}>
                    <TouchableOpacity
                      style={[
                        styles.roleButton,
                        newUser.role === 'customer' && styles.roleButtonActive
                      ]}
                      onPress={() => setNewUser({...newUser, role: 'customer'})}
                    >
                      <Ionicons 
                        name="person" 
                        size={20} 
                        color={newUser.role === 'customer' ? '#FFFFFF' : '#64748B'} 
                      />
                      <Text style={[
                        styles.roleText,
                        newUser.role === 'customer' && styles.roleTextActive
                      ]}>عميل</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.roleButton,
                        newUser.role === 'admin' && styles.roleButtonActive
                      ]}
                      onPress={() => setNewUser({...newUser, role: 'admin'})}
                    >
                      <Ionicons 
                        name="shield-checkmark" 
                        size={20} 
                        color={newUser.role === 'admin' ? '#FFFFFF' : '#64748B'} 
                      />
                      <Text style={[
                        styles.roleText,
                        newUser.role === 'admin' && styles.roleTextActive
                      ]}>مدير</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButtonModal}
                onPress={() => {
                  setShowAddUserModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.createButton,
                  createUserMutation.isPending && styles.createButtonDisabled
                ]}
                onPress={handleCreateUser}
                disabled={createUserMutation.isPending}
              >
                {createUserMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.createButtonText}>إضافة المستخدم</Text>
                )}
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
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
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
    marginRight: 12,
    backgroundColor: '#F1F5F9',
  },
  selectedFilterButton: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 8,
  },
  selectedFilterText: {
    color: '#FFFFFF',
  },
  filterCount: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  selectedFilterCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  selectedFilterCountText: {
    color: '#FFFFFF',
  },
  usersList: {
    padding: 20,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    fontSize: 40,
    marginRight: 16,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  moreButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  statItem: {
    width: '50%',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  subscriptionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  subscriptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  userActions: {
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
  primaryButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  dangerButton: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  dangerButtonText: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  userActionsTop: {
    alignItems: 'flex-end',
  },
  optionsMenu: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  optionText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
  dangerOption: {
    backgroundColor: '#FEF2F2',
  },
  dangerText: {
    color: '#EF4444',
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
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalBody: {
    padding: 20,
  },
  detailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  detailValue: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    margin: '1%',
    alignItems: 'center',
  },
  statCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  statCardLabel: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  subscriptionCard: {
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  subscriptionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 4,
  },
  subscriptionPrice: {
    fontSize: 14,
    color: '#15803D',
    marginBottom: 4,
  },
  subscriptionDetails: {
    fontSize: 12,
    color: '#4ADE80',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  orderDate: {
    fontSize: 14,
    color: '#64748B',
  },
  orderTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  formSection: {
    marginBottom: 24,
  },
  formSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formGroup: {
    flex: 1,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1E293B',
  },
  formInputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  genderButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  genderTextActive: {
    color: '#FFFFFF',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  tagButtonActive: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  tagTextActive: {
    color: '#FFFFFF',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  switchLabel: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  roleButtonActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  roleTextActive: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  cancelButtonModal: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  createButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

