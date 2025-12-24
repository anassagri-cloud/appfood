const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../database.db'));

console.log('🔧 Initializing database...\n');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
console.log('📋 Creating tables...');

// Users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    date_of_birth TEXT,
    gender TEXT,
    avatar_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
console.log('✅ Users table created');

// Meals table
db.exec(`
  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    calories INTEGER,
    protein REAL,
    carbs REAL,
    fat REAL,
    category TEXT,
    image_url TEXT,
    rating REAL DEFAULT 4.5,
    is_available INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
console.log('✅ Meals table created');

// Addresses table
db.exec(`
  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    full_address TEXT NOT NULL,
    building_number TEXT,
    floor_number TEXT,
    apartment_number TEXT,
    district TEXT,
    city TEXT NOT NULL,
    postal_code TEXT,
    special_instructions TEXT,
    is_default INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  )
`);
console.log('✅ Addresses table created');

// Orders table
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    address_id INTEGER,
    total_amount REAL NOT NULL,
    delivery_fee REAL DEFAULT 0,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL
  )
`);
console.log('✅ Orders table created');

// Order items table
db.exec(`
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    meal_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
  )
`);
console.log('✅ Order items table created');

// Subscriptions table
db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    plan_price REAL NOT NULL,
    meals_per_day INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  )
`);
console.log('✅ Subscriptions table created');

// Insert sample data
console.log('\n📦 Inserting sample data...');

// Sample user
const userStmt = db.prepare(`
  INSERT OR IGNORE INTO users (user_id, first_name, last_name, email, phone, date_of_birth, gender)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
userStmt.run('user123', 'أحمد', 'محمد', 'ahmed@example.com', '+966501234567', '1990-01-15', 'male');
console.log('✅ Sample user added');

// Sample meals
const mealStmt = db.prepare(`
  INSERT INTO meals (name, description, price, calories, protein, carbs, fat, category, rating, is_available)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const sampleMeals = [
  ['سلطة الكينوا الصحية', 'كينوا، خضار طازجة، جبن فيتا، صلصة الليمون', 45, 320, 12, 45, 8, 'السلطات', 4.8, 1],
  ['سلمون مشوي مع الخضار', 'سلمون طازج، بروكلي، جزر، بطاطا حلوة', 65, 450, 35, 30, 20, 'البروتينات', 4.9, 1],
  ['باو باو الدجاج الصحي', 'دجاج مشوي، خضار طازجة، صلصة الصويا الخفيفة', 35, 380, 28, 40, 12, 'البروتينات', 4.7, 1],
  ['بولي بوكي الخضار', 'أرز بني، أفوكادو، خيار، جزر، صلصة السمسم', 38, 340, 10, 55, 10, 'السلطات', 4.6, 1],
  ['دجاج تندوري مع الأرز البني', 'دجاج مشوي بتتبيلة التندوري، أرز بني، سلطة', 48, 420, 32, 45, 14, 'البروتينات', 4.8, 1],
  ['شوربة العدس الحمراء', 'عدس أحمر، خضار، بهارات صحية', 25, 280, 15, 42, 5, 'الحساء', 4.7, 1],
  ['سموثي البروتين الأخضر', 'سبانخ، موز، بروتين نباتي، حليب لوز', 28, 220, 18, 25, 6, 'العصائر', 4.5, 1],
  ['برجر نباتي صحي', 'برجر فاصوليا سوداء، خبز كامل، خضار طازجة', 42, 390, 16, 52, 12, 'البروتينات', 4.6, 1],
  ['باستا الحبوب الكاملة مع الخضار', 'باستا قمح كامل، طماطم، باذنجان، زيت زيتون', 40, 360, 14, 58, 9, 'وجبات رئيسية', 4.7, 1],
  ['تاكو السمك الصحي', 'سمك مشوي، تورتيلا ذرة، كول سلو، صلصة لايم', 44, 370, 24, 35, 14, 'وجبات رئيسية', 4.8, 1],
];

sampleMeals.forEach(meal => {
  mealStmt.run(...meal);
});
console.log('✅ Sample meals added');

// Sample addresses
const addressStmt = db.prepare(`
  INSERT INTO addresses (user_id, title, full_address, building_number, floor_number, apartment_number, district, city, postal_code, special_instructions, is_default)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

addressStmt.run('user123', 'المنزل', 'شارع الملك فهد، حي النخيل، الرياض', '4567', '3', '12', 'النخيل', 'الرياض', '12345', 'بجوار مسجد النور', 1);
addressStmt.run('user123', 'العمل', 'طريق الملك عبدالعزيز، حي العليا، الرياض', '890', '7', '45', 'العليا', 'الرياض', '11564', 'برج الأعمال - المدخل الشرقي', 0);
console.log('✅ Sample addresses added');

// Sample order
const orderStmt = db.prepare(`
  INSERT INTO orders (user_id, address_id, total_amount, delivery_fee, status, notes)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const orderResult = orderStmt.run('user123', 1, 110, 15, 'delivered', 'توصيل سريع من فضلك');

const orderItemStmt = db.prepare(`
  INSERT INTO order_items (order_id, meal_id, quantity, price)
  VALUES (?, ?, ?, ?)
`);
orderItemStmt.run(orderResult.lastInsertRowid, 1, 1, 45);
orderItemStmt.run(orderResult.lastInsertRowid, 2, 1, 65);
console.log('✅ Sample order added');

console.log('\n✨ Database initialized successfully!');
console.log(`📊 Database location: ${path.join(__dirname, '../database.db')}\n`);

db.close();
