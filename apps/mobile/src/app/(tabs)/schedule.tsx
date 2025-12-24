import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getSubscriptionsUrl, getSubscriptionPlansUrl, getSchedulesUrl, getMealsUrl } from '../../config/api';
import { subscriptionPlans, SubscriptionPlan } from '../../utils/subscriptionPlans';

type MealTime = 'breakfast' | 'lunch' | 'dinner' | 'snack';

type Meal = {
  id: string;
  name: string;
  category: string;
  calories: number;
  prepTime: string;
  image: string;
  image_url?: string;
  suitableFor: MealTime[];
  tags?: string[];
  price?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
};

type Plan = {
  name: string;
  mealsPerWeek: number;
  daysPerWeek: number;
  totalDays: number;
  price: number;
};

interface ScheduleDay {
  day: string;
  date: string;
  fullDate: string;
  meals: { time: string; meal: Meal | null }[];
  mealsPerDay: number;
}

// Convert shared plans to local format
const localPlans: Record<string, Plan> = subscriptionPlans.reduce((acc, plan) => {
  acc[plan.id] = {
    name: plan.name,
    mealsPerWeek: plan.mealsPerWeek,
    daysPerWeek: plan.daysPerWeek,
    totalDays: plan.totalDays,
    price: plan.price,
  };
  return acc;
}, {} as Record<string, Plan>);

const mealTimes = [
  { id: 'breakfast', name: 'الإفطار', time: '07:00 - 09:00', icon: '🌅' },
  { id: 'lunch', name: 'الغداء', time: '12:00 - 14:00', icon: '☀️' },
  { id: 'dinner', name: 'العشاء', time: '18:00 - 20:00', icon: '🌙' },
  { id: 'snack', name: 'وجبة خفيفة', time: '15:00 - 16:00', icon: '🍎' },
];

// دالة لتحديد أوقات الوجبات المناسبة بناءً على الفئة
const determineSuitableMealTimes = (category: string): MealTime[] => {
  const lowerCategory = category.toLowerCase();
  
  // وجبات الإفطار
  if (lowerCategory.includes('فطور') || lowerCategory.includes('إفطار') || 
      lowerCategory.includes('عصير') || lowerCategory.includes('بيض')) {
    return ['breakfast', 'snack'];
  }
  
  // وجبات خفيفة
  if (lowerCategory.includes('سناك') || lowerCategory.includes('خفيف') || 
      lowerCategory.includes('حلو') || lowerCategory.includes('فواكه')) {
    return ['snack'];
  }
  
  // بروتينات (مناسبة للغداء والعشاء)
  if (lowerCategory.includes('بروتين') || lowerCategory.includes('لحم') || 
      lowerCategory.includes('دجاج') || lowerCategory.includes('سمك') || 
      lowerCategory.includes('سلمون')) {
    return ['lunch', 'dinner'];
  }
  
  // سلطات (مناسبة لجميع الأوقات)
  if (lowerCategory.includes('سلطة') || lowerCategory.includes('سلطات')) {
    return ['breakfast', 'lunch', 'dinner'];
  }
  
  // حساء (غداء وعشاء)
  if (lowerCategory.includes('حساء') || lowerCategory.includes('شوربة')) {
    return ['lunch', 'dinner'];
  }
  
  // افتراضي: جميع الأوقات ما عدا الوجبة الخفيفة
  return ['breakfast', 'lunch', 'dinner'];
};

// دالة لتحويل وجبات API إلى تنسيق محلي
const convertApiMealToLocal = (apiMeal: any): Meal => {
  return {
    id: apiMeal.id.toString(),
    name: apiMeal.name,
    category: apiMeal.category || 'عام',
    calories: apiMeal.calories || 0,
    prepTime: apiMeal.prepTime || apiMeal.prep_time || '15 دقيقة',
    image: apiMeal.image || '🍽️',
    image_url: apiMeal.image_url,
    suitableFor: determineSuitableMealTimes(apiMeal.category || ''),
    tags: apiMeal.tags || [],
    price: apiMeal.price,
    protein: apiMeal.protein,
    carbs: apiMeal.carbs,
    fat: apiMeal.fat,
  };
};

