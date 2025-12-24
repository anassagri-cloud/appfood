import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useUISettings, UISettings } from '../../contexts/UISettingsContext';
import { colors } from '../../theme/colors';

export default function UICustomizationScreen() {
  const { settings, loading, updateSettings, updateSection } = useUISettings();
  const [activeTab, setActiveTab] = useState<'colors' | 'homepage' | 'categories' | 'cards' | 'banner' | 'branding'>('colors');
  const [saving, setSaving] = useState(false);

  // Local state for editing
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateSettings(localSettings!);
      Alert.alert('نجح!', 'تم حفظ التغييرات بنجاح');
    } catch (error) {
      Alert.alert('خطأ', 'فشل حفظ التغييرات');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSection = async (section: keyof UISettings) => {
    try {
      setSaving(true);
      await updateSection(section, localSettings![section]);
      Alert.alert('نجح!', 'تم حفظ التغييرات بنجاح');
    } catch (error) {
      Alert.alert('خطأ', 'فشل حفظ التغييرات');
    } finally {
      setSaving(false);
    }
  };

  const updateLocalSetting = (section: string, field: string, value: any) => {
    setLocalSettings(prev => {
      if (!prev) return prev;
      const currentSection = prev[section as keyof UISettings];
      if (typeof currentSection === 'object' && currentSection !== null) {
        return {
          ...prev,
          [section]: {
            ...currentSection,
            [field]: value,
          },
        };
      }
      return prev;
    });
  };

  const renderColorPicker = (label: string, section: string, field: string, value: string) => (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={styles.colorPickerContainer}>
        <View style={[styles.colorPreview, { backgroundColor: value }]} />
        <TextInput
          style={styles.colorInput}
          value={value}
          onChangeText={(text) => updateLocalSetting(section, field, text)}
          placeholder="#000000"
          placeholderTextColor="#9CA3AF"
        />
      </View>
    </View>
  );

  const renderTextInput = (label: string, section: string, field: string, value: string, multiline = false) => (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <TextInput
        style={[styles.textInput, multiline && styles.textInputMultiline]}
        value={value}
        onChangeText={(text) => updateLocalSetting(section, field, text)}
        placeholder={label}
        placeholderTextColor="#9CA3AF"
        multiline={multiline}
        textAlign="right"
      />
    </View>
  );

  const renderSwitch = (label: string, section: string, field: string, value: boolean) => (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={(val) => updateLocalSetting(section, field, val)}
        trackColor={{ false: '#D1D5DB', true: colors.green }}
        thumbColor={value ? '#FFFFFF' : '#F3F4F6'}
      />
    </View>
  );

  if (loading || !localSettings) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>جاري التحميل...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تخصيص الواجهة</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={saving}>
          <Text style={styles.saveButtonText}>{saving ? 'جاري الحفظ...' : 'حفظ'}</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'colors' && styles.activeTab]}
          onPress={() => setActiveTab('colors')}
        >
          <Text style={[styles.tabText, activeTab === 'colors' && styles.activeTabText]}>الألوان</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'homepage' && styles.activeTab]}
          onPress={() => setActiveTab('homepage')}
        >
          <Text style={[styles.tabText, activeTab === 'homepage' && styles.activeTabText]}>الصفحة الرئيسية</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'categories' && styles.activeTab]}
          onPress={() => setActiveTab('categories')}
        >
          <Text style={[styles.tabText, activeTab === 'categories' && styles.activeTabText]}>التصنيفات</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cards' && styles.activeTab]}
          onPress={() => setActiveTab('cards')}
        >
          <Text style={[styles.tabText, activeTab === 'cards' && styles.activeTabText]}>البطاقات</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'banner' && styles.activeTab]}
          onPress={() => setActiveTab('banner')}
        >
          <Text style={[styles.tabText, activeTab === 'banner' && styles.activeTabText]}>البانر</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'branding' && styles.activeTab]}
          onPress={() => setActiveTab('branding')}
        >
          <Text style={[styles.tabText, activeTab === 'branding' && styles.activeTabText]}>الهوية</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ألوان الواجهة الأساسية</Text>
            {renderColorPicker('اللون الرئيسي', 'colors', 'primary', localSettings.colors.primary)}
            {renderColorPicker('اللون الثانوي', 'colors', 'secondary', localSettings.colors.secondary)}
            {renderColorPicker('خلفية البطاقات', 'colors', 'cardBackground', localSettings.colors.cardBackground)}
            {renderColorPicker('لون الأزرار', 'colors', 'buttonColor', localSettings.colors.buttonColor)}
            {renderColorPicker('لون شريط التنقل', 'colors', 'tabBarColor', localSettings.colors.tabBarColor)}
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('colors')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ الألوان</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Homepage Tab */}
        {activeTab === 'homepage' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>تخصيص الصفحة الرئيسية</Text>
            {renderTextInput('رسالة الترحيب', 'homepage', 'greetingText', localSettings.homepage.greetingText)}
            {renderTextInput('النص الفرعي', 'homepage', 'subGreetingText', localSettings.homepage.subGreetingText)}
            {renderTextInput('نص البحث', 'homepage', 'searchPlaceholder', localSettings.homepage.searchPlaceholder)}
            {renderSwitch('إظهار أيقونة الإعدادات', 'homepage', 'showSettingsIcon', localSettings.homepage.showSettingsIcon)}
            {renderSwitch('إظهار أيقونة الإشعارات', 'homepage', 'showNotificationsIcon', localSettings.homepage.showNotificationsIcon)}
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('homepage')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ إعدادات الصفحة الرئيسية</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>إدارة التصنيفات</Text>
            <Text style={styles.sectionDescription}>يمكنك تعديل التصنيفات، الأيقونات، والألوان</Text>
            
            {localSettings.categories.map((category, index) => (
              <View key={category.id} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryEmoji}>{category.icon}</Text>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Switch
                    value={category.isActive}
                    onValueChange={(val) => {
                      const newCategories = [...localSettings.categories];
                      newCategories[index].isActive = val;
                      setLocalSettings(prev => ({ ...prev!, categories: newCategories }));
                    }}
                    trackColor={{ false: '#D1D5DB', true: colors.green }}
                    thumbColor={category.isActive ? '#FFFFFF' : '#F3F4F6'}
                  />
                </View>
                <View style={styles.categoryInputs}>
                  <TextInput
                    style={styles.categoryInput}
                    value={category.name}
                    onChangeText={(text) => {
                      const newCategories = [...localSettings.categories];
                      newCategories[index].name = text;
                      setLocalSettings(prev => ({ ...prev!, categories: newCategories }));
                    }}
                    placeholder="اسم التصنيف"
                    placeholderTextColor="#9CA3AF"
                    textAlign="right"
                  />
                  <TextInput
                    style={[styles.categoryInput, styles.emojiInput]}
                    value={category.icon}
                    onChangeText={(text) => {
                      const newCategories = [...localSettings.categories];
                      newCategories[index].icon = text;
                      setLocalSettings(prev => ({ ...prev!, categories: newCategories }));
                    }}
                    placeholder="🥗"
                    placeholderTextColor="#9CA3AF"
                    textAlign="center"
                    maxLength={2}
                  />
                  <View style={styles.colorPickerContainer}>
                    <View style={[styles.colorPreview, { backgroundColor: category.color }]} />
                    <TextInput
                      style={styles.colorInput}
                      value={category.color}
                      onChangeText={(text) => {
                        const newCategories = [...localSettings.categories];
                        newCategories[index].color = text;
                        setLocalSettings(prev => ({ ...prev!, categories: newCategories }));
                      }}
                      placeholder="#000000"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                </View>
              </View>
            ))}
            
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('categories')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ التصنيفات</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Meal Cards Tab */}
        {activeTab === 'cards' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>تخصيص بطاقات الوجبات</Text>
            {renderSwitch('إظهار التقييم (⭐)', 'mealCards', 'showRating', localSettings.mealCards.showRating)}
            {renderSwitch('إظهار السعر', 'mealCards', 'showPrice', localSettings.mealCards.showPrice)}
            {renderSwitch('إظهار السعرات الحرارية', 'mealCards', 'showCalories', localSettings.mealCards.showCalories)}
            {renderSwitch('إظهار وقت التحضير', 'mealCards', 'showPrepTime', localSettings.mealCards.showPrepTime)}
            {renderSwitch('إظهار زر الإضافة (+)', 'mealCards', 'showAddButton', localSettings.mealCards.showAddButton)}
            {renderColorPicker('لون زر الإضافة', 'mealCards', 'addButtonColor', localSettings.mealCards.addButtonColor)}
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('mealCards')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ إعدادات البطاقات</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Banner Tab */}
        {activeTab === 'banner' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>العروض الترويجية</Text>
            {renderSwitch('تفعيل البانر', 'promotionalBanner', 'isEnabled', localSettings.promotionalBanner.isEnabled)}
            {renderTextInput('عنوان العرض', 'promotionalBanner', 'title', localSettings.promotionalBanner.title)}
            {renderTextInput('وصف العرض', 'promotionalBanner', 'subtitle', localSettings.promotionalBanner.subtitle)}
            {renderColorPicker('لون الخلفية', 'promotionalBanner', 'backgroundColor', localSettings.promotionalBanner.backgroundColor)}
            {renderColorPicker('لون النص', 'promotionalBanner', 'textColor', localSettings.promotionalBanner.textColor)}
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('promotionalBanner')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ إعدادات البانر</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Branding Tab */}
        {activeTab === 'branding' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>الهوية التجارية</Text>
            {renderTextInput('اسم التطبيق', 'branding', 'appName', localSettings.branding.appName)}
            {renderTextInput('رابط الشعار', 'branding', 'logoUrl', localSettings.branding.logoUrl || '')}
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>أسلوب الأيقونات</Text>
              <View style={styles.iconStyleButtons}>
                <TouchableOpacity
                  style={[
                    styles.iconStyleButton,
                    localSettings.branding.iconStyle === 'flat' && styles.iconStyleButtonActive
                  ]}
                  onPress={() => updateLocalSetting('branding', 'iconStyle', 'flat')}
                >
                  <Text style={[
                    styles.iconStyleButtonText,
                    localSettings.branding.iconStyle === 'flat' && styles.iconStyleButtonTextActive
                  ]}>Flat</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.iconStyleButton,
                    localSettings.branding.iconStyle === 'rounded' && styles.iconStyleButtonActive
                  ]}
                  onPress={() => updateLocalSetting('branding', 'iconStyle', 'rounded')}
                >
                  <Text style={[
                    styles.iconStyleButtonText,
                    localSettings.branding.iconStyle === 'rounded' && styles.iconStyleButtonTextActive
                  ]}>Rounded</Text>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity
              style={styles.sectionSaveButton}
              onPress={() => handleSaveSection('branding')}
              disabled={saving}
            >
              <Text style={styles.sectionSaveButtonText}>حفظ الهوية التجارية</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.gray,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  saveButton: {
    backgroundColor: colors.green,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  tabsContainer: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.green,
  },
  tabText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.green,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLabel: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  colorPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorInput: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 14,
    color: colors.text,
    minWidth: 100,
  },
  textInput: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 14,
    color: colors.text,
    flex: 1,
    marginLeft: 12,
  },
  textInputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  categoryInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryInput: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  emojiInput: {
    flex: 0,
    width: 60,
    textAlign: 'center',
  },
  iconStyleButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconStyleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  iconStyleButtonActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  iconStyleButtonText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  iconStyleButtonTextActive: {
    color: colors.white,
  },
  sectionSaveButton: {
    backgroundColor: colors.green,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  sectionSaveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
