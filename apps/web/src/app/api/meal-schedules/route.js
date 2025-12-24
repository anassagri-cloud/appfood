import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { subscription_id, meal_id, scheduled_date, delivery_time } = body;

    if (!subscription_id || !meal_id || !scheduled_date || !delivery_time) {
      return Response.json({ error: 'بيانات مطلوبة مفقودة' }, { status: 400 });
    }

    // التحقق من أن التاريخ ليس يوم جمعة
    const scheduleDate = new Date(scheduled_date);
    if (scheduleDate.getDay() === 5) { // 5 = Friday
      return Response.json({ error: 'لا يمكن جدولة وجبات يوم الجمعة' }, { status: 400 });
    }

    // التحقق من وجود الاشتراك والوجبات المتبقية
    const [subscription] = await sql`
      SELECT * FROM subscriptions 
      WHERE id = ${subscription_id} AND is_active = true AND remaining_meals > 0
    `;

    if (!subscription) {
      return Response.json({ error: 'الاشتراك غير متاح أو لا توجد وجبات متبقية' }, { status: 400 });
    }

    // التحقق من أن الوجبة متاحة للباقة
    const [availableMeal] = await sql`
      SELECT pm.* FROM package_meals pm
      WHERE pm.package_type = ${subscription.package_type} 
      AND pm.meal_id = ${meal_id} AND pm.is_available = true
    `;

    if (!availableMeal) {
      return Response.json({ error: 'هذه الوجبة غير متاحة لباقتك' }, { status: 400 });
    }

    // إنشاء الجدولة
    const [schedule] = await sql`
      INSERT INTO meal_schedules 
      (subscription_id, meal_id, scheduled_date, delivery_time)
      VALUES (${subscription_id}, ${meal_id}, ${scheduled_date}, ${delivery_time})
      RETURNING *
    `;

    // تقليل عدد الوجبات المتبقية
    await sql`
      UPDATE subscriptions 
      SET remaining_meals = remaining_meals - 1
      WHERE id = ${subscription_id}
    `;

    return Response.json({ schedule });
  } catch (error) {
    console.error('Error creating meal schedule:', error);
    return Response.json({ error: 'خطأ في جدولة الوجبة' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subscription_id = searchParams.get('subscription_id');
    const date_from = searchParams.get('date_from');
    const date_to = searchParams.get('date_to');

    if (!subscription_id) {
      return Response.json({ error: 'معرف الاشتراك مطلوب' }, { status: 400 });
    }

    let query = sql`
      SELECT 
        ms.*,
        m.name as meal_name,
        m.description as meal_description,
        m.image_url as meal_image,
        m.calories,
        m.protein,
        m.carbs,
        m.fat
      FROM meal_schedules ms
      JOIN meals m ON ms.meal_id = m.id
      WHERE ms.subscription_id = ${subscription_id}
    `;

    const conditions = [];
    const values = [];

    if (date_from) {
      conditions.push(`ms.scheduled_date >= $${values.length + 1}`);
      values.push(date_from);
    }

    if (date_to) {
      conditions.push(`ms.scheduled_date <= $${values.length + 1}`);
      values.push(date_to);
    }

    let finalQuery = `
      SELECT 
        ms.*,
        m.name as meal_name,
        m.description as meal_description,
        m.image_url as meal_image,
        m.calories,
        m.protein,
        m.carbs,
        m.fat
      FROM meal_schedules ms
      JOIN meals m ON ms.meal_id = m.id
      WHERE ms.subscription_id = $1
    `;

    const queryParams = [subscription_id];

    if (conditions.length > 0) {
      finalQuery += ' AND ' + conditions.join(' AND ');
      queryParams.push(...values);
    }

    finalQuery += ' ORDER BY ms.scheduled_date ASC';

    const schedules = await sql(finalQuery, queryParams);

    return Response.json({ schedules });
  } catch (error) {
    console.error('Error fetching meal schedules:', error);
    return Response.json({ error: 'خطأ في استرجاع الجدولة' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { schedule_id, meal_id, delivery_time } = body;

    if (!schedule_id) {
      return Response.json({ error: 'معرف الجدولة مطلوب' }, { status: 400 });
    }

    // تحديث الجدولة
    const [updatedSchedule] = await sql`
      UPDATE meal_schedules 
      SET meal_id = COALESCE(${meal_id}, meal_id),
          delivery_time = COALESCE(${delivery_time}, delivery_time),
          updated_at = NOW()
      WHERE id = ${schedule_id}
      RETURNING *
    `;

    if (!updatedSchedule) {
      return Response.json({ error: 'الجدولة غير موجودة' }, { status: 404 });
    }

    return Response.json({ schedule: updatedSchedule });
  } catch (error) {
    console.error('Error updating meal schedule:', error);
    return Response.json({ error: 'خطأ في تحديث الجدولة' }, { status: 500 });
  }
}