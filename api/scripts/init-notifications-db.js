/**
 * 🔔 Notification System Database Initialization
 * 
 * نظام التنبيهات المتكامل - Database Schema
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../database.json');

// قراءة قاعدة البيانات الحالية
const loadDatabase = () => {
  if (fs.existsSync(DB_PATH)) {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  }
  return {};
};

// حفظ قاعدة البيانات
const saveDatabase = (db) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
};

// إنشاء البيانات الأولية
const initNotificationSystem = () => {
  const db = loadDatabase();

  // 1️⃣ جدول التنبيهات الرئيسي
  db.notifications = db.notifications || [];

  // 2️⃣ جدول قوالب التنبيهات
  db.notificationTemplates = [
    {
      id: 'sub_activated',
      type: 'subscription',
      title_ar: 'تم تفعيل اشتراكك 🎉',
      title_en: 'Subscription Activated 🎉',
      body_ar: 'مرحباً {{userName}}، تم تفعيل اشتراكك {{planName}} بنجاح. استمتع بوجباتك الصحية!',
      body_en: 'Hello {{userName}}, your {{planName}} subscription has been activated successfully!',
      priority: 'high',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['userName', 'planName', 'startDate', 'endDate'],
      icon: '🎉',
      color: '#10b981'
    },
    {
      id: 'sub_expiring_soon',
      type: 'subscription',
      title_ar: 'اشتراكك ينتهي قريباً ⏰',
      title_en: 'Subscription Expiring Soon ⏰',
      body_ar: 'اشتراكك {{planName}} سينتهي خلال {{daysLeft}} أيام. جدّد الآن للاستمرار!',
      body_en: 'Your {{planName}} subscription expires in {{daysLeft}} days. Renew now!',
      priority: 'medium',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['planName', 'daysLeft', 'expiryDate'],
      icon: '⏰',
      color: '#f59e0b',
      triggerDays: [7, 3, 1] // إرسال قبل 7، 3، 1 أيام
    },
    {
      id: 'sub_renewed',
      type: 'subscription',
      title_ar: 'تم تجديد اشتراكك ✅',
      title_en: 'Subscription Renewed ✅',
      body_ar: 'شكراً {{userName}}! تم تجديد اشتراكك حتى {{newEndDate}}',
      body_en: 'Thank you {{userName}}! Your subscription renewed until {{newEndDate}}',
      priority: 'high',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['userName', 'newEndDate', 'amount'],
      icon: '✅',
      color: '#10b981'
    },
    {
      id: 'payment_success',
      type: 'payment',
      title_ar: 'تم الدفع بنجاح 💳',
      title_en: 'Payment Successful 💳',
      body_ar: 'تم استلام دفعتك بمبلغ {{amount}} ريال بنجاح',
      body_en: 'Payment of {{amount}} SAR received successfully',
      priority: 'high',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['amount', 'currency', 'invoiceNumber'],
      icon: '💳',
      color: '#10b981'
    },
    {
      id: 'payment_failed',
      type: 'payment',
      title_ar: 'فشل الدفع ❌',
      title_en: 'Payment Failed ❌',
      body_ar: 'عذراً، فشل إتمام عملية الدفع. يرجى المحاولة مرة أخرى.',
      body_en: 'Sorry, payment failed. Please try again.',
      priority: 'critical',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['errorMessage', 'amount'],
      icon: '❌',
      color: '#ef4444'
    },
    {
      id: 'meals_selected',
      type: 'meal',
      title_ar: 'تم تأكيد وجباتك 🍱',
      title_en: 'Meals Confirmed 🍱',
      body_ar: 'تم تأكيد اختيار وجباتك للأسبوع القادم ({{mealsCount}} وجبة)',
      body_en: 'Your meal selection confirmed for next week ({{mealsCount}} meals)',
      priority: 'medium',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['mealsCount', 'weekStart', 'weekEnd'],
      icon: '🍱',
      color: '#3b82f6'
    },
    {
      id: 'delivery_reminder',
      type: 'meal',
      title_ar: 'تذكير بموعد التسليم 📦',
      title_en: 'Delivery Reminder 📦',
      body_ar: 'وجبتك ستصل غداً في {{deliveryTime}}. كن مستعداً!',
      body_en: 'Your meal arrives tomorrow at {{deliveryTime}}. Be ready!',
      priority: 'medium',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['deliveryTime', 'deliveryDate', 'mealName'],
      icon: '📦',
      color: '#3b82f6'
    },
    {
      id: 'out_for_delivery',
      type: 'meal',
      title_ar: 'طلبك في الطريق 🚚',
      title_en: 'Out for Delivery 🚚',
      body_ar: 'طلبك #{{orderNumber}} خرج للتوصيل. سيصلك خلال {{estimatedTime}} دقيقة',
      body_en: 'Order #{{orderNumber}} out for delivery. Arrives in {{estimatedTime}} minutes',
      priority: 'high',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['orderNumber', 'estimatedTime', 'driverName', 'driverPhone'],
      icon: '🚚',
      color: '#f59e0b'
    },
    {
      id: 'delivery_completed',
      type: 'meal',
      title_ar: 'تم التوصيل ✅',
      title_en: 'Delivered ✅',
      body_ar: 'تم توصيل طلبك #{{orderNumber}}. بالهناء والشفاء! 🍽️',
      body_en: 'Order #{{orderNumber}} delivered. Enjoy your meal! 🍽️',
      priority: 'medium',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['orderNumber', 'deliveryTime'],
      icon: '✅',
      color: '#10b981'
    },
    {
      id: 'drink_water',
      type: 'health',
      title_ar: 'حان وقت شرب الماء 💧',
      title_en: 'Time to Drink Water 💧',
      body_ar: 'تذكير: اشرب كوب ماء الآن للحفاظ على ترطيب جسمك',
      body_en: 'Reminder: Drink a glass of water to stay hydrated',
      priority: 'low',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: [],
      icon: '💧',
      color: '#06b6d4'
    },
    {
      id: 'meal_time',
      type: 'health',
      title_ar: 'حان موعد وجبتك 🍽️',
      title_en: 'Meal Time 🍽️',
      body_ar: 'حان موعد {{mealType}}! استمتع بوجبتك الصحية',
      body_en: 'Time for {{mealType}}! Enjoy your healthy meal',
      priority: 'medium',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['mealType', 'mealName', 'calories'],
      icon: '🍽️',
      color: '#8b5cf6'
    },
    {
      id: 'calories_exceeded',
      type: 'health',
      title_ar: 'تنبيه: تجاوزت السعرات اليومية ⚠️',
      title_en: 'Alert: Daily Calories Exceeded ⚠️',
      body_ar: 'تجاوزت السعرات اليومية المستهدفة ({{targetCalories}} سعر)',
      body_en: 'You exceeded daily calorie target ({{targetCalories}} cal)',
      priority: 'low',
      channels: ['in-app'],
      isActive: false, // اختياري
      variables: ['targetCalories', 'currentCalories'],
      icon: '⚠️',
      color: '#ef4444'
    },
    {
      id: 'meal_suggestion',
      type: 'health',
      title_ar: 'اقتراح وجبة لك 🥗',
      title_en: 'Meal Suggestion 🥗',
      body_ar: 'بناءً على خطتك، نقترح عليك: {{mealName}} ({{calories}} سعر)',
      body_en: 'Based on your plan, we suggest: {{mealName}} ({{calories}} cal)',
      priority: 'low',
      channels: ['push', 'in-app'],
      isActive: true,
      variables: ['mealName', 'calories', 'protein', 'carbs'],
      icon: '🥗',
      color: '#10b981'
    },
    {
      id: 'special_offer',
      type: 'marketing',
      title_ar: 'عرض خاص لك 🎁',
      title_en: 'Special Offer 🎁',
      body_ar: 'خصم {{discount}}% على الاشتراك الشهري! العرض ينتهي قريباً',
      body_en: '{{discount}}% off monthly subscription! Offer ends soon',
      priority: 'low',
      channels: ['push', 'in-app', 'email'],
      isActive: true,
      variables: ['discount', 'expiryDate', 'offerCode'],
      icon: '🎁',
      color: '#ec4899'
    }
  ];

  // 3️⃣ جدول إعدادات التنبيهات للمستخدمين
  db.notificationSettings = db.notificationSettings || [];

  // 4️⃣ جدول سجلات التنبيهات (Logs)
  db.notificationLogs = db.notificationLogs || [];

  // 5️⃣ جدول الإشعارات المجدولة
  db.scheduledNotifications = db.scheduledNotifications || [];

  // حفظ التغييرات
  saveDatabase(db);

  console.log('✅ Notification System Database initialized successfully!');
  console.log('📋 Added', db.notificationTemplates.length, 'notification templates');
  console.log('🔔 System ready for notifications');
};

// تشغيل
initNotificationSystem();

module.exports = { initNotificationSystem };
