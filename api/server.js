const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8083;
const DB_PATH = path.join(__dirname, 'database.json');

// ===========================
// Middleware
// ===========================
app.use(cors());
app.use(bodyParser.json());
app.use(morgan('dev'));

// ===========================
// Database Helper Functions
// ===========================
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Error reading database:', error.message);
    return {
      users: [],
      meals: [],
      addresses: [],
      orders: [],
      subscriptions: [],
      subscription_plans: [],
      schedules: [],
      categories: []
    };
  }
};

const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    console.log('✅ Database updated successfully');
    return true;
  } catch (error) {
    console.error('❌ Error writing to database:', error.message);
    return false;
  }
};

// ===========================
// Health Check
// ===========================
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API Server is running',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// ===========================
// Restaurant Meals Endpoints
// ===========================

// Get all meals
app.get('/api/restaurant/meals', (req, res) => {
  try {
    const db = readDB();
    const meals = db.meals || [];
    
    console.log(`📊 Fetched ${meals.length} meals`);
    
    res.json({
      success: true,
      data: {
        meals: meals,
        total: meals.length
      }
    });
  } catch (error) {
    console.error('❌ Error fetching meals:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch meals',
      message: error.message
    });
  }
});

// Get meal by ID
app.get('/api/restaurant/meals/:id', (req, res) => {
  try {
    const db = readDB();
    const mealId = parseInt(req.params.id);
    const meal = db.meals.find(m => m.id === mealId);
    
    if (!meal) {
      return res.status(404).json({
        success: false,
        error: 'Meal not found'
      });
    }
    
    res.json({
      success: true,
      data: meal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch meal',
      message: error.message
    });
  }
});

// Create new meal
app.post('/api/restaurant/meals', (req, res) => {
  try {
    const db = readDB();
    const newMeal = {
      id: db.meals.length > 0 ? Math.max(...db.meals.map(m => m.id)) + 1 : 1,
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    db.meals.push(newMeal);
    writeDB(db);
    
    console.log(`✅ Created meal: ${newMeal.name}`);
    
    res.status(201).json({
      success: true,
      data: newMeal,
      message: 'Meal created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create meal',
      message: error.message
    });
  }
});

// Update meal
app.put('/api/restaurant/meals/:id', (req, res) => {
  try {
    const db = readDB();
    const mealId = parseInt(req.params.id);
    const mealIndex = db.meals.findIndex(m => m.id === mealId);
    
    if (mealIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Meal not found'
      });
    }
    
    db.meals[mealIndex] = {
      ...db.meals[mealIndex],
      ...req.body,
      id: mealId,
      updated_at: new Date().toISOString()
    };
    
    writeDB(db);
    
    console.log(`✅ Updated meal: ${db.meals[mealIndex].name}`);
    
    res.json({
      success: true,
      data: db.meals[mealIndex],
      message: 'Meal updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update meal',
      message: error.message
    });
  }
});

// Delete meal
app.delete('/api/restaurant/meals/:id', (req, res) => {
  try {
    const db = readDB();
    const mealId = parseInt(req.params.id);
    const mealIndex = db.meals.findIndex(m => m.id === mealId);
    
    if (mealIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Meal not found'
      });
    }
    
    const deletedMeal = db.meals.splice(mealIndex, 1)[0];
    writeDB(db);
    
    console.log(`🗑️ Deleted meal: ${deletedMeal.name}`);
    
    res.json({
      success: true,
      message: 'Meal deleted successfully',
      data: deletedMeal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete meal',
      message: error.message
    });
  }
});

// ===========================
// Users Endpoints
// ===========================

// Get user by ID (query param)
app.get('/api/users', (req, res) => {
  try {
    const db = readDB();
    const userId = req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'user_id parameter is required'
      });
    }
    
    const user = db.users.find(u => u.user_id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user',
      message: error.message
    });
  }
});

