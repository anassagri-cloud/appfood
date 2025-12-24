import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSubscriptionsUrl, getSubscriptionPlansUrl } from '../../config/api';

export default function SubscriptionsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [showPlansTab, setShowPlansTab] = useState(false); // false = Subscriptions, true = Plans
  
  // New plan form state
  const [newPlan, setNewPlan] = useState({
    id: '',
    name: '',
    name_en: '',
    description: '',
    price: '',
    meals_per_week: '',
    days_per_week: '',
    color: '#22C55E',
    icon: 'leaf',
    features: '',
    is_popular: false,
  });

  // Get all subscriptions
  const { data: subscriptionsData, isLoading: subscriptionsLoading } = useQuery({
    queryKey: ['admin-subscriptions', selectedStatus],
    queryFn: async () => {
      const url = selectedStatus !== 'all' 
        ? `${getSubscriptionsUrl()}?status=${selectedStatus}`
        : getSubscriptionsUrl();
      const response = await fetch(url);
      if (!response.ok) throw new Error('فشل في جلب الاشتراكات');
      const result: any = await response.json();
      return result.subscriptions || [];
    },
  });

  // Get subscription plans (including inactive for admin)
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['subscription-plans-admin'],
    queryFn: async () => {
      const response = await fetch(`${getSubscriptionPlansUrl()}?include_inactive=true`);
      if (!response.ok) throw new Error('فشل في جلب الخطط');
      const result: any = await response.json();
      return result.plans || [];
    },
  });

  // Get statistics
  const { data: statsData } = useQuery({
    queryKey: ['subscriptions-stats'],
    queryFn: async () => {
      const response = await fetch(`${getSubscriptionsUrl()}/stats/summary`);
      if (!response.ok) throw new Error('فشل في جلب الإحصائيات');
      const result: any = await response.json();
      return result.stats || {};
    },
  });

  // Create plan mutation
  const createPlanMutation = useMutation({
    mutationFn: async (planData: any) => {
      const response = await fetch(getSubscriptionPlansUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData),
      });
      if (!response.ok) {
        const error: any = await response.json();
        throw new Error(error.error || 'فشل في إنشاء الخطة');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans-admin'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] }); // For customer page
      setShowAddPlanModal(false);
      resetNewPlanForm();
      Alert.alert('نجح!', 'تم إنشاء الخطة بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.message || 'فشل في إنشاء الخطة');
    },
  });

  // Update plan mutation
  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await fetch(`${getSubscriptionPlansUrl()}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('فشل في تحديث الخطة');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans-admin'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      Alert.alert('نجح!', 'تم تحديث الخطة');
    },
    onError: () => {
      Alert.alert('خطأ', 'فشل في تحديث الخطة');
    },
  });

  // Delete plan mutation
  const deletePlanMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${getSubscriptionPlansUrl()}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('فشل في حذف الخطة');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans-admin'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      Alert.alert('نجح!', 'تم إلغاء تفعيل الخطة');
    },
    onError: () => {
      Alert.alert('خطأ', 'فشل في حذف الخطة');
    },
  });

  // Update subscription mutation
  const updateSubscriptionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await fetch(`${getSubscriptionsUrl()}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('فشل في تحديث الاشتراك');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions-stats'] });
      Alert.alert('نجح!', 'تم تحديث حالة الاشتراك');
    },
    onError: () => {
      Alert.alert('خطأ', 'فشل في تحديث الاشتراك');
    },
  });

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`${getSubscriptionsUrl()}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('فشل في إلغاء الاشتراك');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions-stats'] });
      Alert.alert('نجح!', 'تم إلغاء الاشتراك');
    },
    onError: () => {
      Alert.alert('خطأ', 'فشل في إلغاء الاشتراك');
    },
  });

  const subscriptions = subscriptionsData || [];
  const plans = plansData || [];
  const stats = statsData || {};

  const filteredSubscriptions = subscriptions.filter((sub: any) =>
    sub.user_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.plan_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPlans = plans.filter((plan: any) =>
    plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onRefresh = () => {
    setRefreshing(true);
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] }),
      queryClient.invalidateQueries({ queryKey: ['subscription-plans-admin'] }),
      queryClient.invalidateQueries({ queryKey: ['subscriptions-stats'] }),
    ]).finally(() => setRefreshing(false));
  };

  const resetNewPlanForm = () => {
    setNewPlan({
      id: '',
      name: '',
      name_en: '',
      description: '',
      price: '',
      meals_per_week: '',
      days_per_week: '',
      color: '#22C55E',
      icon: 'leaf',
      features: '',
      is_popular: false,
    });
  };

  const handleCreatePlan = () => {
    // Validation
    if (!newPlan.id || !newPlan.name || !newPlan.price || !newPlan.meals_per_week || !newPlan.days_per_week) {
      Alert.alert('خطأ', 'الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    // Parse features from comma-separated string
    const featuresArray = newPlan.features
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const planData = {
      ...newPlan,
      price: parseFloat(newPlan.price),
      meals_per_week: parseInt(newPlan.meals_per_week),
      days_per_week: parseInt(newPlan.days_per_week),
      features: featuresArray,
    };

    createPlanMutation.mutate(planData);
  };

  const handleTogglePlanStatus = (planId: string, currentStatus: boolean) => {
    updatePlanMutation.mutate({
      id: planId,
      updates: { is_active: !currentStatus }
    });
  };

  const handleTogglePlanPopular = (planId: string, currentStatus: boolean) => {
    updatePlanMutation.mutate({
      id: planId,
      updates: { is_popular: !currentStatus }
    });
  };

  const handleDeletePlan = (planId: string, planName: string) => {
    Alert.alert(
      'تأكيد',
      `هل أنت متأكد من إلغاء تفعيل خطة "${planName}"؟`,
      [
        { text: 'لا', style: 'cancel' },
        { 
          text: 'نعم', 
          style: 'destructive',
          onPress: () => deletePlanMutation.mutate(planId)
        },
      ]
    );
  };

  const handleUpdateStatus = (id: number, currentStatus: string) => {
    const statusOptions = [
      { label: 'نشط', value: 'active' },
      { label: 'موقوف', value: 'paused' },
      { label: 'ملغى', value: 'cancelled' },
    ];

    const buttons = statusOptions.map(option => ({
      text: option.label,
      onPress: () => {
        if (option.value !== currentStatus) {
          updateSubscriptionMutation.mutate({ id, status: option.value });
        }
      },
    }));
    buttons.push({ text: 'إلغاء', style: 'cancel' } as any);

    Alert.alert(
      'تحديث الحالة',
      'اختر الحالة الجديدة:',
      buttons
    );
  };

  const handleCancelSubscription = (id: number) => {
    Alert.alert(
      'إلغاء الاشتراك',
      'هل أنت متأكد من إلغاء هذا الاشتراك؟',
      [
        { text: 'لا', style: 'cancel' },
        { 
          text: 'نعم', 
          style: 'destructive',
          onPress: () => cancelSubscriptionMutation.mutate(id)
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#22C55E';
      case 'paused': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'نشط';
      case 'paused': return 'موقوف';
      case 'cancelled': return 'ملغى';
      default: return status;
    }
  };

  const renderPlanCard = ({ item }: any) => (
    <View style={[styles.planCard, !item.is_active && styles.inactivePlanCard]}>
      <View style={styles.planHeader}>
        <View style={styles.planInfo}>
          <View style={styles.planTitleRow}>
            <View style={[styles.planIconContainer, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={24} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.planName}>{item.name}</Text>
              <Text style={styles.planNameEn}>{item.name_en}</Text>
            </View>
          </View>
          <Text style={styles.planDescription}>{item.description}</Text>
        </View>
        
        <View style={styles.planBadges}>
          {item.is_popular && (
            <View style={[styles.badge, { backgroundColor: '#F59E0B' }]}>
              <Ionicons name="star" size={12} color="#FFFFFF" />
              <Text style={styles.badgeText}>شائع</Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: item.is_active ? '#22C55E' : '#EF4444' }]}>
            <Text style={styles.badgeText}>{item.is_active ? 'نشط' : 'غير نشط'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.planStats}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.price} ر.س</Text>
          <Text style={styles.statLabel}>شهرياً</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.meals_per_week}</Text>
          <Text style={styles.statLabel}>وجبة/أسبوع</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.days_per_week}</Text>
          <Text style={styles.statLabel}>يوم/أسبوع</Text>
        </View>
      </View>

      <View style={styles.planFeatures}>
        {item.features?.slice(0, 3).map((feature: string, index: number) => (
          <View key={index} style={styles.featureRow}>
            <Ionicons name="checkmark-circle" size={16} color={item.color} />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
        {item.features?.length > 3 && (
          <Text style={styles.moreFeatures}>+{item.features.length - 3} ميزة أخرى</Text>
        )}
      </View>

      <View style={styles.planActions}>
        <TouchableOpacity
          style={[styles.planActionButton, { borderColor: item.color }]}
          onPress={() => handleTogglePlanStatus(item.id, item.is_active)}
        >
          <Ionicons 
            name={item.is_active ? 'pause-circle-outline' : 'play-circle-outline'} 
            size={18} 
            color={item.color} 
          />
          <Text style={[styles.planActionText, { color: item.color }]}>
            {item.is_active ? 'إيقاف' : 'تفعيل'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.planActionButton, { borderColor: '#F59E0B' }]}
          onPress={() => handleTogglePlanPopular(item.id, item.is_popular)}
        >
          <Ionicons 
            name={item.is_popular ? 'star' : 'star-outline'} 
            size={18} 
            color="#F59E0B" 
          />
          <Text style={[styles.planActionText, { color: '#F59E0B' }]}>
            {item.is_popular ? 'إلغاء الشائع' : 'جعل شائع'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.planActionButton, { borderColor: '#EF4444' }]}
          onPress={() => handleDeletePlan(item.id, item.name)}
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={[styles.planActionText, { color: '#EF4444' }]}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSubscriptionCard = ({ item }: any) => (
    <View style={styles.subscriptionCard}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.userId}>المستخدم: {item.user_id}</Text>
          <Text style={styles.planNameSub}>{item.plan_name}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Ionicons name="cash-outline" size={16} color="#64748B" />
          <Text style={styles.infoText}>{item.price} ريال/شهر</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="restaurant-outline" size={16} color="#64748B" />
          <Text style={styles.infoText}>{item.meals_per_week} وجبة أسبوعياً</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={16} color="#64748B" />
          <Text style={styles.infoText}>
            من {formatDate(item.start_date)} إلى {formatDate(item.end_date)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="repeat-outline" size={16} color="#64748B" />
          <Text style={styles.infoText}>
            {item.auto_renew ? 'تجديد تلقائي' : 'بدون تجديد تلقائي'}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleUpdateStatus(item.id, item.status)}
        >
          <Ionicons name="create-outline" size={20} color="#3B82F6" />
          <Text style={[styles.actionButtonText, { color: '#3B82F6' }]}>
            تغيير الحالة
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleCancelSubscription(item.id)}
        >
          <Ionicons name="close-circle-outline" size={20} color="#EF4444" />
          <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>
            إلغاء
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const isLoading = showPlansTab ? plansLoading : subscriptionsLoading;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إدارة الاشتراكات</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, !showPlansTab && styles.activeTab]}
          onPress={() => setShowPlansTab(false)}
        >
          <Ionicons 
            name="people-outline" 
            size={20} 
            color={!showPlansTab ? '#22C55E' : '#64748B'} 
          />
          <Text style={[styles.tabText, !showPlansTab && styles.activeTabText]}>
            الاشتراكات ({subscriptions.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, showPlansTab && styles.activeTab]}
          onPress={() => setShowPlansTab(true)}
        >
          <Ionicons 
            name="pricetags-outline" 
            size={20} 
            color={showPlansTab ? '#22C55E' : '#64748B'} 
          />
          <Text style={[styles.tabText, showPlansTab && styles.activeTabText]}>
            الخطط ({plans.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Statistics - Show only for subscriptions tab */}
      {!showPlansTab && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.statsContainer}
          contentContainerStyle={styles.statsContent}
        >
          <View style={[styles.statCard, { backgroundColor: '#22C55E' }]}>
            <Text style={styles.statValue}>{stats.active_subscriptions || 0}</Text>
            <Text style={styles.statLabel}>اشتراكات نشطة</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: '#F59E0B' }]}>
            <Text style={styles.statValue}>{stats.paused_subscriptions || 0}</Text>
            <Text style={styles.statLabel}>موقوفة</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: '#3B82F6' }]}>
            <Text style={styles.statValue}>{stats.total_subscriptions || 0}</Text>
            <Text style={styles.statLabel}>الإجمالي</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: '#8B5CF6' }]}>
            <Text style={styles.statValue}>{stats.total_revenue || 0} ر.س</Text>
            <Text style={styles.statLabel}>الإيرادات</Text>
          </View>
        </ScrollView>
      )}

      {/* Search and Actions */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder={showPlansTab ? "بحث بالخطة..." : "بحث بالمستخدم أو الخطة..."}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94A3B8"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>
        
        {showPlansTab && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddPlanModal(true)}
          >
            <Ionicons name="add-circle" size={24} color="#22C55E" />
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filters - Show only for subscriptions tab */}
      {!showPlansTab && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {['all', 'active', 'paused', 'cancelled'].map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedStatus === status && styles.filterButtonTextActive,
                ]}
              >
                {status === 'all' ? 'الكل' : getStatusLabel(status)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>
            {showPlansTab ? 'جاري تحميل الخطط...' : 'جاري تحميل الاشتراكات...'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={showPlansTab ? filteredPlans : filteredSubscriptions}
          renderItem={showPlansTab ? renderPlanCard : renderSubscriptionCard}
          keyExtractor={(item: any) => showPlansTab ? item.id : item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons 
                name={showPlansTab ? "pricetags-outline" : "calendar-outline"} 
                size={64} 
                color="#D1D5DB" 
              />
              <Text style={styles.emptyStateTitle}>
                {showPlansTab ? 'لا توجد خطط' : 'لا توجد اشتراكات'}
              </Text>
              <Text style={styles.emptyStateSubtitle}>
                {showPlansTab 
                  ? 'ابدأ بإضافة خطة اشتراك جديدة' 
                  : 'لم يتم إنشاء أي اشتراكات بعد'}
              </Text>
            </View>
          }
        />
      )}

      {/* Add Plan Modal */}
      <Modal
        visible={showAddPlanModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>إضافة خطة جديدة</Text>
              <TouchableOpacity onPress={() => setShowAddPlanModal(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>المعرّف (ID) *</Text>
              <TextInput
                style={styles.input}
                value={newPlan.id}
                onChangeText={(text) => setNewPlan({ ...newPlan, id: text.toLowerCase().replace(/\s/g, '-') })}
                placeholder="basic, premium, family"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.inputLabel}>اسم الخطة (بالعربية) *</Text>
              <TextInput
                style={styles.input}
                value={newPlan.name}
                onChangeText={(text) => setNewPlan({ ...newPlan, name: text })}
                placeholder="الخطة الأساسية"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.inputLabel}>اسم الخطة (بالإنجليزية)</Text>
              <TextInput
                style={styles.input}
                value={newPlan.name_en}
                onChangeText={(text) => setNewPlan({ ...newPlan, name_en: text })}
                placeholder="Basic Plan"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.inputLabel}>الوصف</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={newPlan.description}
                onChangeText={(text) => setNewPlan({ ...newPlan, description: text })}
                placeholder="وصف الخطة..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>السعر (ريال) *</Text>
                  <TextInput
                    style={styles.input}
                    value={newPlan.price}
                    onChangeText={(text) => setNewPlan({ ...newPlan, price: text })}
                    placeholder="299"
                    keyboardType="numeric"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>اللون</Text>
                  <View style={styles.colorRow}>
                    {['#22C55E', '#F59E0B', '#8B5CF6', '#3B82F6', '#EF4444'].map(color => (
                      <TouchableOpacity
                        key={color}
                        style={[
                          styles.colorOption,
                          { backgroundColor: color },
                          newPlan.color === color && styles.selectedColor
                        ]}
                        onPress={() => setNewPlan({ ...newPlan, color })}
                      />
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>عدد الوجبات/أسبوع *</Text>
                  <TextInput
                    style={styles.input}
                    value={newPlan.meals_per_week}
                    onChangeText={(text) => setNewPlan({ ...newPlan, meals_per_week: text })}
                    placeholder="7"
                    keyboardType="numeric"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>أيام التوصيل/أسبوع *</Text>
                  <TextInput
                    style={styles.input}
                    value={newPlan.days_per_week}
                    onChangeText={(text) => setNewPlan({ ...newPlan, days_per_week: text })}
                    placeholder="5"
                    keyboardType="numeric"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>الأيقونة (Ionicons name)</Text>
              <TextInput
                style={styles.input}
                value={newPlan.icon}
                onChangeText={(text) => setNewPlan({ ...newPlan, icon: text })}
                placeholder="leaf, star, people"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.inputLabel}>المميزات (سطر لكل ميزة)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={newPlan.features}
                onChangeText={(text) => setNewPlan({ ...newPlan, features: text })}
                placeholder="توصيل مجاني&#10;دعم فني 24/7&#10;..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={5}
              />

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setNewPlan({ ...newPlan, is_popular: !newPlan.is_popular })}
              >
                <Ionicons 
                  name={newPlan.is_popular ? "checkbox" : "square-outline"} 
                  size={24} 
                  color="#22C55E" 
                />
                <Text style={styles.checkboxLabel}>خطة شائعة (الأكثر مبيعاً)</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddPlanModal(false);
                  resetNewPlanForm();
                }}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.createButton]}
                onPress={handleCreatePlan}
                disabled={createPlanMutation.isPending}
              >
                {createPlanMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.createButtonText}>إنشاء الخطة</Text>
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
    backgroundColor: '#FFFFFF',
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
    color: '#1E293B',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#22C55E',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 6,
  },
  activeTabText: {
    color: '#22C55E',
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
  },
  statsContent: {
    paddingHorizontal: 20,
  },
  statCard: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 120,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1E293B',
  },
  addButton: {
    marginLeft: 12,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
  },
  filtersContent: {
    paddingHorizontal: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#22C55E',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 20,
  },
  planCard: {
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
  inactivePlanCard: {
    opacity: 0.6,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  planInfo: {
    flex: 1,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  planIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  planNameEn: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  planDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  planBadges: {
    alignItems: 'flex-end',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  planStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 16,
  },
  statBox: {
    alignItems: 'center',
  },
  planFeatures: {
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
  },
  moreFeatures: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
    marginTop: 4,
  },
  planActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  planActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  planActionText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  subscriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userId: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  planNameSub: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardBody: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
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
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 1,
    marginRight: 8,
  },
  colorRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#475569',
    marginLeft: 10,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  createButton: {
    backgroundColor: '#22C55E',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
