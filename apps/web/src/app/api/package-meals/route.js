import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const package_type = searchParams.get('package_type');

    if (!package_type) {
      return Response.json({ error: 'نوع الباقة مطلوب' }, { status: 400 });
    }

    // الحصول على الوجبات المتاحة للباقة
    const meals = await sql`
      SELECT 
        m.*,
        pm.is_available as package_available
      FROM package_meals pm
      JOIN meals m ON pm.meal_id = m.id
      WHERE pm.package_type = ${package_type} 
      AND pm.is_available = true 
      AND m.is_available = true
      ORDER BY m.category, m.name
    `;

    // تجميع الوجبات حسب الفئة
    const categorizedMeals = meals.reduce((acc, meal) => {
      const category = meal.category || 'main';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(meal);
      return acc;
    }, {});

    return Response.json({ 
      meals, 
      categorizedMeals,
      total: meals.length 
    });
  } catch (error) {
    console.error('Error fetching package meals:', error);
    return Response.json({ error: 'خطأ في استرجاع وجبات الباقة' }, { status: 500 });
  }
}