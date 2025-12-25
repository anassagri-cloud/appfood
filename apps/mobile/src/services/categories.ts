import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

const STORAGE_KEY = '@categories_storage';

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  order: number;
  isActive: boolean;
}

// Default categories
const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'السلطات',
    icon: '🥗',
    color: '#22C55E',
    order: 1,
    isActive: true,
  },
  {
    id: 2,
    name: 'البروتينات',
    icon: '🍖',
    color: '#F59E0B',
    order: 2,
    isActive: true,
  },
  {
    id: 3,
    name: 'الحساء',
    icon: '🍲',
    color: '#EF4444',
    order: 3,
    isActive: true,
  },
  {
    id: 4,
    name: 'العصائر',
    icon: '🥤',
    color: '#3B82F6',
    order: 4,
    isActive: true,
  },
  {
    id: 5,
    name: 'حلويات',
    icon: '🍰',
    color: '#EC4899',
    order: 5,
    isActive: true,
  },
];

// Helper functions for AsyncStorage
const loadFromStorage = async (): Promise<Category[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading categories from storage:', error);
    return [];
  }
};

const saveToStorage = async (categories: Category[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    console.log('✅ Categories saved to storage');
  } catch (error) {
    console.error('Error saving categories to storage:', error);
  }
};

// Fetch all categories
export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.categories) {
      // حفظ في AsyncStorage كنسخة احتياطية
      await saveToStorage(data.categories);
      return data.categories;
    }
    
    throw new Error('Invalid API response');
  } catch (error) {
    console.log('📱 Loading categories from local storage...');
    
    // محاولة التحميل من AsyncStorage
    let categories = await loadFromStorage();
    
    // إذا لم توجد بيانات، استخدم البيانات الافتراضية
    if (!categories || categories.length === 0) {
      console.log('💡 No categories found, using default categories');
      categories = DEFAULT_CATEGORIES;
      await saveToStorage(categories);
    }
    
    console.log('✅ Categories loaded:', categories.length);
    return categories;
  }
};

// Fetch only active categories
export const fetchActiveCategories = async (): Promise<Category[]> => {
  const categories = await fetchCategories();
  return categories.filter(cat => cat.isActive).sort((a, b) => a.order - b.order);
};

// Create new category
export const createCategory = async (
  category: Omit<Category, 'id' | 'order'>
): Promise<Category> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.category) {
      return data.category;
    }
    
    throw new Error('Failed to create category');
  } catch (error) {
    console.log('📱 Saving category to local storage...');
    
    // Fallback: حفظ محلياً
    const categories = await loadFromStorage();
    const newCategory: Category = {
      ...category,
      id: Date.now(), // ID مؤقت
      order: categories.length + 1,
    };
    
    categories.push(newCategory);
    await saveToStorage(categories);
    
    console.log('✅ Category created:', newCategory);
    return newCategory;
  }
};

// Update category
export const updateCategory = async (
  id: number,
  updates: Partial<Category>
): Promise<Category> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.category) {
      return data.category;
    }
    
    throw new Error('Failed to update category');
  } catch (error) {
    console.log('📱 Updating category in local storage...');
    
    // Fallback: تحديث محلياً
    const categories = await loadFromStorage();
    const index = categories.findIndex(c => c.id === id);
    
    if (index !== -1) {
      categories[index] = { ...categories[index], ...updates };
      await saveToStorage(categories);
      
      console.log('✅ Category updated:', categories[index]);
      return categories[index];
    }
    
    throw new Error('Category not found');
  }
};

// Delete category
export const deleteCategory = async (id: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error('Failed to delete category');
    }
  } catch (error) {
    console.log('📱 Deleting category from local storage...');
    
    // Fallback: حذف محلياً
    const categories = await loadFromStorage();
    const filtered = categories.filter(c => c.id !== id);
    await saveToStorage(filtered);
    
    console.log('✅ Category deleted');
  }
};

// Update categories order (bulk)
export const updateCategoriesOrder = async (
  categories: Category[]
): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categories }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error('Failed to update categories order');
    }
  } catch (error) {
    console.log('📱 Updating categories order in local storage...');
    
    // Fallback: تحديث الترتيب محلياً
    await saveToStorage(categories);
    console.log('✅ Categories order updated');
  }
};
