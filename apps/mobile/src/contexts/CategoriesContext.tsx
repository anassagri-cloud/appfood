import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchCategories, type Category } from '../services/categories';

interface CategoriesContextType {
  categories: Category[];
  activeCategories: Category[];
  isLoading: boolean;
  error: string | null;
  refreshCategories: () => Promise<void>;
  addCategory: (category: Category) => void;
  updateCategoryInContext: (id: number, updates: Partial<Category>) => void;
  removeCategoryFromContext: (id: number) => void;
  reorderCategories: (newCategories: Category[]) => void;
}

const CategoriesContext = createContext<CategoriesContextType | undefined>(undefined);

export const CategoriesProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchCategories();
      setCategories(data.sort((a, b) => a.order - b.order));
      console.log('✅ Categories loaded in context:', data.length);
    } catch (err) {
      console.error('❌ Error loading categories:', err);
      setError('فشل في تحميل التصنيفات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const refreshCategories = async () => {
    await loadCategories();
  };

  const addCategory = (category: Category) => {
    setCategories(prev => [...prev, category].sort((a, b) => a.order - b.order));
    console.log('✅ Category added to context:', category.name);
  };

  const updateCategoryInContext = (id: number, updates: Partial<Category>) => {
    setCategories(prev =>
      prev.map(cat => (cat.id === id ? { ...cat, ...updates } : cat))
    );
    console.log('✅ Category updated in context:', id);
  };

  const removeCategoryFromContext = (id: number) => {
    setCategories(prev => prev.filter(cat => cat.id !== id));
    console.log('✅ Category removed from context:', id);
  };

  const reorderCategories = (newCategories: Category[]) => {
    setCategories(newCategories);
    console.log('✅ Categories reordered in context');
  };

  const activeCategories = categories.filter(cat => cat.isActive);

  const value: CategoriesContextType = {
    categories,
    activeCategories,
    isLoading,
    error,
    refreshCategories,
    addCategory,
    updateCategoryInContext,
    removeCategoryFromContext,
    reorderCategories,
  };

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
};

export const useCategories = () => {
  const context = useContext(CategoriesContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoriesProvider');
  }
  return context;
};
