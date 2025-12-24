import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

type NutritionRingChartProps = {
  calories?: number;
  carbs?: number;
  protein?: number;
  fat?: number;
  maxCalories?: number;
  maxCarbs?: number;
  maxProtein?: number;
  maxFat?: number;
  size?: number;
};

export default function NutritionRingChart({
  calories,
  carbs,
  protein,
  fat,
  maxCalories = 2000,
  maxCarbs = 250,
  maxProtein = 150,
  maxFat = 65,
  size = 140,
}: NutritionRingChartProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // حساب نسب التقدم
  const carbsProgress = carbs ? (carbs / maxCarbs) * 100 : 0;
  const proteinProgress = protein ? (protein / maxProtein) * 100 : 0;
  const fatProgress = fat ? (fat / maxFat) * 100 : 0;

  // حساب offset لكل حلقة
  const getStrokeDashoffset = (progress: number) => {
    return circumference - (progress / 100) * circumference;
  };

  // الأنصاف الثلاثة للحلقة
  const thirdCircumference = circumference / 3;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          {/* دائرة الخلفية الرمادية */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* حلقة الكربوهيدرات (أحمر) - الثلث الأول */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#EF4444"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${thirdCircumference} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="round"
            opacity={carbs ? 1 : 0.3}
          />

          {/* حلقة البروتين (أخضر) - الثلث الثاني */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#22C55E"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${thirdCircumference} ${circumference}`}
            strokeDashoffset={-thirdCircumference}
            strokeLinecap="round"
            opacity={protein ? 1 : 0.3}
          />

          {/* حلقة الدهون (أصفر) - الثلث الثالث */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#FACC15"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${thirdCircumference} ${circumference}`}
            strokeDashoffset={-thirdCircumference * 2}
            strokeLinecap="round"
            opacity={fat ? 1 : 0.3}
          />
        </G>
      </Svg>

      {/* النص في المنتصف */}
      <View style={styles.centerContent}>
        {calories ? (
          <>
            <Text style={styles.caloriesNumber}>{calories}</Text>
            <Text style={styles.caloriesLabel}>سعرة</Text>
          </>
        ) : (
          <Text style={styles.emptyState}>–</Text>
        )}
      </View>

      {/* أسطورة الألوان */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
          <Text style={styles.legendText}>
            {carbs ? `${carbs}g` : '–'}
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#22C55E' }]} />
          <Text style={styles.legendText}>
            {protein ? `${protein}g` : '–'}
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FACC15' }]} />
          <Text style={styles.legendText}>
            {fat ? `${fat}g` : '–'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  caloriesNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111827',
  },
  caloriesLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  emptyState: {
    fontSize: 40,
    color: '#D1D5DB',
    fontWeight: '300',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
    paddingHorizontal: 10,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    gap: 5,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '700',
  },
  legendValue: {
    fontWeight: 'bold',
    color: '#111827',
    fontSize: 13,
  },
});
