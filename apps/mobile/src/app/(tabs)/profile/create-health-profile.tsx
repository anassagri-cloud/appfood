import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  Gender,
  ActivityLevel,
  Goal,
  calculateNutrition,
  activityLabels,
  goalLabels,
} from '../../../utils/nutritionCalculator';
import { getUsersUrl } from '../../../config/api';

const MOCK_USER_ID = 'user123';

export default function CreateHealthProfileScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // بيانات النموذج
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<Goal>('maintain');

  const totalSteps = 6;

  const handleNext = () => {
    // التحقق من صحة البيانات في الخطوات الرقمية
    if (currentStep === 2 && (!age || parseInt(age) < 10 || parseInt(age) > 120)) {
      Alert.alert('خطأ', 'الرجاء إدخال عمر صحيح (10-120 سنة)');
      return;
    }
    if (currentStep === 3 && (!height || parseInt(height) < 100 || parseInt(height) > 250)) {
      Alert.alert('خطأ', 'الرجاء إدخال طول صحيح (100-250 سم)');
      return;
    }
    if (currentStep === 4 && (!weight || parseInt(weight) < 30 || parseInt(weight) > 300)) {
      Alert.alert('خطأ', 'الرجاء إدخال وزن صحيح (30-300 كجم)');
      return;
    }

    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);

      // حساب النتائج
      const results = calculateNutrition({
        gender,
        age: parseInt(age),
        height: parseInt(height),
        weight: parseInt(weight),
        activityLevel,
        goal,
      });

      // إرسال البيانات إلى API
      const response = await fetch(`${getUsersUrl()}/${MOCK_USER_ID}/health-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender,
          age: parseInt(age),
          height: parseInt(height),
          weight: parseInt(weight),
          activity_level: activityLevel,
          goal,
          bmr: results.bmr,
          tdee: results.tdee,
          target_calories: results.targetCalories,
          carbs: results.carbs,
          protein: results.protein,
          fat: results.fat,
        }),
      });

      if (!response.ok) {
        throw new Error('فشل في حفظ الملف الصحي');
      }

      Alert.alert(
        'تم بنجاح! 🎉',
        `تم إنشاء ملفك الصحي\n\nالسعرات اليومية: ${results.targetCalories} سعرة\nالبروتين: ${results.protein}g\nالكارب: ${results.carbs}g\nالدهون: ${results.fat}g`,
        [
          {
            text: 'حسناً',
            onPress: () => router.replace('/(tabs)/profile'),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating health profile:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء حفظ الملف الصحي. حاول مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="male-female" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>ما هو جنسك؟</Text>
            <Text style={styles.stepDescription}>يساعدنا في حساب احتياجاتك بدقة</Text>

            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={[styles.optionButton, gender === 'male' && styles.optionButtonActive]}
                onPress={() => setGender('male')}
              >
                <Ionicons
                  name="male"
                  size={32}
                  color={gender === 'male' ? '#FFFFFF' : '#22C55E'}
                />
                <Text
                  style={[styles.optionText, gender === 'male' && styles.optionTextActive]}
                >
                  ذكر
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionButton, gender === 'female' && styles.optionButtonActive]}
                onPress={() => setGender('female')}
              >
                <Ionicons
                  name="female"
                  size={32}
                  color={gender === 'female' ? '#FFFFFF' : '#F472B6'}
                />
                <Text
                  style={[styles.optionText, gender === 'female' && styles.optionTextActive]}
                >
                  أنثى
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="calendar" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>كم عمرك؟</Text>
            <Text style={styles.stepDescription}>أدخل عمرك بالسنوات</Text>

            <TextInput
              style={styles.numericInput}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              placeholder="مثال: 25"
              placeholderTextColor="#9CA3AF"
              maxLength={3}
            />
            <Text style={styles.inputUnit}>سنة</Text>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="resize" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>ما هو طولك؟</Text>
            <Text style={styles.stepDescription}>أدخل طولك بالسنتيمترات</Text>

            <TextInput
              style={styles.numericInput}
              value={height}
              onChangeText={setHeight}
              keyboardType="number-pad"
              placeholder="مثال: 175"
              placeholderTextColor="#9CA3AF"
              maxLength={3}
            />
            <Text style={styles.inputUnit}>سم</Text>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="barbell" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>ما هو وزنك؟</Text>
            <Text style={styles.stepDescription}>أدخل وزنك الحالي بالكيلوجرام</Text>

            <TextInput
              style={styles.numericInput}
              value={weight}
              onChangeText={setWeight}
              keyboardType="number-pad"
              placeholder="مثال: 75"
              placeholderTextColor="#9CA3AF"
              maxLength={3}
            />
            <Text style={styles.inputUnit}>كجم</Text>
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="fitness" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>ما مستوى نشاطك؟</Text>
            <Text style={styles.stepDescription}>اختر المستوى الأقرب لنمط حياتك</Text>

            <View style={styles.listOptionsContainer}>
              {(Object.keys(activityLabels) as ActivityLevel[]).map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.listOption,
                    activityLevel === level && styles.listOptionActive,
                  ]}
                  onPress={() => setActivityLevel(level)}
                >
                  <View style={styles.radioButton}>
                    {activityLevel === level && <View style={styles.radioButtonInner} />}
                  </View>
                  <Text
                    style={[
                      styles.listOptionText,
                      activityLevel === level && styles.listOptionTextActive,
                    ]}
                  >
                    {activityLabels[level]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 6:
        return (
          <View style={styles.stepContent}>
            <Ionicons name="trophy" size={64} color="#22C55E" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>ما هو هدفك؟</Text>
            <Text style={styles.stepDescription}>اختر هدفك الصحي</Text>

            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={[styles.goalButton, goal === 'cut' && styles.goalButtonActive]}
                onPress={() => setGoal('cut')}
              >
                <Ionicons
                  name="trending-down"
                  size={32}
                  color={goal === 'cut' ? '#FFFFFF' : '#EF4444'}
                />
                <Text style={[styles.goalText, goal === 'cut' && styles.goalTextActive]}>
                  تنشيف
                </Text>
                <Text style={[styles.goalSubtext, goal === 'cut' && styles.goalSubtextActive]}>
                  خسارة دهون
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.goalButton, goal === 'bulk' && styles.goalButtonActive]}
                onPress={() => setGoal('bulk')}
              >
                <Ionicons
                  name="trending-up"
                  size={32}
                  color={goal === 'bulk' ? '#FFFFFF' : '#3B82F6'}
                />
                <Text style={[styles.goalText, goal === 'bulk' && styles.goalTextActive]}>
                  زيادة عضل
                </Text>
                <Text style={[styles.goalSubtext, goal === 'bulk' && styles.goalSubtextActive]}>
                  بناء العضلات
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.goalButton, goal === 'maintain' && styles.goalButtonActive]}
                onPress={() => setGoal('maintain')}
              >
                <Ionicons
                  name="remove"
                  size={32}
                  color={goal === 'maintain' ? '#FFFFFF' : '#22C55E'}
                />
                <Text style={[styles.goalText, goal === 'maintain' && styles.goalTextActive]}>
                  ثبات
                </Text>
                <Text
                  style={[styles.goalSubtext, goal === 'maintain' && styles.goalSubtextActive]}
                >
                  الحفاظ على الوزن
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إنشئ ملفك الصحي</Text>
        <View style={styles.backButton} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(currentStep / totalSteps) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>
          الخطوة {currentStep} من {totalSteps}
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <TouchableOpacity
          style={[styles.nextButton, isLoading && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.nextButtonText}>
                {currentStep === totalSteps ? 'حفظ وإنهاء' : 'التالي'}
              </Text>
              {currentStep < totalSteps && (
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
              )}
            </>
          )}
        </TouchableOpacity>
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  stepContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  stepIcon: {
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 40,
    textAlign: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    width: '100%',
  },
  optionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionButtonActive: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 12,
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
  numericInput: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 20,
    minWidth: 200,
    borderWidth: 2,
    borderColor: '#22C55E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputUnit: {
    fontSize: 24,
    color: '#6B7280',
    marginTop: 16,
  },
  listOptionsContainer: {
    width: '100%',
    gap: 12,
  },
  listOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
  },
  listOptionActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#22C55E',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22C55E',
  },
  listOptionText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  listOptionTextActive: {
    fontWeight: '600',
    color: '#22C55E',
  },
  goalButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  goalButtonActive: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  goalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
  },
  goalTextActive: {
    color: '#FFFFFF',
  },
  goalSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  goalSubtextActive: {
    color: '#FFFFFF',
    opacity: 0.9,
  },
  navigationContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  nextButton: {
    backgroundColor: '#22C55E',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonDisabled: {
    opacity: 0.6,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
