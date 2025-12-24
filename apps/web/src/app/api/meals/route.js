import sql from '@/app/api/utils/sql';

// GET /api/meals - جلب جميع الوجبات
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    let query = 'SELECT * FROM meals WHERE is_available = true';
    const values = [];
    let paramCount = 0;
    
    if (category && category !== 'all') {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      values.push(category);
    }
    
    if (search) {
      paramCount++;
      query += ` AND (LOWER(name) LIKE LOWER($${paramCount}) OR LOWER(description) LIKE LOWER($${paramCount}))`;
      values.push(`%${search}%`);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const meals = await sql(query, values);
    
    return Response.json({
      success: true,
      meals: meals
    });
    
  } catch (error) {
    console.error('Error fetching meals:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch meals' },
      { status: 500 }
    );
  }
}

// POST /api/meals - إضافة وجبة جديدة
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      name, 
      description, 
      image_url, 
      price, 
      calories, 
      protein, 
      carbs, 
      fat, 
      category 
    } = body;
    
    // التحقق من البيانات المطلوبة
    if (!name || !price) {
      return Response.json(
        { success: false, error: 'Name and price are required' },
        { status: 400 }
      );
    }
    
    const result = await sql`
      INSERT INTO meals (name, description, image_url, price, calories, protein, carbs, fat, category)
      VALUES (${name}, ${description}, ${image_url}, ${price}, ${calories}, ${protein}, ${carbs}, ${fat}, ${category || 'main'})
      RETURNING *
    `;
    
    return Response.json({
      success: true,
      meal: result[0]
    });
    
  } catch (error) {
    console.error('Error creating meal:', error);
    return Response.json(
      { success: false, error: 'Failed to create meal' },
      { status: 500 }
    );
  }
}