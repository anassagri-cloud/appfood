// معادلات حساب السعرات الحرارية والماكروز

export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'cut' | 'bulk' | 'maintain';

export interface HealthProfileInput {
  gender: Gender;
  age: number;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface NutritionResults {
  bmr: number; // معدل الأيض الأساسي
  tdee: number; // إجمالي استهلاك الطاقة اليومي
  targetCalories: number; // السعرات المستهدفة حسب الهدف
  carbs: number; // جرام
  protein: number; // جرام
  fat: number; // جرام
}

/**
 * حساب BMR باستخدام معادلة Mifflin-St Jeor
 * الأكثر دقة للعصر الحديث
 */
export function calculateBMR(
  gender: Gender,
  age: number,
  weight: number,
  height: number
): number {
  if (gender === 'male') {
    // للرجال: BMR = (10 × الوزن بالكيلو) + (6.25 × الطول بالسم) - (5 × العمر) + 5
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    // للنساء: BMR = (10 × الوزن بالكيلو) + (6.25 × الطول بالسم) - (5 × العمر) - 161
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

/**
 * حساب TDEE (إجمالي استهلاك الطاقة اليومي)
 * بضرب BMR في معامل النشاط
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const activityMultipliers = {
    sedentary: 1.2, // قليل جداً (مكتبي)
    light: 1.375, // خفيف (تمرين 1-3 أيام/أسبوع)
    moderate: 1.55, // متوسط (تمرين 3-5 أيام/أسبوع)
    active: 1.725, // نشط (تمرين 6-7 أيام/أسبوع)
    very_active: 1.9, // نشط جداً (تمرين مكثف يومياً)
  };

  return Math.round(bmr * activityMultipliers[activityLevel]);
}

/**
 * تحديد السعرات المستهدفة حسب الهدف
 */
export function calculateTargetCalories(tdee: number, goal: Goal): number {
  switch (goal) {
    case 'cut': // تنشيف (خسارة دهون)
      return Math.round(tdee - 500); // عجز 500 سعرة
    case 'bulk': // زيادة عضل
      return Math.round(tdee + 300); // فائض 300 سعرة
    case 'maintain': // ثبات
    default:
      return tdee;
  }
}

/**
 * حساب توزيع الماكروز (كارب، بروتين، دهون)
 */
export function calculateMacros(
  targetCalories: number,
  weight: number,
  goal: Goal
): { carbs: number; protein: number; fat: number } {
  // البروتين: 2g لكل كيلو من وزن الجسم (ثابت لجميع الأهداف)
  const proteinGrams = Math.round(weight * 2);
  const proteinCalories = proteinGrams * 4; // 4 سعرات لكل جرام بروتين

  // الدهون: تختلف حسب الهدف
  let fatPercentage: number;
  if (goal === 'cut') {
    fatPercentage = 0.25; // 25% من السعرات
  } else if (goal === 'bulk') {
    fatPercentage = 0.3; // 30% من السعرات
  } else {
    fatPercentage = 0.27; // 27% من السعرات
  }

  const fatCalories = targetCalories * fatPercentage;
  const fatGrams = Math.round(fatCalories / 9); // 9 سعرات لكل جرام دهون

  // الكارب: الباقي من السعرات
  const carbCalories = targetCalories - proteinCalories - fatCalories;
  const carbGrams = Math.round(carbCalories / 4); // 4 سعرات لكل جرام كارب

  return {
    carbs: Math.max(0, carbGrams),
    protein: proteinGrams,
    fat: Math.max(0, fatGrams),
  };
}

/**
 * الدالة الرئيسية لحساب كل شيء
 */
export function calculateNutrition(input: HealthProfileInput): NutritionResults {
  const bmr = calculateBMR(input.gender, input.age, input.weight, input.height);
  const tdee = calculateTDEE(bmr, input.activityLevel);
  const targetCalories = calculateTargetCalories(tdee, input.goal);
  const macros = calculateMacros(targetCalories, input.weight, input.goal);

  return {
    bmr: Math.round(bmr),
    tdee,
    targetCalories,
    ...macros,
  };
}

/**
 * تسميات عربية للاستخدام في الواجهة
 */
export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: 'قليل جداً (مكتبي)',
  light: 'خفيف (1-3 أيام/أسبوع)',
  moderate: 'متوسط (3-5 أيام/أسبوع)',
  active: 'نشط (6-7 أيام/أسبوع)',
  very_active: 'نشط جداً (تمرين مكثف)',
};

export const goalLabels: Record<Goal, string> = {
  cut: 'تنشيف (خسارة دهون)',
  bulk: 'زيادة عضل',
  maintain: 'ثبات الوزن',
};
