// ============================================
// Shared TypeScript Interfaces & Types
// ============================================

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  statusCode?: number;
}

// Category Types
export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  categories: Category[];
}

// Meal Types
export interface Meal {
  id: string;
  name: string;
  description: string;
  image: string;
  image_url?: string;
  price: string;
  calories: number;
  prepTime: string;
  rating: number;
  category?: string;
  isPopular?: boolean;
  suitableFor?: string[];
  ingredients?: string[];
  nutritionInfo?: NutritionInfo;
}

export interface NutritionInfo {
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sodium?: number;
}

export interface MealsResponse {
  meals: Meal[];
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: 'user' | 'admin';
  createdAt?: string;
}

export interface AuthUser {
  jwt: string;
  user: User;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: 'order' | 'subscription' | 'payment' | 'promotion' | 'system';
  priority: 'high' | 'medium' | 'low';
  title_ar: string;
  title_en?: string;
  body_ar: string;
  body_en?: string;
  icon?: string;
  color?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
}

// Order Types
export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  deliveryAddress?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItem {
  mealId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface OrdersResponse {
  orders: Order[];
}

// Subscription Types
export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // days
  features: string[];
  isActive: boolean;
}

export interface SubscriptionsResponse {
  subscriptions: Subscription[];
}

export interface SubscriptionPlansResponse {
  plans: SubscriptionPlan[];
}

// Address Types
export interface Address {
  id: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  building?: string;
  floor?: string;
  apartment?: string;
  isDefault: boolean;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface AddressesResponse {
  addresses: Address[];
}

// UI Settings Types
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

export interface UISettings {
  colors: UIColors;
  homepage: HomepageSettings;
  categories: Category[];
  mealCards: MealCardSettings;
  promotionalBanner: PromotionalBanner;
}

// Admin Stats Types
export interface StatCard {
  id: string;
  title: string;
  value: string | number;
  icon: string;
  color: string;
  change?: number; // percentage
}

export interface MenuItem {
  id: string;
  title: string;
  route: string;
  icon: string;
  color: string;
  badge?: number;
}

export interface Activity {
  id: string;
  type: 'order' | 'user' | 'payment' | 'subscription' | 'system';
  title: string;
  description: string;
  time: string;
  icon: string;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'date';
  placeholder?: string;
  required?: boolean;
  validation?: any;
}

// Pagination Types
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Filter Types
export interface FilterOptions {
  category?: string;
  priceRange?: [number, number];
  rating?: number;
  isPopular?: boolean;
  searchQuery?: string;
}

// Error Types
export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

// Component Props Types
export interface BaseComponentProps {
  style?: any;
  testID?: string;
}

export interface LoadingProps extends BaseComponentProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
}

export interface ErrorProps extends BaseComponentProps {
  error: AppError | Error | string;
  onRetry?: () => void;
}

// Navigation Types
export type RootStackParamList = {
  '(tabs)': undefined;
  admin: undefined;
  subscriptions: undefined;
  'meal-details/[id]': { id: string };
  checkout: undefined;
  orders: undefined;
  favorites: undefined;
  notifications: undefined;
  language: undefined;
  help: undefined;
  about: undefined;
};

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;
