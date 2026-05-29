import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    if (req.method === 'GET') {
      const { data: cartItems, error: cartError } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id);

      if (cartError) throw cartError;
      if (!cartItems || cartItems.length === 0) return res.status(200).json([]);

      const productIds = cartItems.map(item => item.product_id);
      const { data: products, error: prodError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds);

      if (prodError) throw prodError;

      const cartWithProducts = cartItems.map(item => {
        const product = products.find(p => p.id === item.product_id);
        return {
          ...item,
          product
        };
      }).filter(item => item.product !== undefined); // filter out deleted products

      return res.status(200).json(cartWithProducts);
    }

    if (req.method === 'POST') {
      const { product_id, quantity } = req.body;
      if (!product_id) return res.status(400).json({ error: 'Product ID is required' });

      // Check if product exists and check stock
      const { data: product, error: prodError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', product_id)
        .maybeSingle();

      if (prodError || !product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Check if product already in cart
      const { data: existingItem, error: existError } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', product_id)
        .maybeSingle();

      if (existError) throw existError;

      const targetQty = existingItem ? existingItem.quantity + (quantity || 1) : (quantity || 1);
      
      if (targetQty > product.stock) {
        return res.status(400).json({ error: `Insufficient stock. Only ${product.stock} items available.` });
      }

      if (existingItem) {
        const { data: updatedItem, error: updateError } = await supabase
          .from('cart_items')
          .update({ quantity: targetQty })
          .eq('id', existingItem.id)
          .select()
          .single();

        if (updateError) throw updateError;
        return res.status(200).json(updatedItem);
      } else {
        const { data: newItem, error: insertError } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id,
            quantity: targetQty,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) throw insertError;
        return res.status(201).json(newItem);
      }
    }

    if (req.method === 'PUT') {
      const { id, quantity } = req.body;
      if (!id || quantity === undefined) return res.status(400).json({ error: 'Cart Item ID and quantity are required' });

      if (quantity <= 0) {
        const { error: deleteError } = await supabase
          .from('cart_items')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id);

        if (deleteError) throw deleteError;
        return res.status(200).json({ success: true, message: 'Item removed from cart' });
      }

      // Check stock
      const { data: cartItem } = await supabase
        .from('cart_items')
        .select('product_id')
        .eq('id', id)
        .single();

      if (cartItem) {
        const { data: product } = await supabase
          .from('products')
          .select('stock')
          .eq('id', cartItem.product_id)
          .single();

        if (product && quantity > product.stock) {
          return res.status(400).json({ error: `Insufficient stock. Only ${product.stock} items available.` });
        }
      }

      const { data: updatedItem, error: updateError } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;
      return res.status(200).json(updatedItem);
    }

    if (req.method === 'DELETE') {
      const { id, clearAll } = req.body;

      if (clearAll) {
        const { error: clearError } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id);

        if (clearError) throw clearError;
        return res.status(200).json({ success: true, message: 'Cart cleared successfully' });
      }

      if (!id) return res.status(400).json({ error: 'Cart Item ID is required' });

      const { error: deleteError } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;
      return res.status(200).json({ success: true, message: 'Item removed from cart' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Cart API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
