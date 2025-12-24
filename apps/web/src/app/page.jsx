
import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:8083/api/restaurant';

export default function Page() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`${API_BASE_URL}/meals`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          mode: 'cors',
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.meals) {
          setMeals(data.meals);
        } else {
          setError('فشل في جلب البيانات من الخادم');
        }
      } catch (err) {
        console.error('Error fetching meals:', err);
        setError(`خطأ في الاتصال بالخادم: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل الوجبات...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            إعادة المحاولة
          </button>
          <div className="mt-4 text-sm text-gray-600">
            <p>تأكد من أن الخادم يعمل على: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:8083</code></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="text-green-600 text-3xl ml-3">🥗</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">مطعم الطعام الصحي</h1>
                <p className="text-gray-600">وجبات صحية ومتوازنة</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <a 
                href="http://localhost:8083/restaurant-admin.html" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                لوحة الإدارة
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">الوجبات المتاحة</h2>
          <p className="text-gray-600">اختر من مجموعة متنوعة من الوجبات الصحية</p>
        </div>

        {/* Meals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meals.map((meal) => (
            <div key={meal.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                {meal.image_url ? (
                  <img 
                    src={meal.image_url} 
                    alt={meal.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-6xl">🥗</div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{meal.name}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{meal.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className="text-yellow-500 text-sm">⭐</span>
                    <span className="text-sm text-gray-600 mr-1">{meal.rating}</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{meal.price} ريال</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-sm text-gray-600 mb-4">
                  <div className="text-center">
                    <div className="font-semibold">{meal.calories}</div>
                    <div>سعرة</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{meal.protein}g</div>
                    <div>بروتين</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{meal.carbs}g</div>
                    <div>كربوهيدرات</div>
                  </div>
                </div>

                <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">
                  إضافة للسلة
                </button>
              </div>
            </div>
          ))}
        </div>

        {meals.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🍽️</div>
            <p className="text-gray-600 text-lg">لا توجد وجبات متاحة حالياً</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2025 مطعم الطعام الصحي. جميع الحقوق محفوظة.</p>
            <div className="mt-4 flex justify-center space-x-6 space-x-reverse">
              <a href="http://localhost:8082/" target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-700">
                تطبيق الموبايل
              </a>
              <a href="http://localhost:8083/restaurant-admin.html" target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-700">
                لوحة الإدارة
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
