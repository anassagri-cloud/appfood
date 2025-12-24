const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8083;

// Database file path
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize database
let db = {
  users: [],
  meals: [],
  addresses: [],
  orders: [],
  subscriptions: [],
  health_profiles: [],
  notifications: [],
  notificationTemplates: [],
  notificationSettings: [],
  notificationLogs: [],
  scheduledNotifications: []
};

// Load database from file if exists
if (fs.existsSync(DB_FILE)) {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    db = JSON.parse(data);
    
    // Ensure health_profiles exists (for backwards compatibility)
    if (!db.health_profiles) {
      db.health_profiles = [];
    }
    
    // Ensure notification tables exist
    if (!db.notifications) db.notifications = [];
    if (!db.notificationTemplates) db.notificationTemplates = [];
    if (!db.notificationSettings) db.notificationSettings = [];
    if (!db.notificationLogs) db.notificationLogs = [];
    if (!db.scheduledNotifications) db.scheduledNotifications = [];
    
    console.log('✅ Database loaded from file');
  } catch (error) {
    console.error('Error loading database:', error.message);
  }
} else {
  // Initialize with sample data
  db = {
    users: [
      {
        user_id: 'user123',
        first_name: 'أحمد',
        last_name: 'محمد',
        email: 'ahmed@example.com',
        phone: '+966501234567',
        date_of_birth: '1990-01-15',
        gender: 'male',
        avatar_url: null,
        created_at: new Date().toISOString()
      }
    ],
    meals: [
      { id: 1, name: 'سلطة الكينوا الصحية', description: 'كينوا، خضار طازجة، جبن فيتا، صلصة الليمون', price: 45, calories: 320, protein: 12, carbs: 45, fat: 8, category: 'السلطات', rating: 4.8, is_available: 1, created_at: new Date().toISOString() },
      { id: 2, name: 'سلمون مشوي مع الخضار', description: 'سلمون طازج، بروكلي، جزر، بطاطا حلوة', price: 65, calories: 450, protein: 35, carbs: 30, fat: 20, category: 'البروتينات', rating: 4.9, is_available: 1, created_at: new Date().toISOString() },
      { id: 3, name: 'باو باو الدجاج الصحي', description: 'دجاج مشوي، خضار طازجة، صلصة الصويا الخفيفة', price: 35, calories: 380, protein: 28, carbs: 40, fat: 12, category: 'البروتينات', rating: 4.7, is_available: 1, created_at: new Date().toISOString() },
      { id: 4, name: 'بولي بوكي الخضار', description: 'أرز بني، أفوكادو، خيار، جزر، صلصة السمسم', price: 38, calories: 340, protein: 10, carbs: 55, fat: 10, category: 'السلطات', rating: 4.6, is_available: 1, created_at: new Date().toISOString() },
      { id: 5, name: 'دجاج تندوري مع الأرز البني', description: 'دجاج مشوي بتتبيلة التندوري، أرز بني، سلطة', price: 48, calories: 420, protein: 32, carbs: 45, fat: 14, category: 'البروتينات', rating: 4.8, is_available: 1, created_at: new Date().toISOString() },
      { id: 6, name: 'شوربة العدس الحمراء', description: 'عدس أحمر، خضار، بهارات صحية', price: 25, calories: 280, protein: 15, carbs: 42, fat: 5, category: 'الحساء', rating: 4.7, is_available: 1, created_at: new Date().toISOString() },
      { id: 7, name: 'سموثي البروتين الأخضر', description: 'سبانخ، موز، بروتين نباتي، حليب لوز', price: 28, calories: 220, protein: 18, carbs: 25, fat: 6, category: 'العصائر', rating: 4.5, is_available: 1, created_at: new Date().toISOString() },
      { id: 8, name: 'برجر نباتي صحي', description: 'برجر فاصوليا سوداء، خبز كامل، خضار طازجة', price: 42, calories: 390, protein: 16, carbs: 52, fat: 12, category: 'البروتينات', rating: 4.6, is_available: 1, created_at: new Date().toISOString() },
      { id: 9, name: 'باستا الحبوب الكاملة مع الخضار', description: 'باستا قمح كامل، طماطم، باذنجان، زيت زيتون', price: 40, calories: 360, protein: 14, carbs: 58, fat: 9, category: 'وجبات رئيسية', rating: 4.7, is_available: 1, created_at: new Date().toISOString() },
      { id: 10, name: 'تاكو السمك الصحي', description: 'سمك مشوي، تورتيلا ذرة، كول سلو، صلصة لايم', price: 44, calories: 370, protein: 24, carbs: 35, fat: 14, category: 'وجبات رئيسية', rating: 4.8, is_available: 1, created_at: new Date().toISOString() }
    ],
    addresses: [
      { id: 1, user_id: 'user123', title: 'المنزل', full_address: 'شارع الملك فهد، حي النخيل، الرياض', building_number: '4567', floor_number: '3', apartment_number: '12', district: 'النخيل', city: 'الرياض', postal_code: '12345', special_instructions: 'بجوار مسجد النور', is_default: 1, created_at: new Date().toISOString() },
      { id: 2, user_id: 'user123', title: 'العمل', full_address: 'طريق الملك عبدالعزيز، حي العليا، الرياض', building_number: '890', floor_number: '7', apartment_number: '45', district: 'العليا', city: 'الرياض', postal_code: '11564', special_instructions: 'برج الأعمال - المدخل الشرقي', is_default: 0, created_at: new Date().toISOString() }
    ],
    orders: [
      { id: 1, user_id: 'user123', address_id: 1, total_amount: 110, delivery_fee: 15, status: 'delivered', notes: 'توصيل سريع من فضلك', items: [{ meal_id: 1, meal_name: 'سلطة الكينوا الصحية', quantity: 1, price: 45 }, { meal_id: 2, meal_name: 'سلمون مشوي مع الخضار', quantity: 1, price: 65 }], created_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    subscriptions: []
  };
  saveDatabase();
  console.log('✅ Database initialized with sample data');
}

// Save database to file
function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error.message);
  }
}

