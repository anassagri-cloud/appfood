import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Types
export interface UIColors {
  primary: string;
  secondary: string;
  cardBackground: string;
  buttonColor: string;
  tabBarColor: string;
}

export interface HomepageSettings {
  greetingText: string;
  subGreetingText: string;
  searchPlaceholder: string;
  showSettingsIcon: boolean;
  showNotificationsIcon: boolean;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  order: number;
  isActive: boolean;
}

export interface MealCardSettings {
  showRating: boolean;
  showPrice: boolean;
  showCalories: boolean;
  showPrepTime: boolean;
  showAddButton: boolean;
  addButtonColor: string;
}

export interface PromotionalBanner {
  isEnabled: boolean;
  title: string;
  subtitle: string;
  backgroundColor: string;
  textColor: string;
}

export interface Branding {
  logoUrl: string | null;
  appName: string;
  fontFamily: string;
  iconStyle: 'flat' | 'rounded';
}

export interface UISettings {
  colors: UIColors;
  homepage: HomepageSettings;
  categories: Category[];
  mealCards: MealCardSettings;
  promotionalBanner: PromotionalBanner;
  branding: Branding;
}

interface UISettingsContextType {
  settings: UISettings | null;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
  updateSettings: (updates: Partial<UISettings>) => Promise<void>;
  updateSection: (section: keyof UISettings, data: any) => Promise<void>;
}

// Default settings
const defaultSettings: UISettings = {
  colors: {
    primary: '#22C55E',
    secondary: '#F59E0B',
    cardBackground: '#FFFFFF',
    buttonColor: '#22C55E',
    tabBarColor: '#FFFFFF',
  },
  homepage: {
    greetingText: 'مرحباً بك!',
    subGreetingText: 'ما الذي تريد تناوله اليوم؟',
    searchPlaceholder: 'ابحث عن وجبة صحية...',
    showSettingsIcon: true,
    showNotificationsIcon: true,
  },
  categories: [
    { id: 1, name: 'السلطات', icon: '🥗', color: '#22C55E', order: 1, isActive: true },
    { id: 2, name: 'البروتينات', icon: '🍖', color: '#F59E0B', order: 2, isActive: true },
    { id: 3, name: 'الحساء', icon: '🍲', color: '#EF4444', order: 3, isActive: true },
    { id: 4, name: 'العصائر', icon: '🥤', color: '#3B82F6', order: 4, isActive: true },
  ],
  mealCards: {
    showRating: true,
    showPrice: true,
    showCalories: true,
    showPrepTime: true,
    showAddButton: true,
    addButtonColor: '#22C55E',
  },
  promotionalBanner: {
    isEnabled: true,
    title: 'اشترك في الخطة الشهرية',
    subtitle: 'وفر حتى 30% على جميع الوجبات',
    backgroundColor: '#22C55E',
    textColor: '#FFFFFF',
  },
  branding: {
    logoUrl: null,
    appName: 'Healthy Food',
    fontFamily: 'System',
    iconStyle: 'rounded',
  },
};

const UISettingsContext = createContext<UISettingsContextType | undefined>(undefined);

// Helper to get API base URL
const getApiBaseUrl = () => {
  if (Platform.OS === 'web') {
    return 'http://localhost:8083';
  }
  
  // For native, use the Expo host IP
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:8083`;
  }
  
  return 'http://localhost:8083';
};

export const UISettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UISettings | null>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/ui-settings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();
      if (data.success && data.settings) {
        // Fix categories if it's an object instead of array
        const normalizedSettings = { ...data.settings };
        if (normalizedSettings.categories && !Array.isArray(normalizedSettings.categories)) {
          normalizedSettings.categories = Object.values(normalizedSettings.categories);
        }
        setSettings(normalizedSettings);
      }
    } catch (err: any) {
      console.error('Error fetching UI settings:', err);
      setError(err.message);
      // Keep using default settings on error
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<UISettings>) => {
    try {
      setError(null);
      
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/ui-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();
      if (data.success && data.settings) {
        // Fix categories if it's an object instead of array
        const normalizedSettings = { ...data.settings };
        if (normalizedSettings.categories && !Array.isArray(normalizedSettings.categories)) {
          normalizedSettings.categories = Object.values(normalizedSettings.categories);
        }
        setSettings(normalizedSettings);
      }
    } catch (err: any) {
      console.error('Error updating UI settings:', err);
      setError(err.message);
      throw err;
    }
  };

  const updateSection = async (section: keyof UISettings, data: any) => {
    try {
      setError(null);
      
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/ui-settings/${section}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData: any = await response.json();
      if (responseData.success && responseData.settings) {
        // Fix categories if it's an object instead of array
        const normalizedSettings = { ...responseData.settings };
        if (normalizedSettings.categories && !Array.isArray(normalizedSettings.categories)) {
          normalizedSettings.categories = Object.values(normalizedSettings.categories);
        }
        setSettings(normalizedSettings);
      }
    } catch (err: any) {
      console.error('Error updating UI settings section:', err);
      setError(err.message);
      throw err;
    }
  };

  const refreshSettings = async () => {
    await fetchSettings();
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <UISettingsContext.Provider
      value={{
        settings,
        loading,
        error,
        refreshSettings,
        updateSettings,
        updateSection,
      }}
    >
      {children}
    </UISettingsContext.Provider>
  );
};

export const useUISettings = () => {
  const context = useContext(UISettingsContext);
  if (context === undefined) {
    throw new Error('useUISettings must be used within a UISettingsProvider');
  }
  return context;
};
