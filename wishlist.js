import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    if (req.method === 'GET') {
      const { data: wishlistItems, error: wishError } = await supabase
        .from('wishlist')
        .select('*')
        .eq('user_id', user.id);

      if (wishError) throw wishError;
      if (!wishlistItems || wishlistItems.length === 0) return res.status(200).json([]);

      const productIds = wishlistItems.map(item => item.product_id);
      const { data: products, error: prodError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds);

      if (prodError) throw prodError;

      const wishlistWithProducts = wishlistItems.map(item => {
        const product = products.find(p => p.id === item.product_id);
        return {
          ...item,
          product
        };
      }).filter(item => item.product !== undefined);

      return res.status(200).json(wishlistWithProducts);
    }

    if (req.method === 'POST') {
      const { product_id } = req.body;
      if (!product_id) return res.status(400).json({ error: 'Product ID is required' });

      // Check if already in wishlist
      const { data: existing, error: existError } = await supabase
        .from('wishlist')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', product_id)
        .maybeSingle();

      if (existError) throw existError;

      if (existing) {
        // Remove from wishlist
        const { error: deleteError } = await supabase
          .from('wishlist')
          .delete()
          .eq('id', existing.id);

        if (deleteError) throw deleteError;
        return res.status(200).json({ success: true, added: false, message: 'Removed from wishlist' });
      } else {
        // Add to wishlist
        const { data: newItem, error: insertError } = await supabase
          .from('wishlist')
          .insert({
            user_id: user.id,
            product_id,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) throw insertError;
        return res.status(201).json({ success: true, added: true, item: newItem, message: 'Added to wishlist' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Wishlist API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