// Middleware
app.use(cors({
  origin: '*', // Allow all origins (for development)
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ==================== MEALS ENDPOINTS ====================

// Get all meals
app.get('/api/restaurant/meals', (req, res) => {
  try {
    const meals = db.meals.filter(m => m.is_available === 1);
    res.json({ success: true, meals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get meal by ID
app.get('/api/restaurant/meals/:id', (req, res) => {
  try {
    const { id } = req.params;
    const meal = db.meals.find(m => m.id === parseInt(id));
    
    if (!meal) {
      return res.status(404).json({ success: false, error: 'Meal not found' });
    }
    
    res.json({ success: true, meal });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add new meal
app.post('/api/restaurant/meals', (req, res) => {
  try {
    const { name, description, price, calories, protein, carbs, fat, category, image_url, image, rating, prepTime, status } = req.body;
    
    const newMeal = {
      id: db.meals.length > 0 ? Math.max(...db.meals.map(m => m.id)) + 1 : 1,
      name,
      description,
      price,
      calories: calories || 0,
      protein: protein || 0,
      carbs: carbs || 0,
      fat: fat || 0,
      category: category || 'السلطات',
      image_url: image_url || null,
      image: image || '🍽️',
      prepTime: prepTime || '15 دقيقة',
      status: status || 'متاح',
      rating: rating || 4.5,
      is_available: 1,
      created_at: new Date().toISOString()
    };
    
    db.meals.push(newMeal);
    saveDatabase();
    
    res.json({ success: true, id: newMeal.id, meal: newMeal });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update meal
app.put('/api/restaurant/meals/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, calories, protein, carbs, fat, category, image_url, image, rating, is_available, prepTime, status } = req.body;
    
    const mealIndex = db.meals.findIndex(m => m.id === parseInt(id));
    
    if (mealIndex === -1) {
      return res.status(404).json({ success: false, error: 'Meal not found' });
    }
    
    db.meals[mealIndex] = {
      ...db.meals[mealIndex],
      name: name || db.meals[mealIndex].name,
      description: description || db.meals[mealIndex].description,
      price: price || db.meals[mealIndex].price,
      calories: calories || db.meals[mealIndex].calories,
      protein: protein || db.meals[mealIndex].protein,
      carbs: carbs || db.meals[mealIndex].carbs,
      fat: fat || db.meals[mealIndex].fat,
      category: category || db.meals[mealIndex].category,
      image_url: image_url !== undefined ? image_url : db.meals[mealIndex].image_url,
      image: image || db.meals[mealIndex].image,
      prepTime: prepTime || db.meals[mealIndex].prepTime,
      status: status || db.meals[mealIndex].status,
      rating: rating || db.meals[mealIndex].rating,
      is_available: is_available !== undefined ? is_available : db.meals[mealIndex].is_available,
      updated_at: new Date().toISOString()
    };
    
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete meal
app.delete('/api/restaurant/meals/:id', (req, res) => {
  try {
    const { id } = req.params;
    const mealIndex = db.meals.findIndex(m => m.id === parseInt(id));
    
    if (mealIndex === -1) {
      return res.status(404).json({ success: false, error: 'Meal not found' });
    }
    
    db.meals.splice(mealIndex, 1);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== USERS ENDPOINTS ====================

// Get user info
app.get('/api/users', (req, res) => {
  try {
    const { user_id } = req.query;
    const user = db.users.find(u => u.user_id === user_id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create or update user
app.post('/api/users', (req, res) => {
  try {
    const { user_id, first_name, last_name, email, phone, date_of_birth, gender } = req.body;
    
    const userIndex = db.users.findIndex(u => u.user_id === user_id);
    
    if (userIndex !== -1) {
      // Update existing user
      db.users[userIndex] = {
        ...db.users[userIndex],
        first_name,
        last_name,
        email,
        phone,
        date_of_birth,
        gender,
        updated_at: new Date().toISOString()
      };
    } else {
      // Create new user
      db.users.push({
        user_id,
        first_name,
        last_name,
        email,
        phone,
        date_of_birth,
        gender,
        created_at: new Date().toISOString()
      });
    }
    
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all users with stats (Admin)
app.get('/api/users/all', (req, res) => {
  try {
    const { status, search } = req.query;
    
    let users = db.users.map(user => {
      // Get user subscriptions
      const userSubscriptions = db.subscriptions.filter(s => s.user_id === user.user_id);
      const activeSubscription = userSubscriptions.find(s => s.status === 'active');
      
      // Get user orders
      const userOrders = db.orders.filter(o => o.user_id === user.user_id);
      const totalOrders = userOrders.length;
      const totalSpent = userOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      
      // Get user payments
      const userPayments = db.payments ? db.payments.filter(p => p.user_id === user.user_id) : [];
      
      // Determine user status
      let userStatus = 'inactive';
      if (user.is_suspended) {
        userStatus = 'suspended';
      } else if (activeSubscription) {
        userStatus = 'active';
      }
      
      return {
        ...user,
        subscription: activeSubscription ? activeSubscription.plan_name : 'بدون اشتراك',
        subscription_id: activeSubscription ? activeSubscription.id : null,
        status: userStatus,
        totalOrders,
        totalSpent,
        subscriptionsCount: userSubscriptions.length,
        paymentsCount: userPayments.length
      };
    });
    
    // Filter by status
    if (status && status !== 'all') {
      users = users.filter(u => u.status === status);
    }
    
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(u => 
        u.first_name?.toLowerCase().includes(searchLower) ||
        u.last_name?.toLowerCase().includes(searchLower) ||
        u.email?.toLowerCase().includes(searchLower) ||
        u.phone?.includes(search)
      );
    }
    
    res.json({ 
      success: true, 
      users,
      total: users.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user details with full history
app.get('/api/users/:user_id/details', (req, res) => {
  try {
    const { user_id } = req.params;
    
    const user = db.users.find(u => u.user_id === user_id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Get subscriptions history
    const subscriptions = db.subscriptions.filter(s => s.user_id === user_id);
    
    // Get orders history
    const orders = db.orders.filter(o => o.user_id === user_id);
    
    // Get payments history
    const payments = db.payments ? db.payments.filter(p => p.user_id === user_id) : [];
    
    // Get addresses
    const addresses = db.addresses ? db.addresses.filter(a => a.user_id === user_id) : [];
    
    // Calculate stats
    const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const activeSubscription = subscriptions.find(s => s.status === 'active');
    
    res.json({
      success: true,
      user: {
        ...user,
        stats: {
          totalOrders: orders.length,
          completedOrders,
          totalSpent,
          subscriptionsCount: subscriptions.length,
          paymentsCount: payments.length,
          addressesCount: addresses.length
        }
      },
      subscriptions,
      orders,
      payments,
      addresses,
      activeSubscription
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update user info (Admin)
app.patch('/api/users/:user_id', (req, res) => {
  try {
    const { user_id } = req.params;
    const updates = req.body;
    
    const userIndex = db.users.findIndex(u => u.user_id === user_id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Update user
    db.users[userIndex] = {
      ...db.users[userIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    saveDatabase();
    res.json({ 
      success: true, 
      user: db.users[userIndex],
      message: 'User updated successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// HEALTH PROFILES ENDPOINTS
// ============================================

// Create or update health profile
app.post('/api/users/:user_id/health-profile', (req, res) => {
  try {
    const { user_id } = req.params;
    const {
      gender,
      age,
      height,
      weight,
      activity_level,
      goal,
      bmr,
      tdee,
      target_calories,
      carbs,
      protein,
      fat
    } = req.body;

    // Check if user exists
    const user = db.users.find(u => u.user_id === user_id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Check if profile already exists
    const existingProfileIndex = db.health_profiles.findIndex(
      hp => hp.user_id === user_id
    );

    const profileData = {
      user_id,
      gender,
      age,
      height,
      weight,
      activity_level,
      goal,
      bmr,
      tdee,
      target_calories,
      carbs,
      protein,
      fat,
      updated_at: new Date().toISOString()
    };

    if (existingProfileIndex !== -1) {
      // Update existing profile
      db.health_profiles[existingProfileIndex] = {
        ...db.health_profiles[existingProfileIndex],
        ...profileData
      };
    } else {
      // Create new profile
      profileData.id = db.health_profiles.length + 1;
      profileData.created_at = new Date().toISOString();
      db.health_profiles.push(profileData);
    }

    saveDatabase();
    res.json({
      success: true,
      profile: existingProfileIndex !== -1 
        ? db.health_profiles[existingProfileIndex] 
        : profileData,
      message: existingProfileIndex !== -1 
        ? 'Health profile updated successfully' 
        : 'Health profile created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get health profile
app.get('/api/users/:user_id/health-profile', (req, res) => {
  try {
    const { user_id } = req.params;

    const profile = db.health_profiles.find(hp => hp.user_id === user_id);
    
    if (!profile) {
      return res.status(404).json({ 
        success: false, 
        error: 'Health profile not found' 
      });
    }

    res.json({
      success: true,
      profile
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update health profile
app.patch('/api/users/:user_id/health-profile', (req, res) => {
  try {
    const { user_id } = req.params;
    const updates = req.body;

    const profileIndex = db.health_profiles.findIndex(hp => hp.user_id === user_id);
    
    if (profileIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        error: 'Health profile not found' 
      });
    }

    db.health_profiles[profileIndex] = {
      ...db.health_profiles[profileIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };

    saveDatabase();
    res.json({
      success: true,
      profile: db.health_profiles[profileIndex],
      message: 'Health profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete health profile
app.delete('/api/users/:user_id/health-profile', (req, res) => {
  try {
    const { user_id } = req.params;

    const profileIndex = db.health_profiles.findIndex(hp => hp.user_id === user_id);
    
    if (profileIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        error: 'Health profile not found' 
      });
    }

    db.health_profiles.splice(profileIndex, 1);
    saveDatabase();

    res.json({
      success: true,
      message: 'Health profile deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// END HEALTH PROFILES ENDPOINTS
// ============================================

// Suspend/Activate user
app.patch('/api/users/:user_id/status', (req, res) => {
  try {
    const { user_id } = req.params;
    const { is_suspended, reason } = req.body;
    
    const userIndex = db.users.findIndex(u => u.user_id === user_id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    db.users[userIndex] = {
      ...db.users[userIndex],
      is_suspended: is_suspended,
      suspension_reason: reason || null,
      updated_at: new Date().toISOString()
    };
    
    // If suspending, also cancel active subscriptions
    if (is_suspended) {
      db.subscriptions.forEach((sub, index) => {
        if (sub.user_id === user_id && sub.status === 'active') {
          db.subscriptions[index].status = 'suspended';
          db.subscriptions[index].updated_at = new Date().toISOString();
        }
      });
    }
    
    saveDatabase();
    res.json({ 
      success: true, 
      message: is_suspended ? 'User suspended' : 'User activated',
      user: db.users[userIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete user (soft delete)
app.delete('/api/users/:user_id', (req, res) => {
  try {
    const { user_id } = req.params;
    
    const userIndex = db.users.findIndex(u => u.user_id === user_id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Soft delete by marking as deleted
    db.users[userIndex] = {
      ...db.users[userIndex],
      is_deleted: true,
      deleted_at: new Date().toISOString()
    };
    
    // Cancel all active subscriptions
    db.subscriptions.forEach((sub, index) => {
      if (sub.user_id === user_id && sub.status === 'active') {
        db.subscriptions[index].status = 'cancelled';
        db.subscriptions[index].updated_at = new Date().toISOString();
      }
    });
    
    saveDatabase();
    res.json({ 
      success: true, 
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ADDRESSES ENDPOINTS ====================

// Get user addresses
app.get('/api/addresses', (req, res) => {
  try {
    const { user_id } = req.query;
    const addresses = db.addresses
      .filter(a => a.user_id === user_id)
      .sort((a, b) => b.is_default - a.is_default);
    res.json({ success: true, addresses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add new address
app.post('/api/addresses', (req, res) => {
  try {
    const { 
      user_id, title, full_address, building_number, floor_number, 
      apartment_number, district, city, postal_code, special_instructions, is_default 
    } = req.body;
    
    // If this is a default address, unset all other defaults for this user
    if (is_default) {
      db.addresses.forEach(a => {
        if (a.user_id === user_id) {
          a.is_default = 0;
        }
      });
    }
    
    const newAddress = {
      id: db.addresses.length > 0 ? Math.max(...db.addresses.map(a => a.id)) + 1 : 1,
      user_id,
      title,
      full_address,
      building_number,
      floor_number,
      apartment_number,
      district,
      city,
      postal_code,
      special_instructions,
      is_default: is_default ? 1 : 0,
      created_at: new Date().toISOString()
    };
    
    db.addresses.push(newAddress);
    saveDatabase();
    res.json({ success: true, id: newAddress.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update address
app.put('/api/addresses', (req, res) => {
  try {
    const { 
      id, user_id, title, full_address, building_number, floor_number,
      apartment_number, district, city, postal_code, special_instructions, is_default 
    } = req.body;
    
    const addressIndex = db.addresses.findIndex(a => a.id === parseInt(id) && a.user_id === user_id);
    
    if (addressIndex === -1) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }
    
    // If this is a default address, unset all other defaults for this user
    if (is_default) {
      db.addresses.forEach(a => {
        if (a.user_id === user_id && a.id !== parseInt(id)) {
          a.is_default = 0;
        }
      });
    }
    
    db.addresses[addressIndex] = {
      ...db.addresses[addressIndex],
      title,
      full_address,
      building_number,
      floor_number,
      apartment_number,
      district,
      city,
      postal_code,
      special_instructions,
      is_default: is_default ? 1 : 0,
      updated_at: new Date().toISOString()
    };
    
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete address
app.delete('/api/addresses', (req, res) => {
  try {
    const { id, user_id } = req.query;
    const addressIndex = db.addresses.findIndex(a => a.id === parseInt(id) && a.user_id === user_id);
    
    if (addressIndex === -1) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }
    
    db.addresses.splice(addressIndex, 1);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ORDERS ENDPOINTS ====================

// Get all orders (Admin with filters)
app.get('/api/orders', (req, res) => {
  try {
    const { user_id, status, date_from, date_to, search, payment_status } = req.query;
    let orders = [...db.orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Filter by user_id (for customer view)
    if (user_id) {
      orders = orders.filter(o => o.user_id === user_id);
    }
    
    // Filter by status
    if (status && status !== 'all') {
      orders = orders.filter(o => o.status === status);
    }
    
    // Filter by payment status
    if (payment_status && payment_status !== 'all') {
      orders = orders.filter(o => o.payment_status === payment_status);
    }
    
    // Filter by date range
    if (date_from) {
      orders = orders.filter(o => new Date(o.created_at) >= new Date(date_from));
    }
    if (date_to) {
      orders = orders.filter(o => new Date(o.created_at) <= new Date(date_to));
    }
    
    // Search by order ID or customer name
    if (search) {
      orders = orders.filter(o => {
        const customer = db.users.find(u => u.user_id === o.user_id);
        const customerName = customer ? `${customer.first_name} ${customer.last_name}` : '';
        return o.order_number?.includes(search) || 
               customerName.includes(search) ||
               o.id.toString().includes(search);
      });
    }
    
    // Enrich orders with customer data
    const enrichedOrders = orders.map(order => {
      const customer = db.users.find(u => u.user_id === order.user_id);
      const address = db.addresses.find(a => a.id === order.address_id);
      return {
        ...order,
        customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'غير معروف',
        customer_phone: customer?.phone || '',
        customer_email: customer?.email || '',
        delivery_address: address?.full_address || 'غير محدد',
      };
    });
    
    res.json({ success: true, orders: enrichedOrders, total: enrichedOrders.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get orders statistics (MUST be before /:id route)
app.get('/api/orders/stats/summary', (req, res) => {
  try {
    const { period = 'today' } = req.query;
    const now = new Date();
    let startDate;
    
    switch(period) {
      case 'today':
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      default:
        startDate = new Date(0);
    }
    
    const periodOrders = db.orders.filter(o => new Date(o.created_at) >= startDate);
    
    const stats = {
      total_orders: periodOrders.length,
      pending_orders: periodOrders.filter(o => o.status === 'pending' || o.status === 'confirmed').length,
      preparing_orders: periodOrders.filter(o => o.status === 'preparing').length,
      delivering_orders: periodOrders.filter(o => o.status === 'out_for_delivery').length,
      completed_orders: periodOrders.filter(o => o.status === 'delivered').length,
      cancelled_orders: periodOrders.filter(o => o.status === 'cancelled').length,
      total_revenue: periodOrders
        .filter(o => o.status === 'delivered' && o.payment_status === 'paid')
        .reduce((sum, o) => sum + (o.final_amount || o.total_amount), 0),
      average_order_value: periodOrders.length > 0 
        ? periodOrders.reduce((sum, o) => sum + (o.final_amount || o.total_amount), 0) / periodOrders.length 
        : 0,
      completion_rate: periodOrders.length > 0
        ? (periodOrders.filter(o => o.status === 'delivered').length / periodOrders.length * 100).toFixed(2)
        : 0,
      payment_methods: {
        cash: periodOrders.filter(o => o.payment_method === 'cash').length,
        card: periodOrders.filter(o => o.payment_method === 'card').length,
        online: periodOrders.filter(o => o.payment_method === 'online').length,
      }
    };
    
    res.json({ success: true, stats, period });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single order details
app.get('/api/orders/:id', (req, res) => {
  try {
    const orderId = req.params.id;
    
    // البحث بمعرف رقمي أو نصي (للطلبات المجدولة)
    const order = db.orders.find(o => {
      // إذا كان المعرف رقمي
      if (!isNaN(orderId)) {
        return o.id === parseInt(orderId) || o.order_id === orderId;
      }
      // إذا كان المعرف نصي (طلبات الجدول)
      return o.id === orderId || o.order_id === orderId;
    });
    
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    // Enrich with customer and address data
    const customer = db.users.find(u => u.user_id === order.user_id);
    const address = db.addresses.find(a => a.id === order.address_id);
    
    const enrichedOrder = {
      ...order,
      customer: customer || null,
      address: address || null,
    };
    
    res.json({ success: true, order: enrichedOrder });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new order
app.post('/api/orders', (req, res) => {
  try {
    const { user_id, address_id, items, total_amount, delivery_fee, notes, payment_method, subscription_id } = req.body;
    
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    const newOrder = {
      id: db.orders.length > 0 ? Math.max(...db.orders.map(o => o.id)) + 1 : 1,
      order_number: orderNumber,
      user_id,
      address_id,
      items,
      total_amount,
      delivery_fee,
      discount: 0,
      final_amount: total_amount + (delivery_fee || 0),
      status: 'pending',
      payment_method: payment_method || 'cash',
      payment_status: 'pending',
      delivery_type: 'delivery',
      delivery_driver_id: null,
      subscription_id: subscription_id || null,
      notes: notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      estimated_delivery_time: null,
      actual_delivery_time: null,
      activity_log: [
        {
          action: 'order_created',
          status: 'pending',
          description: 'تم إنشاء الطلب',
          timestamp: new Date().toISOString(),
          user: 'system'
        }
      ]
    };
    
    db.orders.push(newOrder);
    saveDatabase();
    res.json({ success: true, order: newOrder });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update order (status, payment, driver, etc.)
app.patch('/api/orders/:id', (req, res) => {
  try {
    const orderId = req.params.id;
    const updates = req.body;
    
    // البحث بمعرف رقمي أو نصي (للطلبات المجدولة)
    const orderIndex = db.orders.findIndex(o => {
      // إذا كان المعرف رقمي
      if (!isNaN(orderId)) {
        return o.id === parseInt(orderId) || o.order_id === orderId;
      }
      // إذا كان المعرف نصي (طلبات الجدول)
      return o.id === orderId || o.order_id === orderId;
    });
    
    if (orderIndex === -1) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    const order = db.orders[orderIndex];
    const oldStatus = order.status;
    
    // Update order fields
    Object.keys(updates).forEach(key => {
      if (key !== 'activity_log') {
        order[key] = updates[key];
      }
    });
    
    order.updated_at = new Date().toISOString();
    
    // Add to activity log
    if (!order.activity_log) {
      order.activity_log = [];
    }
    
    if (updates.status && updates.status !== oldStatus) {
      const statusDescriptions = {
        'pending': 'قيد المعالجة',
        'confirmed': 'تم التأكيد',
        'preparing': 'قيد التحضير',
        'ready': 'جاهز للتوصيل',
        'out_for_delivery': 'في طريق التوصيل',
        'delivered': 'تم التوصيل',
        'cancelled': 'ملغى'
      };
      
      order.activity_log.push({
        action: 'status_changed',
        status: updates.status,
        description: `تم تغيير حالة الطلب إلى: ${statusDescriptions[updates.status]}`,
        timestamp: new Date().toISOString(),
        user: updates.updated_by || 'admin'
      });
    }
    
    if (updates.activity_log_entry) {
      order.activity_log.push({
        ...updates.activity_log_entry,
        timestamp: new Date().toISOString()
      });
    }
    
    db.orders[orderIndex] = order;
    saveDatabase();
    
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== CATEGORIES ENDPOINTS ====================

// Get all categories
app.get('/api/categories', (req, res) => {
  try {
    if (!db.uiSettings || !db.uiSettings.categories) {
      // Initialize default categories
      if (!db.uiSettings) db.uiSettings = {};
      db.uiSettings.categories = [
        { id: 1, name: "السلطات", icon: "🥗", color: "#22C55E", order: 1, isActive: true },
        { id: 2, name: "البروتينات", icon: "🍖", color: "#F97316", order: 2, isActive: true },
        { id: 3, name: "الحساء", icon: "🍲", color: "#EF4444", order: 3, isActive: true },
        { id: 4, name: "العصائر", icon: "🥤", color: "#3B82F6", order: 4, isActive: true },
        { id: 5, name: "الحلويات الصحية", icon: "🍓", color: "#EC4899", order: 5, isActive: true }
      ];
      saveDatabase();
    }
    
    // Sort by order
    const categories = [...db.uiSettings.categories].sort((a, b) => a.order - b.order);
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single category
app.get('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (!db.uiSettings || !db.uiSettings.categories) {
      return res.status(404).json({ success: false, error: 'Categories not found' });
    }
    
    const category = db.uiSettings.categories.find(c => c.id === parseInt(id) || c.id === id);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }
    
    res.json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new category
app.post('/api/categories', (req, res) => {
  try {
    const { name, icon, color, isActive } = req.body;
    
    if (!name || !icon || !color) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    
    if (!db.uiSettings) db.uiSettings = {};
    if (!db.uiSettings.categories) db.uiSettings.categories = [];
    
    const newId = db.uiSettings.categories.length > 0 
      ? Math.max(...db.uiSettings.categories.map(c => c.id)) + 1 
      : 1;
    
    const newCategory = {
      id: newId,
      name,
      icon,
      color,
      order: db.uiSettings.categories.length + 1,
      isActive: isActive !== undefined ? isActive : true
    };
    
    db.uiSettings.categories.push(newCategory);
    saveDatabase();
    
    res.json({ success: true, category: newCategory });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update category
app.put('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, color, order, isActive } = req.body;
    
    if (!db.uiSettings || !db.uiSettings.categories) {
      return res.status(404).json({ success: false, error: 'Categories not found' });
    }
    
    const categoryIndex = db.uiSettings.categories.findIndex(c => c.id === parseInt(id) || c.id === id);
    if (categoryIndex === -1) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }
    
    db.uiSettings.categories[categoryIndex] = {
      ...db.uiSettings.categories[categoryIndex],
      name: name !== undefined ? name : db.uiSettings.categories[categoryIndex].name,
      icon: icon !== undefined ? icon : db.uiSettings.categories[categoryIndex].icon,
      color: color !== undefined ? color : db.uiSettings.categories[categoryIndex].color,
      order: order !== undefined ? order : db.uiSettings.categories[categoryIndex].order,
      isActive: isActive !== undefined ? isActive : db.uiSettings.categories[categoryIndex].isActive
    };
    
    saveDatabase();
    res.json({ success: true, category: db.uiSettings.categories[categoryIndex] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update categories order (bulk update)
app.patch('/api/categories/reorder', (req, res) => {
  try {
    const { categories } = req.body;
    
    if (!Array.isArray(categories)) {
      return res.status(400).json({ success: false, error: 'Categories must be an array' });
    }
    
    if (!db.uiSettings) db.uiSettings = {};
    
    // Update orders
    categories.forEach((cat, index) => {
      const categoryIndex = db.uiSettings.categories.findIndex(c => c.id === cat.id);
      if (categoryIndex !== -1) {
        db.uiSettings.categories[categoryIndex].order = index + 1;
      }
    });
    
    saveDatabase();
    res.json({ success: true, categories: db.uiSettings.categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete category
app.delete('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db.uiSettings || !db.uiSettings.categories) {
      return res.status(404).json({ success: false, error: 'Categories not found' });
    }
    
    const categoryIndex = db.uiSettings.categories.findIndex(c => c.id === parseInt(id) || c.id === id);
    if (categoryIndex === -1) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }
    
    db.uiSettings.categories.splice(categoryIndex, 1);
    
    // Reorder remaining categories
    db.uiSettings.categories.forEach((cat, index) => {
      cat.order = index + 1;
    });
    
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== UI SETTINGS ENDPOINTS ====================

// Get UI Settings
app.get('/api/ui-settings', (req, res) => {
  try {
    if (!db.uiSettings) {
      // Initialize default UI settings if not exists
      db.uiSettings = {
        colors: {
          primary: "#22C55E",
          secondary: "#F59E0B",
          cardBackground: "#FFFFFF",
          buttonColor: "#22C55E",
          tabBarColor: "#FFFFFF"
        },
        homepage: {
          greetingText: "مرحباً بك!",
          subGreetingText: "ما الذي تريد تناوله اليوم؟",
          searchPlaceholder: "ابحث عن وجبة صحية...",
          showSettingsIcon: true,
          showNotificationsIcon: true
        },
        categories: [
          { id: 1, name: "السلطات", icon: "🥗", color: "#22C55E", order: 1, isActive: true },
          { id: 2, name: "البروتينات", icon: "🍖", color: "#F97316", order: 2, isActive: true },
          { id: 3, name: "الحساء", icon: "🍲", color: "#EF4444", order: 3, isActive: true },
          { id: 4, name: "العصائر", icon: "🥤", color: "#3B82F6", order: 4, isActive: true },
          { id: 5, name: "الحلويات الصحية", icon: "🍓", color: "#EC4899", order: 5, isActive: true }
        ],
        mealCards: {
          showRating: true,
          showPrice: true,
          showCalories: true,
          showPrepTime: true,
          showAddButton: true,
          addButtonColor: "#22C55E"
        },
        promotionalBanner: {
          isEnabled: true,
          title: "اشترك في الخطة الشهرية",
          subtitle: "وفر حتى 30% على جميع الوجبات",
          backgroundColor: "#22C55E",
          textColor: "#FFFFFF"
        },
        branding: {
          logoUrl: null,
          appName: "Healthy Food",
          fontFamily: "System",
          iconStyle: "rounded"
        }
      };
      saveDatabase();
    }
    res.json({ success: true, settings: db.uiSettings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update UI Settings (Full or Partial)
app.put('/api/ui-settings', (req, res) => {
  try {
    const updates = req.body;
    
    if (!db.uiSettings) {
      db.uiSettings = {};
    }
    
    // Deep merge the updates
    db.uiSettings = {
      ...db.uiSettings,
      colors: { ...db.uiSettings.colors, ...updates.colors },
      homepage: { ...db.uiSettings.homepage, ...updates.homepage },
      categories: updates.categories || db.uiSettings.categories,
      mealCards: { ...db.uiSettings.mealCards, ...updates.mealCards },
      promotionalBanner: { ...db.uiSettings.promotionalBanner, ...updates.promotionalBanner },
      branding: { ...db.uiSettings.branding, ...updates.branding }
    };
    
    saveDatabase();
    res.json({ success: true, settings: db.uiSettings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update specific section of UI Settings
app.patch('/api/ui-settings/:section', (req, res) => {
  try {
    const { section } = req.params;
    const updates = req.body;
    
    if (!db.uiSettings) {
      return res.status(404).json({ success: false, error: 'UI settings not found' });
    }
    
    if (!db.uiSettings[section]) {
      return res.status(404).json({ success: false, error: `Section ${section} not found` });
    }
    
    // Special handling for arrays (like categories)
    if (Array.isArray(db.uiSettings[section])) {
      db.uiSettings[section] = updates;
    } else {
      db.uiSettings[section] = { ...db.uiSettings[section], ...updates };
    }
    
    saveDatabase();
    res.json({ success: true, settings: db.uiSettings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SUBSCRIPTION PLANS ENDPOINTS ====================

// Get all subscription plans
app.get('/api/subscription-plans', (req, res) => {
  try {
    const { include_inactive } = req.query;
    const plans = db.subscription_plans || [];
    
    // For admin, optionally include inactive plans
    const filteredPlans = include_inactive === 'true' 
      ? plans 
      : plans.filter(plan => plan.is_active);
    
    res.json({
      success: true,
      plans: filteredPlans,
      total: filteredPlans.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new subscription plan
app.post('/api/subscription-plans', (req, res) => {
  try {
    const { id, name, name_en, description, price, meals_per_week, days_per_week, color, icon, features, is_popular } = req.body;

    // Validate required fields
    if (!id || !name || !price || !meals_per_week || !days_per_week) {
      return res.status(400).json({ 
        success: false, 
        error: 'id, name, price, meals_per_week, and days_per_week are required' 
      });
    }

    // Check if plan ID already exists
    const existingPlan = db.subscription_plans?.find(p => p.id === id);
    if (existingPlan) {
      return res.status(400).json({ 
        success: false, 
        error: 'Plan with this ID already exists' 
      });
    }

    // Get the highest order number
    const maxOrder = db.subscription_plans?.length > 0
      ? Math.max(...db.subscription_plans.map(p => p.order || 0))
      : 0;

    // Create new plan
    const newPlan = {
      id,
      name,
      name_en: name_en || '',
      description: description || '',
      price: parseFloat(price),
      meals_per_week: parseInt(meals_per_week),
      days_per_week: parseInt(days_per_week),
      color: color || '#22C55E',
      icon: icon || 'leaf',
      features: features || [],
      is_active: true,
      is_popular: is_popular || false,
      order: maxOrder + 1
    };

    if (!db.subscription_plans) {
      db.subscription_plans = [];
    }

    db.subscription_plans.push(newPlan);
    saveDatabase();

    res.status(201).json({
      success: true,
      plan: newPlan,
      message: 'Plan created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update subscription plan
app.patch('/api/subscription-plans/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const planIndex = db.subscription_plans?.findIndex(p => p.id === id);
    
    if (planIndex === -1 || planIndex === undefined) {
      return res.status(404).json({ success: false, error: 'Plan not found' });
    }

    // Update plan
    db.subscription_plans[planIndex] = {
      ...db.subscription_plans[planIndex],
      ...updates,
      id: db.subscription_plans[planIndex].id // Prevent ID change
    };

    saveDatabase();

    res.json({
      success: true,
      plan: db.subscription_plans[planIndex],
      message: 'Plan updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete/Deactivate subscription plan
app.delete('/api/subscription-plans/:id', (req, res) => {
  try {
    const { id } = req.params;
    const planIndex = db.subscription_plans?.findIndex(p => p.id === id);
    
    if (planIndex === -1 || planIndex === undefined) {
      return res.status(404).json({ success: false, error: 'Plan not found' });
    }

    // Instead of deleting, set to inactive
    db.subscription_plans[planIndex].is_active = false;

    saveDatabase();

    res.json({
      success: true,
      message: 'Plan deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SUBSCRIPTIONS ENDPOINTS ====================

// Get subscription statistics (must be before /:id route)
app.get('/api/subscriptions/stats/summary', (req, res) => {
  try {
    const subscriptions = db.subscriptions || [];
    
    const stats = {
      total_subscriptions: subscriptions.length,
      active_subscriptions: subscriptions.filter(s => s.status === 'active').length,
      paused_subscriptions: subscriptions.filter(s => s.status === 'paused').length,
      cancelled_subscriptions: subscriptions.filter(s => s.status === 'cancelled').length,
      total_revenue: subscriptions
        .filter(s => s.status === 'active')
        .reduce((sum, s) => sum + (s.price || 0), 0),
      plans_breakdown: {}
    };

    // Count subscriptions by plan
    subscriptions.forEach(sub => {
      if (!stats.plans_breakdown[sub.plan_id]) {
        stats.plans_breakdown[sub.plan_id] = {
          plan_name: sub.plan_name,
          count: 0
        };
      }
      stats.plans_breakdown[sub.plan_id].count++;
    });

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all subscriptions (with filters)
app.get('/api/subscriptions', (req, res) => {
  try {
    const { user_id, status, plan_id } = req.query;
    let subscriptions = db.subscriptions || [];

    // Apply filters
    if (user_id) {
      subscriptions = subscriptions.filter(sub => sub.user_id === user_id);
    }
    
    if (status) {
      subscriptions = subscriptions.filter(sub => sub.status === status);
    }
    
    if (plan_id) {
      subscriptions = subscriptions.filter(sub => sub.plan_id === plan_id);
    }

    // Sort by creation date (newest first)
    subscriptions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({
      success: true,
      subscriptions,
      total: subscriptions.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single subscription by ID
app.get('/api/subscriptions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const subscription = db.subscriptions.find(sub => sub.id === parseInt(id));
    
    if (!subscription) {
      return res.status(404).json({ success: false, error: 'Subscription not found' });
    }

    // Get plan details
    const plan = db.subscription_plans?.find(p => p.id === subscription.plan_id);
    
    res.json({
      success: true,
      subscription: {
        ...subscription,
        plan_details: plan
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new subscription
app.post('/api/subscriptions', (req, res) => {
  try {
    const { user_id, plan_id, delivery_schedule, auto_renew } = req.body;

    // Validate required fields
    if (!user_id || !plan_id) {
      return res.status(400).json({ 
        success: false, 
        error: 'user_id and plan_id are required' 
      });
    }

    // Get plan details
    const plan = db.subscription_plans?.find(p => p.id === plan_id);
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Plan not found' });
    }

    // Calculate dates
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1); // Add 1 month

    // Generate new ID
    const newId = db.subscriptions.length > 0 
      ? Math.max(...db.subscriptions.map(sub => sub.id)) + 1 
      : 1;

    // Create subscription
    const newSubscription = {
      id: newId,
      user_id,
      plan_id,
      plan_name: plan.name,
      status: 'active',
      price: plan.price,
      meals_per_week: plan.meals_per_week,
      days_per_week: plan.days_per_week,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      next_billing_date: endDate.toISOString(),
      auto_renew: auto_renew !== undefined ? auto_renew : true,
      delivery_schedule: delivery_schedule || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.subscriptions.push(newSubscription);
    saveDatabase();

    res.status(201).json({
      success: true,
      subscription: newSubscription,
      message: 'Subscription created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update subscription
app.patch('/api/subscriptions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const subscriptionIndex = db.subscriptions.findIndex(sub => sub.id === parseInt(id));
    
    if (subscriptionIndex === -1) {
      return res.status(404).json({ success: false, error: 'Subscription not found' });
    }

    // Update subscription
    db.subscriptions[subscriptionIndex] = {
      ...db.subscriptions[subscriptionIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };

    saveDatabase();

    res.json({
      success: true,
      subscription: db.subscriptions[subscriptionIndex],
      message: 'Subscription updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cancel/Delete subscription
app.delete('/api/subscriptions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const subscriptionIndex = db.subscriptions.findIndex(sub => sub.id === parseInt(id));
    
    if (subscriptionIndex === -1) {
      return res.status(404).json({ success: false, error: 'Subscription not found' });
    }

    // Instead of deleting, set status to 'cancelled'
    db.subscriptions[subscriptionIndex].status = 'cancelled';
    db.subscriptions[subscriptionIndex].auto_renew = false;
    db.subscriptions[subscriptionIndex].updated_at = new Date().toISOString();

    saveDatabase();

    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SCHEDULES ENDPOINTS ====================

// POST /api/schedules - حفظ جدول أسبوعي جديد
app.post('/api/schedules', (req, res) => {
  try {
    const { user_id, week_start_date, schedule_data, status = 'draft' } = req.body;

    if (!user_id || !schedule_data) {
      return res.status(400).json({
        success: false,
        error: 'user_id and schedule_data are required'
      });
    }

    // إنشاء ID جديد
    const schedule_id = `schedule_${Date.now()}`;
    
    const newSchedule = {
      schedule_id,
      user_id,
      week_start_date: week_start_date || new Date().toISOString(),
      schedule_data, // الجدول الكامل بالأيام والوجبات
      status, // draft, confirmed, completed
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // إضافة schedules array إذا لم يكن موجود
    if (!db.schedules) {
      db.schedules = [];
    }

    db.schedules.push(newSchedule);
    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      schedule: newSchedule
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/schedules - جلب جداول المستخدم
app.get('/api/schedules', (req, res) => {
  try {
    const { user_id, status } = req.query;

    if (!db.schedules) {
      db.schedules = [];
    }

    let schedules = [...db.schedules];

    // تصفية حسب user_id
    if (user_id) {
      schedules = schedules.filter(s => s.user_id === user_id);
    }

    // تصفية حسب status
    if (status) {
      schedules = schedules.filter(s => s.status === status);
    }

    // ترتيب حسب التاريخ (الأحدث أولاً)
    schedules.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({
      success: true,
      schedules,
      total: schedules.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/schedules/:schedule_id/convert-to-orders - تحويل الجدول إلى طلبات
app.post('/api/schedules/:schedule_id/convert-to-orders', (req, res) => {
  try {
    const { schedule_id } = req.params;

    if (!db.schedules) {
      return res.status(404).json({
        success: false,
        error: 'No schedules found'
      });
    }

    const schedule = db.schedules.find(s => s.schedule_id === schedule_id);
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: 'Schedule not found'
      });
    }

    // التحقق من أن الجدول لم يتم تحويله مسبقاً
    if (schedule.status === 'converted') {
      return res.status(400).json({
        success: false,
        error: 'Schedule already converted to orders'
      });
    }

    const createdOrders = [];
    
    // الحصول على تاريخ بداية الأسبوع
    const weekStartDate = new Date(schedule.week_start_date || Date.now());
    
    // تحويل كل وجبة في الجدول إلى طلب منفصل
    schedule.schedule_data.forEach((day, dayIndex) => {
      day.meals.forEach((mealSlot, mealIndex) => {
        if (mealSlot.meal) {
          // حساب تاريخ التوصيل لهذا اليوم
          const deliveryDate = new Date(weekStartDate);
          deliveryDate.setDate(weekStartDate.getDate() + dayIndex);
          
          // إضافة وقت الوجبة للتاريخ
          if (mealSlot.time === 'breakfast') {
            deliveryDate.setHours(8, 0, 0, 0); // 8 صباحاً
          } else if (mealSlot.time === 'lunch') {
            deliveryDate.setHours(13, 0, 0, 0); // 1 ظهراً
          } else if (mealSlot.time === 'dinner') {
            deliveryDate.setHours(20, 0, 0, 0); // 8 مساءً
          } else {
            deliveryDate.setHours(15, 0, 0, 0); // 3 عصراً (للوجبات الخفيفة)
          }
          
          // إنشاء رقم طلب فريد
          const timestamp = Date.now();
          const randomSuffix = Math.floor(Math.random() * 1000);
          const order_id = `order_${timestamp}_${dayIndex}_${mealIndex}_${randomSuffix}`;
          const order_number = `ORD-${String(timestamp).slice(-8)}-${dayIndex}${mealIndex}`;
          
          // تحديد وقت الوجبة بالعربي
          let mealTimeAr = 'وجبة';
          if (mealSlot.time === 'breakfast') mealTimeAr = 'فطور';
          else if (mealSlot.time === 'lunch') mealTimeAr = 'غداء';
          else if (mealSlot.time === 'dinner') mealTimeAr = 'عشاء';
          else if (mealSlot.time === 'snack') mealTimeAr = 'وجبة خفيفة';
          
          const newOrder = {
            id: order_id,
            order_id: order_id,
            order_number: order_number,
            user_id: schedule.user_id,
            schedule_id: schedule.schedule_id,
            
            // تفاصيل الوجبة
            meal_id: mealSlot.meal.id,
            meal_name: mealSlot.meal.name,
            meal_image: mealSlot.meal.image || '🍽️',
            meal_calories: mealSlot.meal.calories || 0,
            meal_prep_time: mealSlot.meal.prepTime || '15 دقيقة',
            
            // تفاصيل التوصيل
            meal_time: mealSlot.time, // breakfast, lunch, dinner
            meal_time_ar: mealTimeAr,
            delivery_day: day.day, // الأحد, الاثنين, etc
            delivery_date: deliveryDate.toISOString(),
            delivery_time: deliveryDate.toLocaleTimeString('ar-SA', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            
            // تفاصيل الطلب
            quantity: 1,
            price: mealSlot.meal.calories ? Math.round(mealSlot.meal.calories * 0.1) : 45,
            total_amount: mealSlot.meal.calories ? Math.round(mealSlot.meal.calories * 0.1) : 45,
            
            // الحالات
            status: 'pending',
            payment_status: 'pending',
            
            // معلومات إضافية
            delivery_address: null,
            customer_name: null,
            customer_phone: null,
            notes: `طلب من الجدول الأسبوعي - ${mealTimeAr} يوم ${day.day}`,
            
            // التواريخ
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            estimated_delivery: deliveryDate.toISOString()
          };

          db.orders.push(newOrder);
          createdOrders.push(newOrder);
        }
      });
    });

    // تحديث حالة الجدول
    schedule.status = 'converted';
    schedule.converted_at = new Date().toISOString();
    schedule.orders_count = createdOrders.length;

    saveDatabase();

    res.json({
      success: true,
      message: `Successfully converted schedule to ${createdOrders.length} orders`,
      schedule,
      orders: createdOrders,
      total_orders: createdOrders.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/schedules/:schedule_id - تحديث حالة الجدول
app.patch('/api/schedules/:schedule_id', (req, res) => {
  try {
    const { schedule_id } = req.params;
    const { status, schedule_data } = req.body;

    if (!db.schedules) {
      return res.status(404).json({
        success: false,
        error: 'No schedules found'
      });
    }

    const schedule = db.schedules.find(s => s.schedule_id === schedule_id);
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: 'Schedule not found'
      });
    }

    if (status) schedule.status = status;
    if (schedule_data) schedule.schedule_data = schedule_data;
    schedule.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      schedule
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/schedules/:schedule_id - حذف جدول
app.delete('/api/schedules/:schedule_id', (req, res) => {
  try {
    const { schedule_id } = req.params;

    if (!db.schedules) {
      return res.status(404).json({
        success: false,
        error: 'No schedules found'
      });
    }

    const index = db.schedules.findIndex(s => s.schedule_id === schedule_id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Schedule not found'
      });
    }

    const deletedSchedule = db.schedules.splice(index, 1)[0];
    saveDatabase();

    res.json({
      success: true,
      message: 'Schedule deleted successfully',
      schedule: deletedSchedule
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== NOTIFICATION SYSTEM ====================

// 🔔 Helper: إنشاء notification ID
const generateNotificationId = () => {
  return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// 🔔 Helper: استبدال المتغيرات في النص
const replaceVariables = (text, variables) => {
  if (!text || !variables) return text;
  let result = text;
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, variables[key]);
  });
  return result;
};

// 🔔 GET /api/notifications - جلب تنبيهات المستخدم
app.get('/api/notifications', (req, res) => {
  try {
    const { userId, type, isRead, limit = 50, offset = 0 } = req.query;

    let notifications = db.notifications || [];

    // Filter by userId
    if (userId) {
      notifications = notifications.filter(n => n.userId === userId);
    }

    // Filter by type
    if (type) {
      notifications = notifications.filter(n => n.type === type);
    }

    // Filter by read status
    if (isRead !== undefined) {
      const readStatus = isRead === 'true';
      notifications = notifications.filter(n => n.isRead === readStatus);
    }

    // Sort by createdAt (newest first)
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const total = notifications.length;
    const paginatedNotifications = notifications.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );

    // Count unread
    const unreadCount = notifications.filter(n => !n.isRead).length;

    res.json({
      success: true,
      data: paginatedNotifications,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      },
      unreadCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 POST /api/notifications - إنشاء تنبيه جديد
app.post('/api/notifications', (req, res) => {
  try {
    const { userId, templateId, variables, type, priority, channels } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId is required' });
    }

    // Get template if templateId provided
    let title_ar, title_en, body_ar, body_en, icon, color;
    
    if (templateId) {
      const template = db.notificationTemplates.find(t => t.id === templateId);
      if (!template) {
        return res.status(404).json({ success: false, error: 'Template not found' });
      }
      if (!template.isActive) {
        return res.status(400).json({ success: false, error: 'Template is not active' });
      }

      // Replace variables in template
      title_ar = replaceVariables(template.title_ar, variables);
      title_en = replaceVariables(template.title_en, variables);
      body_ar = replaceVariables(template.body_ar, variables);
      body_en = replaceVariables(template.body_en, variables);
      icon = template.icon;
      color = template.color;
    } else {
      // Manual notification
      title_ar = req.body.title_ar;
      title_en = req.body.title_en;
      body_ar = req.body.body_ar;
      body_en = req.body.body_en;
      icon = req.body.icon || '🔔';
      color = req.body.color || '#3b82f6';
    }

    const notification = {
      id: generateNotificationId(),
      userId,
      templateId: templateId || null,
      type: type || 'general',
      priority: priority || 'medium',
      title_ar,
      title_en,
      body_ar,
      body_en,
      icon,
      color,
      channels: channels || ['in-app'],
      isRead: false,
      isSent: false,
      createdAt: new Date().toISOString(),
      readAt: null,
      sentAt: null,
      metadata: variables || {}
    };

    db.notifications.push(notification);
    saveDatabase();

    // Log the notification
    db.notificationLogs.push({
      id: `log_${Date.now()}`,
      notificationId: notification.id,
      userId,
      templateId,
      status: 'created',
      createdAt: new Date().toISOString()
    });
    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      notification
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 PATCH /api/notifications/:id/read - تحديد تنبيه كمقروء
app.patch('/api/notifications/:id/read', (req, res) => {
  try {
    const { id } = req.params;
    const notificationIndex = db.notifications.findIndex(n => n.id === id);

    if (notificationIndex === -1) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    db.notifications[notificationIndex].isRead = true;
    db.notifications[notificationIndex].readAt = new Date().toISOString();
    saveDatabase();

    res.json({
      success: true,
      message: 'Notification marked as read',
      notification: db.notifications[notificationIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 DELETE /api/notifications/:id - حذف تنبيه
app.delete('/api/notifications/:id', (req, res) => {
  try {
    const { id } = req.params;
    const notificationIndex = db.notifications.findIndex(n => n.id === id);

    if (notificationIndex === -1) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    const deletedNotification = db.notifications.splice(notificationIndex, 1)[0];
    saveDatabase();

    res.json({
      success: true,
      message: 'Notification deleted successfully',
      notification: deletedNotification
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 GET /api/notification-templates - جلب قوالب التنبيهات
app.get('/api/notification-templates', (req, res) => {
  try {
    const { type, isActive } = req.query;

    let templates = db.notificationTemplates || [];

    if (type) {
      templates = templates.filter(t => t.type === type);
    }

    if (isActive !== undefined) {
      const activeStatus = isActive === 'true';
      templates = templates.filter(t => t.isActive === activeStatus);
    }

    res.json({
      success: true,
      data: templates,
      total: templates.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 POST /api/notification-templates - إنشاء قالب جديد
app.post('/api/notification-templates', (req, res) => {
  try {
    const template = {
      id: req.body.id || `template_${Date.now()}`,
      type: req.body.type,
      title_ar: req.body.title_ar,
      title_en: req.body.title_en,
      body_ar: req.body.body_ar,
      body_en: req.body.body_en,
      priority: req.body.priority || 'medium',
      channels: req.body.channels || ['in-app'],
      isActive: req.body.isActive !== false,
      variables: req.body.variables || [],
      icon: req.body.icon || '🔔',
      color: req.body.color || '#3b82f6',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.notificationTemplates.push(template);
    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Template created successfully',
      template
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 PATCH /api/notification-templates/:id - تحديث قالب
app.patch('/api/notification-templates/:id', (req, res) => {
  try {
    const { id } = req.params;
    const templateIndex = db.notificationTemplates.findIndex(t => t.id === id);

    if (templateIndex === -1) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    db.notificationTemplates[templateIndex] = {
      ...db.notificationTemplates[templateIndex],
      ...req.body,
      id, // Keep original ID
      updatedAt: new Date().toISOString()
    };
    saveDatabase();

    res.json({
      success: true,
      message: 'Template updated successfully',
      template: db.notificationTemplates[templateIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 DELETE /api/notification-templates/:id - حذف قالب
app.delete('/api/notification-templates/:id', (req, res) => {
  try {
    const { id } = req.params;
    const templateIndex = db.notificationTemplates.findIndex(t => t.id === id);

    if (templateIndex === -1) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    const deletedTemplate = db.notificationTemplates.splice(templateIndex, 1)[0];
    saveDatabase();

    res.json({
      success: true,
      message: 'Template deleted successfully',
      template: deletedTemplate
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 GET /api/notification-settings - جلب إعدادات التنبيهات للمستخدم
app.get('/api/notification-settings', (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId is required' });
    }

    let settings = db.notificationSettings.find(s => s.userId === userId);

    // Default settings if not found
    if (!settings) {
      settings = {
        userId,
        subscription: { enabled: true, channels: ['push', 'in-app', 'email'] },
        payment: { enabled: true, channels: ['push', 'in-app', 'email'] },
        meal: { enabled: true, channels: ['push', 'in-app'] },
        health: { enabled: true, channels: ['push', 'in-app'] },
        marketing: { enabled: false, channels: ['email'] },
        doNotDisturb: {
          enabled: false,
          startTime: '22:00',
          endTime: '08:00'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 PUT /api/notification-settings - تحديث إعدادات التنبيهات
app.put('/api/notification-settings', (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId is required' });
    }

    const settingsIndex = db.notificationSettings.findIndex(s => s.userId === userId);

    const newSettings = {
      userId,
      subscription: req.body.subscription || { enabled: true, channels: ['push', 'in-app', 'email'] },
      payment: req.body.payment || { enabled: true, channels: ['push', 'in-app', 'email'] },
      meal: req.body.meal || { enabled: true, channels: ['push', 'in-app'] },
      health: req.body.health || { enabled: true, channels: ['push', 'in-app'] },
      marketing: req.body.marketing || { enabled: false, channels: ['email'] },
      doNotDisturb: req.body.doNotDisturb || {
        enabled: false,
        startTime: '22:00',
        endTime: '08:00'
      },
      updatedAt: new Date().toISOString()
    };

    if (settingsIndex === -1) {
      newSettings.createdAt = new Date().toISOString();
      db.notificationSettings.push(newSettings);
    } else {
      db.notificationSettings[settingsIndex] = {
        ...db.notificationSettings[settingsIndex],
        ...newSettings
      };
    }

    saveDatabase();

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: settingsIndex === -1 ? newSettings : db.notificationSettings[settingsIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 GET /api/notification-logs - جلب سجلات التنبيهات
app.get('/api/notification-logs', (req, res) => {
  try {
    const { userId, templateId, status, limit = 100, offset = 0 } = req.query;

    let logs = db.notificationLogs || [];

    if (userId) {
      logs = logs.filter(l => l.userId === userId);
    }

    if (templateId) {
      logs = logs.filter(l => l.templateId === templateId);
    }

    if (status) {
      logs = logs.filter(l => l.status === status);
    }

    // Sort by createdAt (newest first)
    logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const total = logs.length;
    const paginatedLogs = logs.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );

    res.json({
      success: true,
      data: paginatedLogs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 POST /api/notifications/send - إرسال تنبيه لمستخدم واحد
app.post('/api/notifications/send', (req, res) => {
  try {
    const { userId, templateId, variables } = req.body;

    if (!userId || !templateId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId and templateId are required' 
      });
    }

    // Get user settings
    const settings = db.notificationSettings.find(s => s.userId === userId);
    const template = db.notificationTemplates.find(t => t.id === templateId);

    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    // Check if notification type is enabled
    if (settings && settings[template.type] && !settings[template.type].enabled) {
      return res.json({
        success: true,
        message: 'Notification type disabled by user',
        sent: false
      });
    }

    // Create notification
    const notification = {
      id: generateNotificationId(),
      userId,
      templateId,
      type: template.type,
      priority: template.priority,
      title_ar: replaceVariables(template.title_ar, variables),
      title_en: replaceVariables(template.title_en, variables),
      body_ar: replaceVariables(template.body_ar, variables),
      body_en: replaceVariables(template.body_en, variables),
      icon: template.icon,
      color: template.color,
      channels: template.channels,
      isRead: false,
      isSent: true,
      createdAt: new Date().toISOString(),
      sentAt: new Date().toISOString(),
      readAt: null,
      metadata: variables || {}
    };

    db.notifications.push(notification);

    // Log the notification
    db.notificationLogs.push({
      id: `log_${Date.now()}`,
      notificationId: notification.id,
      userId,
      templateId,
      status: 'sent',
      sentAt: new Date().toISOString(),
      channels: template.channels
    });

    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Notification sent successfully',
      notification,
      sent: true
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🔔 POST /api/notifications/send-bulk - إرسال تنبيهات لعدة مستخدمين
app.post('/api/notifications/send-bulk', (req, res) => {
  try {
    const { userIds, templateId, variables, filters } = req.body;

    if (!templateId) {
      return res.status(400).json({ success: false, error: 'templateId is required' });
    }

    const template = db.notificationTemplates.find(t => t.id === templateId);
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    let targetUsers = [];

    // If userIds provided, use them
    if (userIds && Array.isArray(userIds)) {
      targetUsers = userIds;
    } 
    // Otherwise, filter users
    else if (filters) {
      // Filter by subscription type
      if (filters.subscriptionType) {
        const subscriptions = db.subscriptions.filter(
          s => s.plan_name === filters.subscriptionType && s.status === 'active'
        );
        targetUsers = subscriptions.map(s => s.user_id);
      }
      // Add more filters as needed
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Either userIds or filters must be provided' 
      });
    }

    const sentNotifications = [];
    const failedNotifications = [];

    targetUsers.forEach(userId => {
      try {
        // Check user settings
        const settings = db.notificationSettings.find(s => s.userId === userId);
        if (settings && settings[template.type] && !settings[template.type].enabled) {
          failedNotifications.push({ userId, reason: 'disabled_by_user' });
          return;
        }

        const notification = {
          id: generateNotificationId(),
          userId,
          templateId,
          type: template.type,
          priority: template.priority,
          title_ar: replaceVariables(template.title_ar, variables),
          title_en: replaceVariables(template.title_en, variables),
          body_ar: replaceVariables(template.body_ar, variables),
          body_en: replaceVariables(template.body_en, variables),
          icon: template.icon,
          color: template.color,
          channels: template.channels,
          isRead: false,
          isSent: true,
          createdAt: new Date().toISOString(),
          sentAt: new Date().toISOString(),
          readAt: null,
          metadata: variables || {}
        };

        db.notifications.push(notification);
        sentNotifications.push(notification);

        // Log
        db.notificationLogs.push({
          id: `log_${Date.now()}_${userId}`,
          notificationId: notification.id,
          userId,
          templateId,
          status: 'sent',
          sentAt: new Date().toISOString(),
          channels: template.channels
        });
      } catch (error) {
        failedNotifications.push({ userId, reason: error.message });
      }
    });

    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Bulk notifications sent',
      sent: sentNotifications.length,
      failed: failedNotifications.length,
      sentNotifications,
      failedNotifications
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SERVER ====================

app.listen(PORT, () => {
  console.log(`\n🚀 API Server is running on http://localhost:${PORT}`);
  console.log(`📊 Database: ${DB_FILE}`);
  console.log(`\n📍 Available endpoints:`);
  console.log(`   GET    /api/restaurant/meals`);
  console.log(`   POST   /api/restaurant/meals`);
  console.log(`   PUT    /api/restaurant/meals/:id`);
  console.log(`   DELETE /api/restaurant/meals/:id`);
  console.log(`   GET    /api/users`);
  console.log(`   POST   /api/users`);
  console.log(`   GET    /api/users/all`);
  console.log(`   GET    /api/users/:user_id/details`);
  console.log(`   PATCH  /api/users/:user_id`);
  console.log(`   PATCH  /api/users/:user_id/status`);
  console.log(`   DELETE /api/users/:user_id`);
  console.log(`   GET    /api/addresses`);
  console.log(`   POST   /api/addresses`);
  console.log(`   PUT    /api/addresses`);
  console.log(`   DELETE /api/addresses`);
  console.log(`   GET    /api/orders`);
  console.log(`   POST   /api/orders`);
  console.log(`   GET    /api/ui-settings`);
  console.log(`   PUT    /api/ui-settings`);
  console.log(`   PATCH  /api/ui-settings/:section`);
  console.log(`   GET    /api/subscription-plans`);
  console.log(`   POST   /api/subscription-plans`);
  console.log(`   PATCH  /api/subscription-plans/:id`);
  console.log(`   DELETE /api/subscription-plans/:id`);
  console.log(`   GET    /api/subscriptions`);
  console.log(`   POST   /api/subscriptions`);
  console.log(`   PATCH  /api/subscriptions/:id`);
  console.log(`   DELETE /api/subscriptions/:id`);
  console.log(`\n🔔 === Notification System APIs ===`);
  console.log(`   GET    /api/notifications`);
  console.log(`   POST   /api/notifications`);
  console.log(`   PATCH  /api/notifications/:id/read`);
  console.log(`   DELETE /api/notifications/:id`);
  console.log(`   GET    /api/notification-templates`);
  console.log(`   POST   /api/notification-templates`);
  console.log(`   PATCH  /api/notification-templates/:id`);
  console.log(`   DELETE /api/notification-templates/:id`);
  console.log(`   GET    /api/notification-settings`);
  console.log(`   PUT    /api/notification-settings`);
  console.log(`   GET    /api/notification-logs`);
  console.log(`   POST   /api/notifications/send`);
  console.log(`   POST   /api/notifications/send-bulk`);
  console.log(`\n✨ Ready to accept requests!\n`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  saveDatabase();
  process.exit(0);
});
