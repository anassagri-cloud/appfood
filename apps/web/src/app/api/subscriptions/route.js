import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { user_id, package_type, duration_days, scheduling_type = 'daily' } = body;

    if (!user_id || !package_type || !duration_days) {
      return Response.json({ error: 'بيانات مطلوبة مفقودة' }, { status: 400 });
    }

    // حساب تاريخ البداية والنهاية
    const start_date = new Date();
    const end_date = new Date();
    end_date.setDate(start_date.getDate() + duration_days);

    // إنشاء الاشتراك
    const [subscription] = await sql`
      INSERT INTO subscriptions 
      (user_id, package_type, duration_days, total_meals, remaining_meals, start_date, end_date, scheduling_type)
      VALUES (${user_id}, ${package_type}, ${duration_days}, ${duration_days}, ${duration_days}, 
              ${start_date.toISOString().split('T')[0]}, ${end_date.toISOString().split('T')[0]}, ${scheduling_type})
      RETURNING *
    `;

    return Response.json({ subscription });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return Response.json({ error: 'خطأ في إنشاء الاشتراك' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');

    if (!user_id) {
      return Response.json({ error: 'معرف المستخدم مطلوب' }, { status: 400 });
    }

    const subscriptions = await sql`
      SELECT * FROM subscriptions 
      WHERE user_id = ${user_id} AND is_active = true
      ORDER BY created_at DESC
    `;

    return Response.json({ subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return Response.json({ error: 'خطأ في استرجاع الاشتراكات' }, { status: 500 });
  }
}