const generateWeeklySchedule = (plan: Plan, selectedMeals: Record<string, Meal>): ScheduleDay[] => {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const schedule: ScheduleDay[] = [];
  
  // حساب عدد الوجبات اليومية بناءً على إجمالي الوجبات الأسبوعية
  const mealsPerDay = Math.floor(plan.mealsPerWeek / plan.daysPerWeek);
  
  // الحصول على تاريخ اليوم والبدء من الأحد القادم
  const today = new Date();
  const currentDay = today.getDay(); // 0 = الأحد
  const daysUntilNextSunday = currentDay === 0 ? 0 : 7 - currentDay;
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() + daysUntilNextSunday);
  weekStart.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < plan.daysPerWeek; i++) {
    const dayMeals = [];
    
    // حساب تاريخ هذا اليوم
    const dayDate = new Date(weekStart);
    dayDate.setDate(weekStart.getDate() + i);
    
    // تنسيق التاريخ بالعربي
    const formattedDate = dayDate.toLocaleDateString('ar-SA', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    
    // تحديد الوجبات اليومية حسب عدد الوجبات في اليوم
    // 1 وجبة = فطور فقط
    // 2 وجبة = فطور + غداء
    // 3 وجبات = فطور + غداء + عشاء
    
    if (mealsPerDay >= 1) {
      // إضافة الفطور دائماً
      const breakfastKey = `${days[i]}-breakfast`;
      dayMeals.push({
        time: 'breakfast',
        meal: selectedMeals[breakfastKey] || null,
      });
    }
    
    if (mealsPerDay >= 2) {
      // إضافة الغداء
      const lunchKey = `${days[i]}-lunch`;
      dayMeals.push({
        time: 'lunch',
        meal: selectedMeals[lunchKey] || null,
      });
    }
    
    if (mealsPerDay >= 3) {
      // إضافة العشاء
      const dinnerKey = `${days[i]}-dinner`;
      dayMeals.push({
        time: 'dinner',
        meal: selectedMeals[dinnerKey] || null,
      });
    }
    
    schedule.push({
      day: days[i],
      date: formattedDate,
      fullDate: dayDate.toISOString(),
      meals: dayMeals,
      mealsPerDay: mealsPerDay,
    });
  }
  
  return schedule;
};

