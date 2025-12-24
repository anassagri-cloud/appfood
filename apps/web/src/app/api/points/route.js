import sql from '@/app/api/utils/sql';

// جلب رصيد النقاط وآخر المعاملات للمستخدم
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');
    const limit = searchParams.get('limit') || '20';

    if (!user_id) {
      return Response.json({ error: 'مطلوب معرف المستخدم' }, { status: 400 });
    }

    // حساب الرصيد الحالي للنقاط
    const balanceResult = await sql`
      SELECT 
        COALESCE(SUM(CASE 
          WHEN transaction_type = 'earned' OR transaction_type = 'bonus' THEN points
          WHEN transaction_type = 'redeemed' OR transaction_type = 'expired' THEN -points
          ELSE 0
        END), 0) as total_points
      FROM points_transactions 
      WHERE user_id = ${user_id}
    `;

    // جلب آخر المعاملات
    const transactions = await sql`
      SELECT * FROM points_transactions 
      WHERE user_id = ${user_id}
      ORDER BY created_at DESC
      LIMIT ${parseInt(limit)}
    `;

    // جلب إعدادات برنامج النقاط
    const settings = await sql`
      SELECT * FROM points_settings LIMIT 1
    `;

    return Response.json({
      balance: balanceResult[0]?.total_points || 0,
      transactions,
      settings: settings[0] || {}
    });
  } catch (error) {
    console.error('خطأ في جلب بيانات النقاط:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// إضافة نقاط جديدة (كسب أو مكافأة)
export async function POST(request) {
  try {
    const {
      user_id,
      transaction_type,
      points,
      description,
      related_order_id,
      related_subscription_id
    } = await request.json();

    if (!user_id || !transaction_type || !points) {
      return Response.json({
        error: 'مطلوب: معرف المستخدم، نوع المعاملة، وعدد النقاط'
      }, { status: 400 });
    }

    // التحقق من صحة نوع المعاملة
    const validTypes = ['earned', 'redeemed', 'expired', 'bonus'];
    if (!validTypes.includes(transaction_type)) {
      return Response.json({ error: 'نوع المعاملة غير صحيح' }, { status: 400 });
    }

    // للاسترداد، التحقق من توفر الرصيد الكافي
    if (transaction_type === 'redeemed') {
      const balanceResult = await sql`
        SELECT 
          COALESCE(SUM(CASE 
            WHEN transaction_type = 'earned' OR transaction_type = 'bonus' THEN points
            WHEN transaction_type = 'redeemed' OR transaction_type = 'expired' THEN -points
            ELSE 0
          END), 0) as total_points
        FROM points_transactions 
        WHERE user_id = ${user_id}
      `;

      const currentBalance = balanceResult[0]?.total_points || 0;
      if (currentBalance < points) {
        return Response.json({ 
          error: 'رصيد النقاط غير كافي',
          current_balance: currentBalance,
          required_points: points
        }, { status: 400 });
      }
    }

    // تحديد تاريخ انتهاء النقاط للنقاط المكتسبة
    let expiry_date = null;
    if (transaction_type === 'earned' || transaction_type === 'bonus') {
      const settings = await sql`
        SELECT points_expiry_months FROM points_settings LIMIT 1
      `;
      if (settings.length > 0) {
        expiry_date = new Date();
        expiry_date.setMonth(expiry_date.getMonth() + settings[0].points_expiry_months);
        expiry_date = expiry_date.toISOString().split('T')[0];
      }
    }

    const result = await sql`
      INSERT INTO points_transactions (
        user_id, transaction_type, points, description,
        related_order_id, related_subscription_id, expiry_date
      ) VALUES (
        ${user_id}, ${transaction_type}, ${points}, ${description || null},
        ${related_order_id || null}, ${related_subscription_id || null}, ${expiry_date}
      ) RETURNING *
    `;

    // حساب الرصيد الجديد
    const newBalanceResult = await sql`
      SELECT 
        COALESCE(SUM(CASE 
          WHEN transaction_type = 'earned' OR transaction_type = 'bonus' THEN points
          WHEN transaction_type = 'redeemed' OR transaction_type = 'expired' THEN -points
          ELSE 0
        END), 0) as total_points
      FROM points_transactions 
      WHERE user_id = ${user_id}
    `;

    return Response.json({
      transaction: result[0],
      new_balance: newBalanceResult[0]?.total_points || 0,
      message: 'تم تحديث النقاط بنجاح'
    });
  } catch (error) {
    console.error('خطأ في إضافة النقاط:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

// استرداد النقاط
export async function PUT(request) {
  try {
    const { user_id, points_to_redeem, description } = await request.json();

    if (!user_id || !points_to_redeem) {
      return Response.json({
        error: 'مطلوب: معرف المستخدم وعدد النقاط للاسترداد'
      }, { status: 400 });
    }

    // التحقق من الحد الأدنى للاسترداد
    const settings = await sql`
      SELECT minimum_redeem_points FROM points_settings LIMIT 1
    `;

    const minRedeemPoints = settings[0]?.minimum_redeem_points || 100;
    if (points_to_redeem < minRedeemPoints) {
      return Response.json({
        error: `الحد الأدنى للاسترداد هو ${minRedeemPoints} نقطة`
      }, { status: 400 });
    }

    // التحقق من توفر الرصيد الكافي
    const balanceResult = await sql`
      SELECT 
        COALESCE(SUM(CASE 
          WHEN transaction_type = 'earned' OR transaction_type = 'bonus' THEN points
          WHEN transaction_type = 'redeemed' OR transaction_type = 'expired' THEN -points
          ELSE 0
        END), 0) as total_points
      FROM points_transactions 
      WHERE user_id = ${user_id}
    `;

    const currentBalance = balanceResult[0]?.total_points || 0;
    if (currentBalance < points_to_redeem) {
      return Response.json({
        error: 'رصيد النقاط غير كافي',
        current_balance: currentBalance,
        required_points: points_to_redeem
      }, { status: 400 });
    }

    // إضافة معاملة الاسترداد
    const result = await sql`
      INSERT INTO points_transactions (
        user_id, transaction_type, points, description
      ) VALUES (
        ${user_id}, 'redeemed', ${points_to_redeem}, 
        ${description || 'استرداد نقاط'}
      ) RETURNING *
    `;

    const newBalance = currentBalance - points_to_redeem;

    return Response.json({
      transaction: result[0],
      new_balance: newBalance,
      redeemed_amount: points_to_redeem,
      message: 'تم استرداد النقاط بنجاح'
    });
  } catch (error) {
    console.error('خطأ في استرداد النقاط:', error);
    return Response.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}