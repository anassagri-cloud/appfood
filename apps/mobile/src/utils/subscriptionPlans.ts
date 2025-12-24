// Shared subscription plans data across the app
export interface SubscriptionPlan {
  id: string;
  name: string;
  nameEn: string;
  mealsPerWeek: number;
  daysPerWeek: number;
  totalDays: number;
  price: number;
  description: string;
  features: string[];
  color: string;
  icon: string;
  isActive: boolean;
  subscribers?: number;
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'basic',
    name: 'الخطة الأساسية',
    nameEn: 'Basic Plan',
    mealsPerWeek: 5,
    daysPerWeek: 5,
    totalDays: 30,
    price: 299,
    description: 'مثالية للأفراد الذين يبحثون عن خيار صحي',
    features: [
      '5 وجبات في الأسبوع',
      '5 أيام توصيل',
      'خيارات متنوعة',
      'دعم فني',
    ],
    color: '#3B82F6',
    icon: 'fast-food',
    isActive: true,
    subscribers: 124,
  },
  {
    id: 'premium',
    name: 'الخطة المميزة',
    nameEn: 'Premium Plan',
    mealsPerWeek: 10,
    daysPerWeek: 7,
    totalDays: 30,
    price: 499,
    description: 'للأشخاص النشطين الذين يريدون تغطية كاملة',
    features: [
      '10 وجبات في الأسبوع',
      'توصيل يومي',
      'وجبات مخصصة',
      'استشارة غذائية',
      'دعم فني مخصص',
    ],
    color: '#8B5CF6',
    icon: 'star',
    isActive: true,
    subscribers: 89,
  },
  {
    id: 'family',
    name: 'خطة العائلة',
    nameEn: 'Family Plan',
    mealsPerWeek: 20,
    daysPerWeek: 7,
    totalDays: 30,
    price: 799,
    description: 'الأفضل للعائلات الكبيرة',
    features: [
      '20 وجبة في الأسبوع',
      'توصيل يومي',
      'وجبات للعائلة',
      'خصومات خاصة',
      'استشارة غذائية عائلية',
      'دعم فني على مدار الساعة',
    ],
    color: '#F59E0B',
    icon: 'people',
    isActive: true,
    subscribers: 56,
  },
];

// Helper function to get plan by ID
export const getPlanById = (planId: string): SubscriptionPlan | undefined => {
  return subscriptionPlans.find(plan => plan.id === planId);
};

// Helper function to get active plans only
export const getActivePlans = (): SubscriptionPlan[] => {
  return subscriptionPlans.filter(plan => plan.isActive);
};

// Helper function to calculate total revenue
export const calculateTotalRevenue = (plans: SubscriptionPlan[]): number => {
  return plans.reduce((sum, plan) => sum + (plan.price * (plan.subscribers || 0)), 0);
};

// Helper function to calculate total subscribers
export const calculateTotalSubscribers = (plans: SubscriptionPlan[]): number => {
  return plans.reduce((sum, plan) => sum + (plan.subscribers || 0), 0);
};
