import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSubscriptionPlansUrl, getSubscriptionsUrl } from '../config/api';

const { width } = Dimensions.get('window');
const MOCK_USER_ID = 'user123';

export default function SubscriptionsPage() {
  const queryClient = useQueryClient();
  const [subscribing, setSubscribing] = useState(false);

  // Get subscription plans
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      const response = await fetch(getSubscriptionPlansUrl());
      if (!response.ok) throw new Error('فشل في جلب الخطط');
      const result: any = await response.json();
      return result.plans || [];
    },
  });

  // Get user's subscriptions
  const { data: userSubscriptions } = useQuery({
    queryKey: ['user-subscriptions', MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getSubscriptionsUrl()}?user_id=${MOCK_USER_ID}`);
      if (!response.ok) throw new Error('فشل في جلب الاشتراكات');
      const result: any = await response.json();
      return result.subscriptions || [];
    },
  });

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await fetch(getSubscriptionsUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: MOCK_USER_ID,
          plan_id: planId,
          auto_renew: true,
          delivery_schedule: [],
        }),
      });
      if (!response.ok) throw new Error('فشل في إنشاء الاشتراك');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-subscriptions'] });
      Alert.alert('نجح!', 'تم الاشتراك بنجاح', [
        { text: 'موافق', onPress: () => router.push('/(tabs)/schedule') }
      ]);
    },
    onError: () => {
      Alert.alert('خطأ', 'فشل في إنشاء الاشتراك، حاول مرة أخرى');
    },
  });

  const handleSelectPlan = (planId: string) => {
    // Check if user already has active subscription
    const activeSubscription = userSubscriptions?.find(
      (sub: any) => sub.status === 'active'
    );

    if (activeSubscription) {
      Alert.alert(
        'لديك اشتراك نشط',
        'لديك اشتراك نشط بالفعل. هل تريد عرض تفاصيل اشتراكك؟',
        [
          { text: 'إلغاء', style: 'cancel' },
          { text: 'عرض الاشتراك', onPress: () => router.push('/(tabs)/schedule') }
        ]
      );
      return;
    }

    Alert.alert(
      'تأكيد الاشتراك',
      'هل أنت متأكد من رغبتك في الاشتراك في هذه الخطة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'اشترك', 
          onPress: () => subscribeMutation.mutate(planId)
        }
      ]
    );
  };

  const plans = plansData || [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>خطط الاشتراك</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>اختر الخطة المناسبة لك</Text>
          <Text style={styles.heroSubtitle}>
            جميع الخطط تشمل وجبات صحية ومتوازنة مع توصيل مجاني
          </Text>
        </View>

        {/* Plans */}
        {plansLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#22C55E" />
            <Text style={styles.loadingText}>جاري تحميل الخطط...</Text>
          </View>
        ) : (
          <View style={styles.plansContainer}>
            {plans.map((plan: any) => {
              const isActive = userSubscriptions?.some(
                (sub: any) => sub.plan_id === plan.id && sub.status === 'active'
              );

              return (
                <View key={plan.id} style={styles.planCard}>
                  {/* Plan Badge */}
                  {plan.is_popular && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularText}>الأكثر شعبية</Text>
                    </View>
                  )}

                  {isActive && (
                    <View style={[styles.popularBadge, { backgroundColor: '#22C55E' }]}>
                      <Text style={styles.popularText}>اشتراكك الحالي</Text>
                    </View>
                  )}

                  {/* Plan Icon */}
                  <View style={[styles.planIcon, { backgroundColor: plan.color + '20' }]}>
                    <Ionicons name={plan.icon as any} size={40} color={plan.color} />
                  </View>

                  {/* Plan Name */}
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planNameEn}>{plan.name_en}</Text>

                  {/* Plan Description */}
                  <Text style={styles.planDescription}>{plan.description}</Text>

                  {/* Plan Price */}
                  <View style={styles.priceContainer}>
                    <Text style={styles.priceAmount}>{plan.price}</Text>
                    <Text style={styles.priceCurrency}>ريال</Text>
                    <Text style={styles.pricePerMonth}>/شهر</Text>
                  </View>

                  {/* Plan Stats */}
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Ionicons name="restaurant" size={20} color={plan.color} />
                      <Text style={styles.statText}>{plan.meals_per_week} وجبة/أسبوع</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="calendar" size={20} color={plan.color} />
                      <Text style={styles.statText}>{plan.days_per_week} أيام/أسبوع</Text>
                    </View>
                  </View>

                  {/* Features */}
                  <View style={styles.featuresContainer}>
                    {plan.features.map((feature: string, index: number) => (
                      <View key={index} style={styles.featureItem}>
                        <Ionicons name="checkmark-circle" size={20} color={plan.color} />
                        <Text style={styles.featureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Subscribe Button */}
                  <TouchableOpacity
                    style={[
                      styles.subscribeButton,
                      { backgroundColor: isActive ? '#64748B' : plan.color }
                    ]}
                    onPress={() => handleSelectPlan(plan.id)}
                    disabled={subscribeMutation.isPending}
                  >
                    {subscribeMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.subscribeButtonText}>
                        {isActive ? 'مشترك حالياً' : 'اشترك الآن'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Bottom Info */}
        <View style={styles.bottomInfo}>
          <Text style={styles.infoTitle}>💡 معلومات مهمة</Text>
          <Text style={styles.infoText}>
            • يمكنك إلغاء الاشتراك في أي وقت{'\n'}
            • جميع الأسعار شاملة ضريبة القيمة المضافة{'\n'}
            • التوصيل مجاني لجميع الخطط{'\n'}
            • يمكنك تغيير خطتك في أي وقت
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
  plansContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  popularText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  planIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 4,
  },
  planNameEn: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 12,
  },
  planDescription: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
  },
  priceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  priceCurrency: {
    fontSize: 20,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
  },
  pricePerMonth: {
    fontSize: 16,
    color: '#64748B',
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    marginBottom: 20,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '600',
    marginLeft: 8,
  },
  featuresContainer: {
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 15,
    color: '#1E293B',
    marginLeft: 12,
    flex: 1,
  },
  subscribeButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  subscribeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subscribersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  subscribersText: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 6,
  },
  bottomInfo: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 24,
  },
});
