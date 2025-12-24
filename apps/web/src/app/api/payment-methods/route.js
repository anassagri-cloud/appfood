import sql from '@/app/api/utils/sql';

// جلب جميع طرق الدفع للمستخدم
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');

    if (!user_id) {
      return Response.json({ error: 'مطلوب معرف المستخدم' }, { status: 400 });
    }

    const paymentMethods = await sql`
      SELECT * FROM payment_methods 
      WHERE user_id = ${user_id} AND is_active = true
      ORDER BY is_default DESC, created_at DESC
    `;

    return Response.json({ payment_methods: paymentMethods });
  } catch (error) {
    console.error('خطأ في جلب طرق الدفع:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// إضافة طريقة دفع جديدة
export async function POST(request) {
  try {
    const {
      user_id,
      payment_type,
      card_last_four,
      card_brand,
      cardholder_name,
      expiry_month,
      expiry_year,
      is_default
    } = await request.json();

    if (!user_id || !payment_type) {
      return Response.json({
        error: 'مطلوب: معرف المستخدم ونوع طريقة الدفع'
      }, { status: 400 });
    }

    // التحقق من صحة نوع الدفع
    const validPaymentTypes = ['credit_card', 'debit_card', 'apple_pay', 'stc_pay', 'mada'];
    if (!validPaymentTypes.includes(payment_type)) {
      return Response.json({ error: 'نوع طريقة الدفع غير صحيح' }, { status: 400 });
    }

    // إذا كانت طريقة الدفع الجديدة افتراضية، إلغاء الافتراضية السابقة
    if (is_default) {
      await sql`
        UPDATE payment_methods 
        SET is_default = false 
        WHERE user_id = ${user_id} AND is_default = true
      `;
    }

    const result = await sql`
      INSERT INTO payment_methods (
        user_id, payment_type, card_last_four, card_brand,
        cardholder_name, expiry_month, expiry_year, is_default
      ) VALUES (
        ${user_id}, ${payment_type}, ${card_last_four || null},
        ${card_brand || null}, ${cardholder_name || null},
        ${expiry_month || null}, ${expiry_year || null}, ${is_default || false}
      ) RETURNING *
    `;

    return Response.json({ 
      payment_method: result[0], 
      message: 'تم إضافة طريقة الدفع بنجاح' 
    });
  } catch (error) {
    console.error('خطأ في إضافة طريقة الدفع:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// تحديث طريقة دفع
export async function PUT(request) {
  try {
    const {
      id,
      user_id,
      payment_type,
      card_last_four,
      card_brand,
      cardholder_name,
      expiry_month,
      expiry_year,
      is_default
    } = await request.json();

    if (!id || !user_id) {
      return Response.json({
        error: 'مطلوب: معرف طريقة الدفع ومعرف المستخدم'
      }, { status: 400 });
    }

    // التحقق من أن طريقة الدفع تنتمي للمستخدم
    const existing = await sql`
      SELECT id FROM payment_methods WHERE id = ${id} AND user_id = ${user_id}
    `;

    if (existing.length === 0) {
      return Response.json({ error: 'طريقة الدفع غير موجودة' }, { status: 404 });
    }

    // إذا كانت طريقة الدفع المحدثة ستصبح افتراضية، إلغاء الافتراضية السابقة
    if (is_default) {
      await sql`
        UPDATE payment_methods 
        SET is_default = false 
        WHERE user_id = ${user_id} AND is_default = true AND id != ${id}
      `;
    }

    const result = await sql`
      UPDATE payment_methods SET
        payment_type = ${payment_type || 'credit_card'},
        card_last_four = ${card_last_four || null},
        card_brand = ${card_brand || null},
        cardholder_name = ${cardholder_name || null},
        expiry_month = ${expiry_month || null},
        expiry_year = ${expiry_year || null},
        is_default = ${is_default || false}
      WHERE id = ${id} AND user_id = ${user_id}
      RETURNING *
    `;

    return Response.json({ 
      payment_method: result[0], 
      message: 'تم تحديث طريقة الدفع بنجاح' 
    });
  } catch (error) {
    console.error('خطأ في تحديث طريقة الدفع:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// حذف طريقة دفع (تعطيل)
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const user_id = searchParams.get('user_id');

    if (!id || !user_id) {
      return Response.json({
        error: 'مطلوب: معرف طريقة الدفع ومعرف المستخدم'
      }, { status: 400 });
    }

    // التحقق من أن طريقة الدفع تنتمي للمستخدم
    const existing = await sql`
      SELECT id, is_default FROM payment_methods 
      WHERE id = ${id} AND user_id = ${user_id}
    `;

    if (existing.length === 0) {
      return Response.json({ error: 'طريقة الدفع غير موجودة' }, { status: 404 });
    }

    // تعطيل طريقة الدفع بدلاً من حذفها
    await sql`
      UPDATE payment_methods 
      SET is_active = false, is_default = false
      WHERE id = ${id} AND user_id = ${user_id}
    `;

    // إذا كانت طريقة الدفع المحذوفة هي الافتراضية، جعل أول طريقة دفع افتراضية
    if (existing[0].is_default) {
      await sql`
        UPDATE payment_methods 
        SET is_default = true 
        WHERE user_id = ${user_id} AND is_active = true
        AND id = (
          SELECT id FROM payment_methods 
          WHERE user_id = ${user_id} AND is_active = true
          ORDER BY created_at 
          LIMIT 1
        )
      `;
    }

    return Response.json({ message: 'تم حذف طريقة الدفع بنجاح' });
  } catch (error) {
    console.error('خطأ في حذف طريقة الدفع:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}