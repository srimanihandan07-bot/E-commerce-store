import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { q, category, minPrice, maxPrice, sort } = req.query;

      let query = supabase.from('products').select('*');

      if (category) {
        query = query.eq('category', category);
      }

      if (minPrice) {
        query = query.gte('price', parseFloat(minPrice));
      }

      if (maxPrice) {
        query = query.lte('price', parseFloat(maxPrice));
      }

      if (q) {
        query = query.ilike('name', `%${q}%`);
      }

      let { data: products, error } = await query;
      if (error) throw error;

      // Handle search in description if name search has few results
      if (q && products.length === 0) {
        const { data: descProducts, error: descError } = await supabase
          .from('products')
          .select('*')
          .ilike('description', `%${q}%`);
        if (!descError) products = descProducts;
      }

      // Sort products in JS
      if (sort && products) {
        if (sort === 'price-asc') {
          products.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
        } else if (sort === 'price-desc') {
          products.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price));
        } else if (sort === 'rating') {
          products.sort((a, b) => b.rating - a.rating);
        } else {
          // default latest
          products.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        }
      } else if (products) {
        // default latest
        products.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      }

      return res.status(200).json(products || []);
    }

    // Admin authorization required for mutating operations (POST, PUT, DELETE)
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    if (req.method === 'POST') {
      const { name, description, category, price, discount_price, stock, image_url } = req.body;
      if (!name || !price) return res.status(400).json({ error: 'Name and price are required' });

      const { data: newProduct, error: insertError } = await supabase
        .from('products')
        .insert({
          name,
          description,
          category,
          price: parseFloat(price),
          discount_price: discount_price ? parseFloat(discount_price) : null,
          stock: parseInt(stock) || 0,
          image_url,
          rating: 4.5,
          reviews_count: 0,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (insertError) throw insertError;
      return res.status(201).json(newProduct);
    }

    if (req.method === 'PUT') {
      const { id, name, description, category, price, discount_price, stock, image_url } = req.body;
      if (!id) return res.status(400).json({ error: 'Product ID is required' });

      const { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update({
          name,
          description,
          category,
          price: parseFloat(price),
          discount_price: discount_price ? parseFloat(discount_price) : null,
          stock: parseInt(stock) || 0,
          image_url,
        })
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;
      return res.status(200).json(updatedProduct);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'Product ID is required' });

      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      return res.status(200).json({ success: true, message: 'Product deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Products API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
