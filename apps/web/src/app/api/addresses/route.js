import sql from '@/app/api/utils/sql';

// جلب جميع عناوين المستخدم
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');

    if (!user_id) {
      return Response.json({ error: 'مطلوب معرف المستخدم' }, { status: 400 });
    }

    const addresses = await sql`
      SELECT * FROM addresses 
      WHERE user_id = ${user_id}
      ORDER BY is_default DESC, created_at DESC
    `;

    return Response.json({ addresses });
  } catch (error) {
    console.error('خطأ في جلب العناوين:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// إضافة عنوان جديد
export async function POST(request) {
  try {
    const {
      user_id,
      title,
      full_address,
      building_number,
      floor_number,
      apartment_number,
      district,
      city,
      postal_code,
      latitude,
      longitude,
      is_default,
      special_instructions
    } = await request.json();

    if (!user_id || !title || !full_address || !city) {
      return Response.json({
        error: 'مطلوب: معرف المستخدم، العنوان، العنوان الكامل، والمدينة'
      }, { status: 400 });
    }

    // إذا كان العنوان الجديد افتراضي، إلغاء العنوان الافتراضي السابق
    if (is_default) {
      await sql`
        UPDATE addresses 
        SET is_default = false 
        WHERE user_id = ${user_id} AND is_default = true
      `;
    }

    const result = await sql`
      INSERT INTO addresses (
        user_id, title, full_address, building_number, floor_number,
        apartment_number, district, city, postal_code, latitude,
        longitude, is_default, special_instructions
      ) VALUES (
        ${user_id}, ${title}, ${full_address}, ${building_number || null},
        ${floor_number || null}, ${apartment_number || null}, ${district || null},
        ${city}, ${postal_code || null}, ${latitude || null},
        ${longitude || null}, ${is_default || false}, ${special_instructions || null}
      ) RETURNING *
    `;

    return Response.json({ 
      address: result[0], 
      message: 'تم إضافة العنوان بنجاح' 
    });
  } catch (error) {
    console.error('خطأ في إضافة العنوان:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// تحديث عنوان
export async function PUT(request) {
  try {
    const {
      id,
      user_id,
      title,
      full_address,
      building_number,
      floor_number,
      apartment_number,
      district,
      city,
      postal_code,
      latitude,
      longitude,
      is_default,
      special_instructions
    } = await request.json();

    if (!id || !user_id) {
      return Response.json({
        error: 'مطلوب: معرف العنوان ومعرف المستخدم'
      }, { status: 400 });
    }

    // التحقق من أن العنوان ينتمي للمستخدم
    const existing = await sql`
      SELECT id FROM addresses WHERE id = ${id} AND user_id = ${user_id}
    `;

    if (existing.length === 0) {
      return Response.json({ error: 'العنوان غير موجود' }, { status: 404 });
    }

    // إذا كان العنوان المحدث سيصبح افتراضي، إلغاء العنوان الافتراضي السابق
    if (is_default) {
      await sql`
        UPDATE addresses 
        SET is_default = false 
        WHERE user_id = ${user_id} AND is_default = true AND id != ${id}
      `;
    }

    const result = await sql`
      UPDATE addresses SET
        title = ${title || 'عنوان'},
        full_address = ${full_address || ''},
        building_number = ${building_number || null},
        floor_number = ${floor_number || null},
        apartment_number = ${apartment_number || null},
        district = ${district || null},
        city = ${city || ''},
        postal_code = ${postal_code || null},
        latitude = ${latitude || null},
        longitude = ${longitude || null},
        is_default = ${is_default || false},
        special_instructions = ${special_instructions || null}
      WHERE id = ${id} AND user_id = ${user_id}
      RETURNING *
    `;

    return Response.json({ 
      address: result[0], 
      message: 'تم تحديث العنوان بنجاح' 
    });
  } catch (error) {
    console.error('خطأ في تحديث العنوان:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// حذف عنوان
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const user_id = searchParams.get('user_id');

    if (!id || !user_id) {
      return Response.json({
        error: 'مطلوب: معرف العنوان ومعرف المستخدم'
      }, { status: 400 });
    }

    // التحقق من أن العنوان ينتمي للمستخدم
    const existing = await sql`
      SELECT id, is_default FROM addresses WHERE id = ${id} AND user_id = ${user_id}
    `;

    if (existing.length === 0) {
      return Response.json({ error: 'العنوان غير موجود' }, { status: 404 });
    }

    await sql`DELETE FROM addresses WHERE id = ${id} AND user_id = ${user_id}`;

    // إذا كان العنوان المحذوف هو الافتراضي، جعل أول عنوان افتراضي
    if (existing[0].is_default) {
      await sql`
        UPDATE addresses 
        SET is_default = true 
        WHERE user_id = ${user_id} 
        AND id = (
          SELECT id FROM addresses 
          WHERE user_id = ${user_id} 
          ORDER BY created_at 
          LIMIT 1
        )
      `;
    }

    return Response.json({ message: 'تم حذف العنوان بنجاح' });
  } catch (error) {
    console.error('خطأ في حذف العنوان:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}