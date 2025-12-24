import { API_CONFIG } from '../config/api';

export type Category = {
  id: number | string;
  name: string;
  icon: string;
  color: string;
  order: number;
  isActive: boolean;
};

const API_BASE_URL = API_CONFIG.BASE_URL;

// Get all categories
export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: any = await response.json();
    if (data.success && data.categories) {
      return data.categories;
    }
    
    throw new Error('Failed to fetch categories');
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

// Get single category
export const fetchCategory = async (id: number | string): Promise<Category> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: any = await response.json();
    if (data.success && data.category) {
      return data.category;
    }
    
    throw new Error('Failed to fetch category');
  } catch (error) {
    console.error('Error fetching category:', error);
    throw error;
  }
};

// Create new category
export const createCategory = async (
  category: Omit<Category, 'id' | 'order'>
): Promise<Category> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(category),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: any = await response.json();
    if (data.success && data.category) {
      return data.category;
    }
    
    throw new Error('Failed to create category');
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

// Update category
export const updateCategory = async (
  id: number | string,
  updates: Partial<Omit<Category, 'id'>>
): Promise<Category> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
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
    if (data.success && data.category) {
      return data.category;
    }
    
    throw new Error('Failed to update category');
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

// Reorder categories
export const reorderCategories = async (
  categories: { id: number | string; order: number }[]
): Promise<Category[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/reorder`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ categories }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: any = await response.json();
    if (data.success && data.categories) {
      return data.categories;
    }
    
    throw new Error('Failed to reorder categories');
  } catch (error) {
    console.error('Error reordering categories:', error);
    throw error;
  }
};

// Delete category
export const deleteCategory = async (id: number | string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: any = await response.json();
    if (!data.success) {
      throw new Error('Failed to delete category');
    }
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};

// Get active categories only (for display)
export const fetchActiveCategories = async (): Promise<Category[]> => {
  try {
    const categories = await fetchCategories();
    return categories.filter(cat => cat.isActive);
  } catch (error) {
    console.error('Error fetching active categories:', error);
    throw error;
  }
};
