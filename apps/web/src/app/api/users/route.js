import sql from '@/app/api/utils/sql';

// الحصول على بيانات المستخدم
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');

    if (!user_id) {
      return Response.json({ error: 'مطلوب معرف المستخدم' }, { status: 400 });
    }

    const users = await sql`
      SELECT * FROM users 
      WHERE user_id = ${user_id}
    `;

    if (users.length === 0) {
      return Response.json({ error: 'المستخدم غير موجود' }, { status: 404 });
    }

    return Response.json({ user: users[0] });
  } catch (error) {
    console.error('خطأ في جلب بيانات المستخدم:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// إنشاء أو تحديث بيانات المستخدم
export async function POST(request) {
  try {
    const {
      user_id,
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      gender,
      profile_image_url
    } = await request.json();

    if (!user_id || !first_name || !last_name || !email) {
      return Response.json({ 
        error: 'مطلوب: معرف المستخدم، الاسم الأول، الاسم الأخير، والبريد الإلكتروني' 
      }, { status: 400 });
    }

    // التحقق من وجود المستخدم
    const existingUser = await sql`
      SELECT id FROM users WHERE user_id = ${user_id}
    `;

    let user;

    if (existingUser.length > 0) {
      // تحديث بيانات موجودة
      const updateResult = await sql`
        UPDATE users 
        SET 
          first_name = ${first_name},
          last_name = ${last_name},
          email = ${email},
          phone = ${phone || null},
          date_of_birth = ${date_of_birth || null},
          gender = ${gender || null},
          profile_image_url = ${profile_image_url || null},
          updated_at = NOW()
        WHERE user_id = ${user_id}
        RETURNING *
      `;
      user = updateResult[0];
    } else {
      // إنشاء مستخدم جديد
      const insertResult = await sql`
        INSERT INTO users (
          user_id, first_name, last_name, email, phone, 
          date_of_birth, gender, profile_image_url
        ) VALUES (
          ${user_id}, ${first_name}, ${last_name}, ${email}, ${phone || null},
          ${date_of_birth || null}, ${gender || null}, ${profile_image_url || null}
        ) RETURNING *
      `;
      user = insertResult[0];

      // إضافة نقاط الترحيب للمستخدم الجديد
      const pointsSettings = await sql`
        SELECT welcome_bonus_points FROM points_settings LIMIT 1
      `;
      
      if (pointsSettings.length > 0) {
        await sql`
          INSERT INTO points_transactions (
            user_id, transaction_type, points, description, expiry_date
          ) VALUES (
            ${user_id}, 'bonus', ${pointsSettings[0].welcome_bonus_points}, 
            'مكافأة الترحيب', CURRENT_DATE + INTERVAL '12 months'
          )
        `;
      }
    }

    return Response.json({ user, message: 'تم حفظ البيانات بنجاح' });
  } catch (error) {
    console.error('خطأ في حفظ بيانات المستخدم:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}