// Get user details by ID (path param)
app.get('/api/users/:user_id/details', (req, res) => {
  try {
    const db = readDB();
    const userId = req.params.user_id;
    
    const user = db.users.find(u => u.user_id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    // Get user's addresses
    const addresses = db.addresses.filter(a => a.user_id === userId);
    
    // Get user's orders
    const orders = db.orders.filter(o => o.user_id === userId);
    
    // Get user's subscriptions
    const subscriptions = db.subscriptions?.filter(s => s.user_id === userId) || [];
    
    res.json({
      success: true,
      data: {
        ...user,
        addresses: addresses,
        orders_count: orders.length,
        active_subscriptions: subscriptions.filter(s => s.status === 'active').length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user details',
      message: error.message
    });
  }
});

// Update user profile
app.put('/api/users/:user_id', (req, res) => {
  try {
    const db = readDB();
    const userId = req.params.user_id;
    const userIndex = db.users.findIndex(u => u.user_id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    db.users[userIndex] = {
      ...db.users[userIndex],
      ...req.body,
      user_id: userId,
      updated_at: new Date().toISOString()
    };
    
    writeDB(db);
    
    res.json({
      success: true,
      data: db.users[userIndex],
      message: 'User updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update user',
      message: error.message
    });
  }
});

// ===========================
// Addresses Endpoints
// ===========================

// Get user addresses
app.get('/api/addresses', (req, res) => {
  try {
    const db = readDB();
    const userId = req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'user_id parameter is required'
      });
    }
    
    const addresses = db.addresses.filter(a => a.user_id === userId);
    
    res.json({
      success: true,
      data: addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch addresses',
      message: error.message
    });
  }
});

// Create address
app.post('/api/addresses', (req, res) => {
  try {
    const db = readDB();
    const newAddress = {
      id: db.addresses.length > 0 ? Math.max(...db.addresses.map(a => a.id)) + 1 : 1,
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    db.addresses.push(newAddress);
    writeDB(db);
    
    res.status(201).json({
      success: true,
      data: newAddress,
      message: 'Address created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create address',
      message: error.message
    });
  }
});

// Update address
app.put('/api/addresses/:id', (req, res) => {
  try {
    const db = readDB();
    const addressId = parseInt(req.params.id);
    const addressIndex = db.addresses.findIndex(a => a.id === addressId);
    
    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Address not found'
      });
    }
    
    db.addresses[addressIndex] = {
      ...db.addresses[addressIndex],
      ...req.body,
      id: addressId,
      updated_at: new Date().toISOString()
    };
    
    writeDB(db);
    
    res.json({
      success: true,
      data: db.addresses[addressIndex],
      message: 'Address updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update address',
      message: error.message
    });
  }
});

// Delete address
app.delete('/api/addresses/:id', (req, res) => {
  try {
    const db = readDB();
    const addressId = parseInt(req.params.id);
    const addressIndex = db.addresses.findIndex(a => a.id === addressId);
    
    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Address not found'
      });
    }
    
    const deletedAddress = db.addresses.splice(addressIndex, 1)[0];
    writeDB(db);
    
    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: deletedAddress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete address',
      message: error.message
    });
  }
});

// ===========================
// Orders Endpoints
// ===========================

// Get user orders
app.get('/api/orders', (req, res) => {
  try {
    const db = readDB();
    const userId = req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'user_id parameter is required'
      });
    }
    
    const orders = db.orders.filter(o => o.user_id === userId);
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders',
      message: error.message
    });
  }
});

// Create order
app.post('/api/orders', (req, res) => {
  try {
    const db = readDB();
    const newOrder = {
      id: db.orders.length > 0 ? Math.max(...db.orders.map(o => o.id)) + 1 : 1,
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    db.orders.push(newOrder);
    writeDB(db);
    
    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Order created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create order',
      message: error.message
    });
  }
});

// ===========================
// Categories Endpoints
// ===========================

// Get all categories
app.get('/api/categories', (req, res) => {
  try {
    const db = readDB();
    const categories = db.categories || [];
    
    res.json({
      success: true,
      categories: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories',
      message: error.message
    });
  }
});

// ===========================
// Error Handling
// ===========================
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path
  });
});

// ===========================
// Start Server
// ===========================
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log('🚀 API Server Started Successfully!');
  console.log('='.repeat(50));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
  console.log(`📊 Database: ${DB_PATH}`);
  console.log('='.repeat(50) + '\n');
  
  // Test database connection
  const db = readDB();
  console.log('📚 Database Statistics:');
  console.log(`   • Users: ${db.users?.length || 0}`);
  console.log(`   • Meals: ${db.meals?.length || 0}`);
  console.log(`   • Addresses: ${db.addresses?.length || 0}`);
  console.log(`   • Orders: ${db.orders?.length || 0}`);
  console.log(`   • Categories: ${db.categories?.length || 0}`);
  console.log('\n✅ Ready to accept requests!\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT signal received: closing HTTP server');
  process.exit(0);
});
