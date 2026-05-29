import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { product_id } = req.query;
      if (!product_id) return res.status(400).json({ error: 'Product ID is required' });

      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', product_id)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;
      return res.status(200).json(reviews || []);
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    if (req.method === 'POST') {
      const { product_id, rating, comment } = req.body;
      if (!product_id || !rating) return res.status(400).json({ error: 'Product ID and rating are required' });

      // Fetch user profile name
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();

      const userName = profile?.full_name || user.email.split('@')[0];

      // Insert review
      const { data: newReview, error: insertError } = await supabase
        .from('reviews')
        .insert({
          product_id,
          user_id: user.id,
          user_name: userName,
          rating: parseInt(rating),
          comment,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Recalculate average rating for product
      const { data: allReviews, error: fetchError } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', product_id);

      if (!fetchError && allReviews && allReviews.length > 0) {
        const avgRating = parseFloat((allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1));
        const reviewsCount = allReviews.length;

        await supabase
          .from('products')
          .update({
            rating: avgRating,
            reviews_count: reviewsCount
          })
          .eq('id', product_id);
      }

      return res.status(201).json(newReview);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Reviews API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
