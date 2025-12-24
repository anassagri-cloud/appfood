import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getUsersUrl } from '../../config/api';
import NutritionRingChart from '../../components/NutritionRingChart';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const MOCK_USER_ID = 'user123';

interface UserProfile {
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
  created_at: string;
}

interface UserStats {
  totalOrders: number;
  totalSpent: number;
  subscriptionsCount: number;
}

interface ActiveSubscription {
  plan_name: string;
  next_billing_date: string;
}

interface HealthProfile {
  target_calories: number;
  carbs: number;
  protein: number;
  fat: number;
  weight: number;
  height: number;
  goal: 'cut' | 'bulk' | 'maintain';
}

type MenuItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  onPress: () => void;
};

export default function ProfileScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [healthProfileExpanded, setHealthProfileExpanded] = useState(false);

  // جلب بيانات المستخدم من API
  const { data: userData, isLoading } = useQuery<UserProfile>({
    queryKey: ['user-profile', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getUsersUrl()}?user_id=${MOCK_USER_ID}`);
      if (!response.ok) throw new Error('Failed to fetch user data');
      const result = await response.json() as { user: UserProfile };
      return result.user;
    },
  });

  // جلب إحصائيات المستخدم من API
  const { data: userStats } = useQuery<UserStats>({
    queryKey: ['user-stats', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getUsersUrl()}/${MOCK_USER_ID}/details`);
      if (!response.ok) throw new Error('Failed to fetch user stats');
      const result = await response.json() as { user?: { stats?: UserStats } };
      return result.user?.stats || { totalOrders: 0, totalSpent: 0, subscriptionsCount: 0 };
    },
  });

  // جلب الاشتراك النشط
  const { data: activeSubscription } = useQuery<ActiveSubscription>({
    queryKey: ['user-active-subscription', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getUsersUrl()}/${MOCK_USER_ID}/details`);
      if (!response.ok) throw new Error('Failed to fetch subscription');
      const result = await response.json() as { activeSubscription: ActiveSubscription };
      return result.activeSubscription;
    },
  });

  // جلب الملف الصحي
  const { data: healthProfile, refetch: refetchHealthProfile } = useQuery<HealthProfile | null>({
    queryKey: ['user-health-profile', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getUsersUrl()}/${MOCK_USER_ID}/health-profile`);
      if (!response.ok) {
        // إذا لم يوجد ملف صحي، نرجع null
        if (response.status === 404) return null;
        throw new Error('Failed to fetch health profile');
      }
      const result = await response.json() as { profile: HealthProfile };
      return result.profile;
    },
  });

  const menuItems: MenuItem[] = [
    {
      id: 'orders',
      title: 'طلباتي',
      subtitle: 'عرض جميع الطلبات',
      icon: 'receipt-outline',
      color: '#3B82F6',
      onPress: () => router.push('/orders'),
    },
    {
      id: 'personal-info',
      title: 'المعلومات الشخصية',
      subtitle: 'تحديث معلوماتك الشخصية',
      icon: 'person-outline',
      color: '#22C55E',
      onPress: () => router.push('/(tabs)/profile/personal-info'),
    },
    {
      id: 'addresses',
      title: 'العناوين',
      subtitle: 'إدارة عناوين التوصيل',
      icon: 'location-outline',
      color: '#EF4444',
      onPress: () => router.push('/(tabs)/profile/addresses'),
    },
    {
      id: 'subscription',
      title: 'اشتراكي',
      subtitle: activeSubscription?.plan_name || 'لا يوجد اشتراك',
      icon: 'calendar-outline',
      color: '#8B5CF6',
      onPress: () => router.push('/subscriptions'),
    },
    {
      id: 'favorites',
      title: 'المفضلة',
      subtitle: 'الوجبات المفضلة',
      icon: 'heart-outline',
      color: '#EF4444',
      onPress: () => router.push('/favorites'),
    },
    {
      id: 'notifications',
      title: 'الإشعارات',
      subtitle: 'إعدادات الإشعارات',
      icon: 'notifications-outline',
      color: '#06B6D4',
      onPress: () => router.push('/notifications'),
    },
    {
      id: 'language',
      title: 'اللغة',
      subtitle: 'العربية',
      icon: 'language-outline',
      color: '#84CC16',
      onPress: () => router.push('/language'),
    },
    {
      id: 'help',
      title: 'المساعدة والدعم',
      subtitle: 'الأسئلة الشائعة',
      icon: 'help-circle-outline',
      color: '#F97316',
      onPress: () => router.push('/help'),
    },
    {
      id: 'about',
      title: 'حول التطبيق',
      subtitle: 'الإصدار 1.0.0',
      icon: 'information-circle-outline',
      color: '#6B7280',
      onPress: () => router.push('/about'),
    },
  ];

  const handleAvatarChange = () => {
    Alert.alert(
      'تغيير الصورة الرمزية',
      'اختر طريقة تغيير الصورة',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'اختيار صورة', 
          onPress: () => Alert.alert('قريباً', 'سيتم إضافة هذه الميزة قريباً')
        },
        { 
          text: 'التقاط صورة', 
          onPress: () => Alert.alert('قريباً', 'سيتم إضافة هذه الميزة قريباً')
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من أنك تريد تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'تسجيل الخروج', style: 'destructive', onPress: () => {} },
      ]
    );
  };

  const renderMenuItem = (item: MenuItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItem}
      onPress={item.onPress}
    >
      <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={20} color="#FFFFFF" />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );

  // حساب الـ avatar من الـ gender
  const getAvatar = () => {
    if (userData?.gender === 'male') return '👨';
    if (userData?.gender === 'female') return '👩';
    return '👤';
  };

  // حساب تاريخ العضوية
  const getMemberSince = () => {
    if (!userData?.created_at) return 'غير محدد';
    const date = new Date(userData.created_at);
    return date.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>الملف الشخصي</Text>
          <TouchableOpacity style={styles.settingsButton}>
            <Ionicons name="settings-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Health Profile Card */}
        {healthProfile ? (
          <View style={styles.healthProfileCard}>
            {/* Header - دائماً ظاهر */}
            <TouchableOpacity 
              style={styles.healthProfileHeader}
              onPress={() => setHealthProfileExpanded(!healthProfileExpanded)}
              activeOpacity={0.7}
            >
              <View style={styles.healthProfileTitleContainer}>
                <View style={styles.healthIconCircle}>
                  <Ionicons name="fitness" size={20} color="#FFFFFF" />
                </View>
                <Text style={styles.healthProfileTitle}>الملف الصحي</Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    router.push('/(tabs)/profile/create-health-profile');
                  }}
                  style={styles.editHealthButton}
                >
                  <Ionicons name="create-outline" size={16} color="#22C55E" />
                </TouchableOpacity>
                <Ionicons 
                  name={healthProfileExpanded ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#6B7280" 
                />
              </View>
            </TouchableOpacity>

            {/* Summary - دائماً ظاهر */}
            <View style={styles.healthSummary}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>الخطة</Text>
                  <Text style={styles.summaryValue}>
                    {healthProfile.goal === 'cut' ? '🔥 تنشيف' : 
                     healthProfile.goal === 'bulk' ? '💪 زيادة عضل' : '⚖️ ثبات'}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>السعرات</Text>
                  <Text style={styles.summaryValue}>{healthProfile.target_calories}</Text>
                </View>
              </View>
            </View>

            {/* Expanded Details - يظهر عند الضغط */}
            {healthProfileExpanded && (
              <View style={styles.expandedContent}>
                {/* Chart Section */}
                <View style={styles.chartSection}>
                  <NutritionRingChart
                    calories={healthProfile.target_calories}
                    carbs={healthProfile.carbs}
                    protein={healthProfile.protein}
                    fat={healthProfile.fat}
                    size={140}
                  />
                </View>

                {/* Stats Grid */}
                <View style={styles.healthStatsGrid}>
                  {/* الماكروز */}
                  <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardLabel}>كارب</Text>
                      <Text style={[styles.statCardValue, { color: '#EF4444' }]}>{healthProfile.carbs}g</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardLabel}>بروتين</Text>
                      <Text style={[styles.statCardValue, { color: '#22C55E' }]}>{healthProfile.protein}g</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardLabel}>دهون</Text>
                      <Text style={[styles.statCardValue, { color: '#FACC15' }]}>{healthProfile.fat}g</Text>
                    </View>
                  </View>

                  {/* الوزن والطول */}
                  <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardLabel}>الوزن</Text>
                      <Text style={styles.statCardValue}>{healthProfile.weight} كجم</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statCardLabel}>الطول</Text>
                      <Text style={styles.statCardValue}>{healthProfile.height} سم</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Footer Hint */}
            <View style={styles.healthProfileFooter}>
              <Ionicons 
                name={healthProfileExpanded ? "eye-off-outline" : "eye-outline"} 
                size={14} 
                color="#6B7280" 
              />
              <Text style={styles.footerText}>
                {healthProfileExpanded ? 'اضغط لإخفاء التفاصيل' : 'اضغط لعرض التفاصيل الكاملة'}
              </Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.createHealthProfileCard}
            onPress={() => router.push('/(tabs)/profile/create-health-profile')}
          >
            <View style={styles.createHealthContent}>
              <View style={styles.createHealthIconContainer}>
                <Ionicons name="fitness-outline" size={40} color="#22C55E" />
              </View>
              <View style={styles.createHealthTextContainer}>
                <Text style={styles.createHealthTitle}>إنشئ ملفك الصحي 🏋️</Text>
                <Text style={styles.createHealthDescription}>
                  احصل على خطة غذائية مخصصة تناسب أهدافك الصحية واحتياجاتك اليومية
                </Text>
              </View>
              <View style={styles.createHealthArrow}>
                <Ionicons name="arrow-back" size={24} color="#22C55E" />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>{getAvatar()}</Text>
            <TouchableOpacity 
              style={styles.editAvatarButton}
              onPress={handleAvatarChange}
            >
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>
              {userData?.first_name} {userData?.last_name}
            </Text>
            <Text style={styles.userEmail}>{userData?.email || 'غير محدد'}</Text>
            <Text style={styles.memberSince}>عضو منذ {getMemberSince()}</Text>
          </View>

          <TouchableOpacity 
            style={styles.editProfileButton}
            onPress={() => router.push('/(tabs)/profile/personal-info')}
          >
            <Ionicons name="create-outline" size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />
            <Text style={styles.editProfileText}>تعديل الملف</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats?.totalOrders || 0}</Text>
            <Text style={styles.statLabel}>طلبات</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats?.totalSpent || 0}</Text>
            <Text style={styles.statLabel}>ريال</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats?.subscriptionsCount || 0}</Text>
            <Text style={styles.statLabel}>اشتراكات</Text>
          </View>
        </View>

        {/* Subscription Status */}
        {activeSubscription && (
          <View style={styles.subscriptionCard}>
            <View style={styles.subscriptionHeader}>
              <Ionicons name="star" size={20} color="#F59E0B" />
              <Text style={styles.subscriptionTitle}>اشتراك نشط</Text>
            </View>
            <Text style={styles.subscriptionPlan}>{activeSubscription.plan_name}</Text>
            <Text style={styles.subscriptionBilling}>
              التجديد التالي: {new Date(activeSubscription.next_billing_date).toLocaleDateString('ar-SA')}
            </Text>
            <TouchableOpacity 
              style={styles.manageSubscriptionButton}
              onPress={() => router.push('/subscriptions')}
            >
              <Text style={styles.manageSubscriptionText}>إدارة الاشتراك</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>الإعدادات السريعة</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={20} color="#06B6D4" />
              <Text style={styles.settingTitle}>الإشعارات</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E7EB', true: '#22C55E' }}
              thumbColor={notificationsEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="location" size={20} color="#F59E0B" />
              <Text style={styles.settingTitle}>تتبع الموقع</Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={setLocationEnabled}
              trackColor={{ false: '#E5E7EB', true: '#22C55E' }}
              thumbColor={locationEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>القائمة</Text>
          {menuItems.map(renderMenuItem)}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>تسجيل الخروج</Text>
        </TouchableOpacity>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>الإصدار 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    fontSize: 64,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    textAlign: 'center',
    lineHeight: 80,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  editProfileButton: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  editProfileText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22C55E',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  subscriptionCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  subscriptionPlan: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
    marginBottom: 4,
  },
  subscriptionBilling: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  manageSubscriptionButton: {
    backgroundColor: '#22C55E',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  manageSubscriptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  settingsSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  versionContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  versionText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  // Health Profile Styles
  healthProfileCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 20,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#E8F5E9',
    overflow: 'hidden',
  },
  healthProfileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  healthProfileTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  healthIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  healthProfileTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editHealthButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  // Summary Section (always visible)
  healthSummary: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 12,
  },
  // Expanded Content (shows on tap)
  expandedContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  chartSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginBottom: 12,
  },
  healthStatsGrid: {
    gap: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
  statCardLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500',
    textAlign: 'center',
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },
  healthProfileFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 6,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  healthProfileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  healthStat: {
    alignItems: 'center',
  },
  createHealthProfileCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#22C55E',
    overflow: 'hidden',
  },
  createHealthContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  createHealthIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BBF7D0',
  },
  createHealthTextContainer: {
    flex: 1,
  },
  createHealthTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 6,
  },
  createHealthDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 19,
  },
  createHealthArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
