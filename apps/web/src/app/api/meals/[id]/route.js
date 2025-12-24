import sql from '@/app/api/utils/sql';

// GET /api/meals/[id] - جلب وجبة محددة
export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    if (!id) {
      return Response.json(
        { success: false, error: 'Meal ID is required' },
        { status: 400 }
      );
    }
    
    const result = await sql`
      SELECT * FROM meals WHERE id = ${id} AND is_available = true
    `;
    
    if (result.length === 0) {
      return Response.json(
        { success: false, error: 'Meal not found' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      meal: result[0]
    });
    
  } catch (error) {
    console.error('Error fetching meal:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch meal' },
      { status: 500 }
    );
  }
}

// PUT /api/meals/[id] - تحديث وجبة محددة
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    
    if (!id) {
      return Response.json(
        { success: false, error: 'Meal ID is required' },
        { status: 400 }
      );
    }
    
    // التحقق من وجود الوجبة
    const existingMeal = await sql`
      SELECT * FROM meals WHERE id = ${id}
    `;
    
    if (existingMeal.length === 0) {
      return Response.json(
        { success: false, error: 'Meal not found' },
        { status: 404 }
      );
    }
    
    // بناء الاستعلام الديناميكي للتحديث
    const updateFields = [];
    const values = [];
    let paramCount = 0;
    
    const allowedFields = ['name', 'description', 'image_url', 'price', 'calories', 'protein', 'carbs', 'fat', 'category', 'is_available', 'rating'];
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        paramCount++;
        updateFields.push(`${field} = $${paramCount}`);
        values.push(body[field]);
      }
    }
    
    if (updateFields.length === 0) {
      return Response.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }
    
    paramCount++;
    values.push(id);
    
    const query = `UPDATE meals SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await sql(query, values);
    
    return Response.json({
      success: true,
      meal: result[0]
    });
    
  } catch (error) {
    console.error('Error updating meal:', error);
    return Response.json(
      { success: false, error: 'Failed to update meal' },
      { status: 500 }
    );
  }
}

// DELETE /api/meals/[id] - حذف وجبة (إخفاءها فقط)
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    if (!id) {
      return Response.json(
        { success: false, error: 'Meal ID is required' },
        { status: 400 }
      );
    }
    
    // إخفاء الوجبة بدلاً من حذفها نهائياً
    const result = await sql`
      UPDATE meals SET is_available = false WHERE id = ${id} RETURNING *
    `;
    
    if (result.length === 0) {
      return Response.json(
        { success: false, error: 'Meal not found' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      message: 'Meal deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting meal:', error);
    return Response.json(
      { success: false, error: 'Failed to delete meal' },
      { status: 500 }
    );
  }
}