export default function MealScheduleScreen() {
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [selectedMeals, setSelectedMeals] = useState<Record<string, Meal>>({});
  const [currentWeek, setCurrentWeek] = useState(0);
  const [showMealSelector, setShowMealSelector] = useState(false);
  const [selectedDayMeal, setSelectedDayMeal] = useState<{ dayIndex: number; timeSlot: string; mealTime: string } | null>(null);
  const [weeklySchedule, setWeeklySchedule] = useState<ScheduleDay[]>([]);
  const [isLoadingMeals, setIsLoadingMeals] = useState(true);

  // جلب الوجبات من API
  const { data: apiMeals = [], isLoading: isLoadingApiMeals } = useQuery({
    queryKey: ['meals'],
    queryFn: async () => {
      const response = await fetch(getMealsUrl());
      if (!response.ok) throw new Error('Failed to fetch meals');
      const data: any = await response.json();
      // تحويل الوجبات من API إلى التنسيق المحلي
      return data.meals
        ?.filter((meal: any) => meal.is_available === 1) // فقط الوجبات المتاحة
        ?.map(convertApiMealToLocal) || [];
    },
    refetchInterval: 30000, // تحديث كل 30 ثانية
  });

  // استخدام الوجبات من API
  const availableMeals = useMemo(() => apiMeals, [apiMeals]);

  // جلب اشتراك المستخدم الحالي من API
  const { data: userSubscription, isLoading: isLoadingSubscription } = useQuery({
    queryKey: ['user-active-subscription'],
    queryFn: async () => {
      const response = await fetch(`${getSubscriptionsUrl()}?user_id=user123&status=active`);
      if (!response.ok) throw new Error('Failed to fetch subscription');
      const data: any = await response.json();
      return data.subscriptions && data.subscriptions.length > 0 ? data.subscriptions[0] : null;
    },
  });

  // تحميل الوجبات المحفوظة عند تشغيل التطبيق
  useEffect(() => {
    const loadSavedMeals = async () => {
      try {
        const savedMeals = await AsyncStorage.getItem('selectedMeals');
        if (savedMeals) {
          const parsed = JSON.parse(savedMeals);
          setSelectedMeals(parsed);
          console.log('✅ تم تحميل الوجبات المحفوظة:', Object.keys(parsed).length);
        }
      } catch (error) {
        console.error('❌ خطأ في تحميل الوجبات المحفوظة:', error);
      } finally {
        setIsLoadingMeals(false);
      }
    };
    
    loadSavedMeals();
  }, []);

  // حفظ الوجبات المختارة تلقائياً عند تغييرها
  useEffect(() => {
    const saveMeals = async () => {
      if (Object.keys(selectedMeals).length > 0) {
        try {
          await AsyncStorage.setItem('selectedMeals', JSON.stringify(selectedMeals));
          console.log('💾 تم حفظ الوجبات المختارة:', Object.keys(selectedMeals).length);
        } catch (error) {
          console.error('❌ خطأ في حفظ الوجبات:', error);
        }
      }
    };
    
    if (!isLoadingMeals) {
      saveMeals();
    }
  }, [selectedMeals, isLoadingMeals]);

  // جلب تفاصيل الخطة من API
  const { data: planDetails, isLoading: isLoadingPlan } = useQuery({
    queryKey: ['subscription-plan', userSubscription?.plan_id],
    queryFn: async () => {
      if (!userSubscription?.plan_id) return null;
      const response = await fetch(getSubscriptionPlansUrl());
      if (!response.ok) throw new Error('Failed to fetch plans');
      const data: any = await response.json();
      return data.plans?.find((p: any) => p.id === userSubscription.plan_id) || null;
    },
    enabled: !!userSubscription?.plan_id,
  });

  // تحديث الخطة المختارة عند جلب بيانات الاشتراك
  useEffect(() => {
    if (userSubscription?.plan_id) {
      setSelectedPlan(userSubscription.plan_id);
    }
  }, [userSubscription]);

  // استخدام بيانات الخطة من API أو من بيانات الاشتراك كحل بديل
  const plan = useMemo(() => {
    if (planDetails) {
      return {
        name: planDetails.name,
        mealsPerWeek: planDetails.meals_per_week,
        daysPerWeek: planDetails.days_per_week || 5,
        totalDays: planDetails.total_days || 30,
        price: planDetails.price,
      };
    }
    
    if (userSubscription) {
      return {
        name: userSubscription.plan_name,
        mealsPerWeek: userSubscription.meals_per_week || 7,
        daysPerWeek: userSubscription.days_per_week || 5,
        totalDays: 30,
        price: userSubscription.price,
      };
    }
    
    return null;
  }, [planDetails, userSubscription]);

  // تحديث الجدول عند تغيير الخطة أو الوجبات المختارة
  useEffect(() => {
    if (plan) {
      setWeeklySchedule(generateWeeklySchedule(plan, selectedMeals));
    }
  }, [plan, selectedMeals]);

  // فتح نافذة اختيار الوجبة
  const handleScheduleMeal = (dayIndex: number, timeSlot: string, mealTime: string) => {
    setSelectedDayMeal({ dayIndex, timeSlot, mealTime });
    setShowMealSelector(true);
  };

  // اختيار وجبة وتحديث الجدول
  const handleMealSelect = (meal: any) => {
    if (!selectedDayMeal) return;

    const { dayIndex, timeSlot, mealTime } = selectedDayMeal;
    
    setSelectedMeals(prev => ({
      ...prev,
      [timeSlot]: meal
    }));

    setShowMealSelector(false);
    setSelectedDayMeal(null);
  };

  // حفظ الجدول وتحويله إلى طلبات
  const handleSaveSchedule = async () => {
    if (!plan || weeklySchedule.length === 0) {
      Alert.alert('تنبيه', 'الرجاء اختيار وجبات أولاً');
      return;
    }

    // التحقق من وجود وجبة واحدة على الأقل
    const hasMeals = weeklySchedule.some(day => 
      day.meals.some((slot: any) => slot.meal !== null)
    );

    if (!hasMeals) {
      Alert.alert('تنبيه', 'الرجاء اختيار وجبة واحدة على الأقل');
      return;
    }

    try {
      // حساب تاريخ بداية الأسبوع (الأحد القادم)
      const today = new Date();
      const currentDay = today.getDay();
      const daysUntilNextSunday = currentDay === 0 ? 0 : 7 - currentDay;
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() + daysUntilNextSunday);
      weekStart.setHours(0, 0, 0, 0);

      // 1. حفظ الجدول
      const scheduleResponse = await fetch(getSchedulesUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'user123',
          week_start_date: weekStart.toISOString(),
          schedule_data: weeklySchedule,
          status: 'confirmed'
        })
      });

      if (!scheduleResponse.ok) {
        throw new Error('فشل في حفظ الجدول');
      }

      const scheduleData: any = await scheduleResponse.json();
      const scheduleId = scheduleData.schedule.schedule_id;

      // 2. تحويل الجدول إلى طلبات
      const ordersResponse = await fetch(`${getSchedulesUrl()}/${scheduleId}/convert-to-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!ordersResponse.ok) {
        throw new Error('فشل في إنشاء الطلبات');
      }

      const ordersData: any = await ordersResponse.json();

      Alert.alert(
        'تم بنجاح! ✅',
        `تم حفظ الجدول وإنشاء ${ordersData.total_orders} طلب\n\nيمكنك متابعة طلباتك من قسم الطلبات`,
        [
          { text: 'حسناً', style: 'default' }
        ]
      );

      // مسح الوجبات المختارة من الذاكرة والتخزين
      setSelectedMeals({});
      await AsyncStorage.removeItem('selectedMeals');
      console.log('🗑️ تم مسح الوجبات المحفوظة بعد إنشاء الطلبات');
      
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'حدث خطأ أثناء حفظ الجدول');
      console.error('Error saving schedule:', error);
    }
  };

  // مسح جميع الوجبات المختارة
  const handleClearAllMeals = async () => {
    Alert.alert(
      'تأكيد المسح',
      'هل أنت متأكد من مسح جميع الوجبات المختارة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'مسح الكل', 
          style: 'destructive',
          onPress: async () => {
            setSelectedMeals({});
            await AsyncStorage.removeItem('selectedMeals');
            console.log('🗑️ تم مسح جميع الوجبات المختارة');
            Alert.alert('تم المسح', 'تم مسح جميع الوجبات المختارة بنجاح');
          }
        }
      ]
    );
  };

  // إذا لم يكن هناك اشتراك نشط
  if (isLoadingSubscription || isLoadingApiMeals) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>
            {isLoadingSubscription ? 'جاري تحميل اشتراكك...' : 'جاري تحميل الوجبات...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!userSubscription) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={80} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>لا يوجد اشتراك نشط</Text>
          <Text style={styles.emptyDescription}>
            يرجى الاشتراك في إحدى خططنا للبدء في جدولة وجباتك
          </Text>
          <TouchableOpacity style={styles.subscribeButton}>
            <Text style={styles.subscribeButtonText}>استعرض الخطط</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // الانتقال لتفاصيل الوجبة عند الضغط عليها في الشريط العلوي
  const handleMealSelection = (meal: Meal) => {
    router.push(`/meal-details/${meal.id}` as any);
  };

  const renderPlanCard = (planKey: string, planData: Plan) => (
    <TouchableOpacity
      key={planKey}
      style={[
        styles.planCard,
        selectedPlan === planKey && styles.selectedPlanCard,
      ]}
      onPress={() => setSelectedPlan(planKey)}
    >
      <View style={styles.planHeader}>
        <Text style={styles.planName}>{planData.name}</Text>
        <Text style={styles.planPrice}>{planData.price} ريال</Text>
      </View>
      <View style={styles.planDetails}>
        <View style={styles.planDetail}>
          <Ionicons name="restaurant" size={16} color="#22C55E" />
          <Text style={styles.planDetailText}>{planData.mealsPerWeek} وجبة/أسبوع</Text>
        </View>
        <View style={styles.planDetail}>
          <Ionicons name="calendar" size={16} color="#3B82F6" />
          <Text style={styles.planDetailText}>{planData.daysPerWeek} أيام/أسبوع</Text>
        </View>
        <View style={styles.planDetail}>
          <Ionicons name="time" size={16} color="#F59E0B" />
          <Text style={styles.planDetailText}>{planData.totalDays} يوم/شهر</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMealSelector = (meal: Meal) => {
    const isSelected = Object.values(selectedMeals).some(m => m.id === meal.id);
    
    return (
      <TouchableOpacity
        key={meal.id}
        style={[
          styles.mealSelectorCard,
          isSelected && styles.selectedMealCard,
        ]}
        onPress={() => handleMealSelection(meal)}
      >
        <View style={styles.mealImageContainer}>
          {meal.image_url ? (
            <Image 
              source={{ uri: meal.image_url }} 
              style={styles.mealImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.mealEmoji}>{meal.image}</Text>
          )}
        </View>
        <View style={styles.mealSelectorInfo}>
          <Text style={styles.mealSelectorName}>{meal.name}</Text>
          <Text style={styles.mealSelectorCategory}>{meal.category}</Text>
          <View style={styles.mealSelectorMeta}>
            <Text style={styles.mealSelectorCalories}>{meal.calories} سعرة</Text>
            <Text style={styles.mealSelectorTime}>{meal.prepTime}</Text>
          </View>
        </View>
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderDaySchedule = (dayData: ScheduleDay, dayIndex: number) => {
    // الحصول على عدد الوجبات اليومية من الجدول
    const mealsPerDay = dayData.mealsPerDay || 1;
    
    // تحديد الوجبات المتاحة حسب عدد الوجبات اليومية
    const availableMealTimes = mealTimes.filter((timeSlot, index) => {
      if (mealsPerDay === 1) return timeSlot.id === 'breakfast'; // فطور فقط
      if (mealsPerDay === 2) return timeSlot.id === 'breakfast' || timeSlot.id === 'lunch'; // فطور + غداء
      if (mealsPerDay >= 3) return timeSlot.id === 'breakfast' || timeSlot.id === 'lunch' || timeSlot.id === 'dinner'; // فطور + غداء + عشاء
      return false;
    });
    
    return (
      <View key={dayIndex} style={styles.dayCard}>
        <View style={styles.dayHeader}>
          <View>
            <Text style={styles.dayName}>{dayData.day}</Text>
            <Text style={styles.dayMealsCount}>{mealsPerDay} وجبة يومياً</Text>
          </View>
          <Text style={styles.dayDate}>{dayData.date}</Text>
        </View>
        
        <View style={styles.mealsContainer}>
          {availableMealTimes.map((timeSlot) => {
            const scheduledMeal = dayData.meals.find((m: any) => m.time === timeSlot.id);
            
            return (
              <TouchableOpacity
                key={timeSlot.id}
                style={[
                  styles.timeSlot,
                  scheduledMeal?.meal && styles.scheduledTimeSlot,
                  !scheduledMeal?.meal && styles.emptyTimeSlot,
                ]}
                onPress={() => handleScheduleMeal(dayIndex, `${dayData.day}-${timeSlot.id}`, timeSlot.id)}
              >
                <View style={styles.timeSlotHeader}>
                  <Text style={styles.timeSlotIcon}>{timeSlot.icon}</Text>
                  <View style={styles.timeSlotInfo}>
                    <Text style={styles.timeSlotName}>{timeSlot.name}</Text>
                    <Text style={styles.timeSlotTime}>{timeSlot.time}</Text>
                  </View>
                </View>
                
                {scheduledMeal?.meal ? (
                  <View style={styles.scheduledMeal}>
                    <View style={styles.scheduledMealImageContainer}>
                      {scheduledMeal.meal.image_url ? (
                        <Image 
                          source={{ uri: scheduledMeal.meal.image_url }} 
                          style={styles.scheduledMealImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <Text style={styles.scheduledMealEmoji}>{scheduledMeal.meal.image}</Text>
                      )}
                    </View>
                    <View style={styles.scheduledMealInfo}>
                      <Text style={styles.scheduledMealName}>{scheduledMeal.meal.name}</Text>
                      <Text style={styles.scheduledMealMeta}>
                        {scheduledMeal.meal.calories} سعرة • {scheduledMeal.meal.prepTime}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.emptySlot}>
                    <Ionicons name="add-circle-outline" size={24} color="#9CA3AF" />
                    <Text style={styles.emptySlotText}>اختر وجبة</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>جدولة الوجبات</Text>
          <TouchableOpacity style={styles.helpButton}>
            <Ionicons name="help-circle-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Current Plan Card - من API */}
        {plan && userSubscription && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>خطتك الحالية</Text>
            <View style={[styles.planCard, styles.selectedPlanCard]}>
              <View style={styles.planHeader}>
                <View>
                  <Text style={styles.planName}>{userSubscription.plan_name}</Text>
                  <Text style={styles.planStatus}>
                    {userSubscription.status === 'active' ? '✓ نشط' : '⏸ غير نشط'}
                  </Text>
                </View>
                <Text style={styles.planPrice}>{userSubscription.price} ريال</Text>
              </View>
              <View style={styles.planDetails}>
                <View style={styles.planDetail}>
                  <Ionicons name="restaurant" size={16} color="#22C55E" />
                  <Text style={styles.planDetailText}>
                    {Math.floor(plan.mealsPerWeek / plan.daysPerWeek)} وجبة يومياً
                  </Text>
                </View>
                <View style={styles.planDetail}>
                  <Ionicons name="calendar" size={16} color="#3B82F6" />
                  <Text style={styles.planDetailText}>{plan.daysPerWeek} أيام/أسبوع</Text>
                </View>
                <View style={styles.planDetail}>
                  <Ionicons name="checkmark-circle" size={16} color="#F59E0B" />
                  <Text style={styles.planDetailText}>{plan.mealsPerWeek} وجبة/أسبوع</Text>
                </View>
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planInfoText}>
                  📅 تاريخ التجديد: {new Date(userSubscription.next_billing_date).toLocaleDateString('ar-SA')}
                </Text>
                <Text style={styles.planMealTypes}>
                  {Math.floor(plan.mealsPerWeek / plan.daysPerWeek) === 1 && '🌅 فطور فقط'}
                  {Math.floor(plan.mealsPerWeek / plan.daysPerWeek) === 2 && '🌅 فطور + ☀️ غداء'}
                  {Math.floor(plan.mealsPerWeek / plan.daysPerWeek) >= 3 && '🌅 فطور + ☀️ غداء + 🌙 عشاء'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Selected Plan Summary */}
        {plan && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>ملخص خطتك</Text>
            <View style={styles.summaryContent}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>الخطة المختارة</Text>
                <Text style={styles.summaryValue}>{plan.name}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>عدد الوجبات المختارة</Text>
                <Text style={styles.summaryValue}>{selectedMeals.length} / {plan.mealsPerWeek}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>الأيام النشطة</Text>
                <Text style={styles.summaryValue}>{plan.daysPerWeek} أيام</Text>
              </View>
            </View>
          </View>
        )}

        {/* Meal Selection */}
        {plan && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>اختر وجباتك</Text>
                <Text style={styles.sectionSubtitle}>
                  {availableMeals.length} وجبة متاحة من القائمة
                </Text>
              </View>
              <View style={styles.mealSelectionActions}>
                <Text style={styles.sectionSubtitle}>
                  {Object.keys(selectedMeals).length} مختارة
                </Text>
                {Object.keys(selectedMeals).length > 0 && (
                  <TouchableOpacity 
                    style={styles.clearButton}
                    onPress={handleClearAllMeals}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    <Text style={styles.clearButtonText}>مسح الكل</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
            {availableMeals.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {availableMeals.map(renderMealSelector)}
              </ScrollView>
            ) : (
              <View style={styles.noMealsContainer}>
                <Ionicons name="restaurant-outline" size={48} color="#D1D5DB" />
                <Text style={styles.noMealsText}>لا توجد وجبات متاحة حالياً</Text>
                <Text style={styles.noMealsSubtext}>يرجى التواصل مع الإدارة لإضافة وجبات</Text>
              </View>
            )}
          </View>
        )}

        {/* Weekly Schedule */}
        {plan && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>جدولك الأسبوعي</Text>
              <View style={styles.weekNavigation}>
                <TouchableOpacity 
                  style={styles.navButton}
                  onPress={() => setCurrentWeek(Math.max(0, currentWeek - 1))}
                >
                  <Ionicons name="chevron-back" size={20} color="#6B7280" />
                </TouchableOpacity>
                <Text style={styles.weekText}>الأسبوع {currentWeek + 1}</Text>
                <TouchableOpacity 
                  style={styles.navButton}
                  onPress={() => setCurrentWeek(currentWeek + 1)}
                >
                  <Ionicons name="chevron-forward" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>
            
            {weeklySchedule.map((dayData, index) => renderDaySchedule(dayData, index))}
          </View>
        )}

        {/* Action Buttons */}
        {plan && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSaveSchedule}>
              <Ionicons name="save" size={20} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>حفظ الجدول</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Ionicons name="share" size={20} color="#22C55E" />
              <Text style={styles.shareButtonText}>مشاركة الجدول</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* نافذة اختيار الوجبة */}
      <Modal
        visible={showMealSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMealSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                اختر وجبة {selectedDayMeal && mealTimes.find(m => m.id === selectedDayMeal.mealTime)?.name}
              </Text>
              <TouchableOpacity onPress={() => setShowMealSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.mealsListContainer}>
              {availableMeals
                .filter((meal: Meal) => {
                  if (!selectedDayMeal) return false;
                  const timeSlot = mealTimes.find(m => m.id === selectedDayMeal.mealTime);
                  // التحقق من وجود suitableFor قبل استخدام includes
                  return meal.suitableFor?.includes(timeSlot?.id as MealTime || 'breakfast') ?? true;
                })
                .map((meal: Meal) => (
                  <TouchableOpacity
                    key={meal.id}
                    style={styles.mealCard}
                    onPress={() => handleMealSelect(meal)}
                  >
                    <View style={styles.mealCardImageContainer}>
                      {meal.image_url ? (
                        <Image 
                          source={{ uri: meal.image_url }} 
                          style={styles.mealCardImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <Text style={styles.mealCardEmoji}>{meal.image}</Text>
                      )}
                    </View>
                    <View style={styles.mealCardInfo}>
                      <Text style={styles.mealCardName}>{meal.name}</Text>
                      <Text style={styles.mealCardMeta}>
                        {meal.calories} سعرة • {meal.prepTime}
                      </Text>
                      {meal.tags && meal.tags.length > 0 && (
                        <View style={styles.mealCardTags}>
                          {meal.tags.map((tag: string, idx: number) => (
                            <View key={idx} style={styles.mealTag}>
                              <Text style={styles.mealTagText}>{tag}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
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
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  mealSelectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 4,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
    width: 200,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedPlanCard: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
    shadowColor: '#22C55E',
    shadowOpacity: 0.1,
    elevation: 4,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  planPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  planDetails: {
    gap: 8,
  },
  planDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planDetailText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  planStatus: {
    fontSize: 13,
    color: '#22C55E',
    fontWeight: '600',
    marginTop: 4,
  },
  planInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  planInfoText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  planMealTypes: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  summaryContent: {
    gap: 12,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  mealSelectorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 150,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    position: 'relative',
  },
  selectedMealCard: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  mealImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  mealImage: {
    width: '100%',
    height: '100%',
  },
  mealEmoji: {
    fontSize: 32,
    textAlign: 'center',
  },
  mealSelectorInfo: {
    alignItems: 'center',
  },
  mealSelectorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  mealSelectorCategory: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  mealSelectorMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  mealSelectorCalories: {
    fontSize: 10,
    color: '#EF4444',
  },
  mealSelectorTime: {
    fontSize: 10,
    color: '#6B7280',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#F9FAFB',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  subscribeButton: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  subscribeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  weekNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginHorizontal: 16,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dayName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  dayMealsCount: {
    fontSize: 12,
    color: '#22C55E',
    fontWeight: '600',
    marginTop: 2,
  },
  dayDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  mealsContainer: {
    gap: 12,
  },
  timeSlot: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  emptyTimeSlot: {
    borderStyle: 'dashed',
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  scheduledTimeSlot: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  timeSlotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeSlotIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  timeSlotInfo: {
    flex: 1,
  },
  timeSlotName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  timeSlotTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  scheduledMeal: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scheduledMealImageContainer: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  scheduledMealImage: {
    width: '100%',
    height: '100%',
  },
  scheduledMealEmoji: {
    fontSize: 24,
  },
  scheduledMealInfo: {
    flex: 1,
  },
  scheduledMealName: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    marginBottom: 2,
  },
  scheduledMealMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  emptySlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  emptySlotText: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 6,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22C55E',
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#22C55E',
    paddingVertical: 16,
    borderRadius: 12,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22C55E',
    marginLeft: 8,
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
    paddingTop: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  mealsListContainer: {
    padding: 20,
  },
  mealCard: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mealCardImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  mealCardImage: {
    width: '100%',
    height: '100%',
  },
  mealCardEmoji: {
    fontSize: 40,
  },
  mealCardInfo: {
    flex: 1,
  },
  mealCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  mealCardMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  mealCardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  mealTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mealTagText: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '600',
  },
  noMealsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 12,
  },
  noMealsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
    textAlign: 'center',
  },
  noMealsSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
});
