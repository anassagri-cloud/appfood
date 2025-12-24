import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { subscription_id, reminder_date, reminder_type = 'daily_scheduling' } = body;

    if (!subscription_id || !reminder_date) {
      return Response.json({ error: 'بيانات مطلوبة مفقودة' }, { status: 400 });
    }

    // إنشاء التنبيه
    const [reminder] = await sql`
      INSERT INTO meal_reminders 
      (subscription_id, reminder_date, reminder_type)
      VALUES (${subscription_id}, ${reminder_date}, ${reminder_type})
      RETURNING *
    `;

    return Response.json({ reminder });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return Response.json({ error: 'خطأ في إنشاء التنبيه' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subscription_id = searchParams.get('subscription_id');
    const check_pending = searchParams.get('check_pending'); // للتحقق من التنبيهات المعلقة

    if (check_pending === 'true') {
      // التحقق من المشتركين الذين لم يجدولوا وجبة الغد
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowString = tomorrow.toISOString().split('T')[0];
      
      // تجاهل يوم الجمعة
      if (tomorrow.getDay() === 5) {
        return Response.json({ pendingReminders: [] });
      }

      const pendingSubscriptions = await sql`
        SELECT DISTINCT s.*
        FROM subscriptions s
        LEFT JOIN meal_schedules ms ON s.id = ms.subscription_id 
          AND ms.scheduled_date = ${tomorrowString}
        WHERE s.is_active = true 
        AND s.remaining_meals > 0
        AND ms.id IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM meal_reminders mr 
          WHERE mr.subscription_id = s.id 
          AND mr.reminder_date = ${tomorrowString}
          AND mr.is_sent = true
        )
      `;

      return Response.json({ pendingReminders: pendingSubscriptions });
    }

    if (!subscription_id) {
      return Response.json({ error: 'معرف الاشتراك مطلوب' }, { status: 400 });
    }

    const reminders = await sql`
      SELECT * FROM meal_reminders 
      WHERE subscription_id = ${subscription_id}
      ORDER BY reminder_date DESC
    `;

    return Response.json({ reminders });
  } catch (error) {
    console.error('Error fetching reminders:', error);
    return Response.json({ error: 'خطأ في استرجاع التنبيهات' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { reminder_id, is_sent = true } = body;

    if (!reminder_id) {
      return Response.json({ error: 'معرف التنبيه مطلوب' }, { status: 400 });
    }

    // تحديث حالة التنبيه
    const [updatedReminder] = await sql`
      UPDATE meal_reminders 
      SET is_sent = ${is_sent}
      WHERE id = ${reminder_id}
      RETURNING *
    `;

    if (!updatedReminder) {
      return Response.json({ error: 'التنبيه غير موجود' }, { status: 404 });
    }

    return Response.json({ reminder: updatedReminder });
  } catch (error) {
    console.error('Error updating reminder:', error);
    return Response.json({ error: 'خطأ في تحديث التنبيه' }, { status: 500 });
  }
}