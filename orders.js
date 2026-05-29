import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    // Fetch user profile to check if they are admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    const isAdmin = profile?.role === 'admin';

    if (req.method === 'GET') {
      const { id } = req.query;

      if (id) {
        // Fetch single order
        let query = supabase.from('orders').select('*').eq('id', id);
        if (!isAdmin) {
          query = query.eq('user_id', user.id);
        }
        const { data: order, error: orderError } = await query.maybeSingle();
        if (orderError) throw orderError;
        if (!order) return res.status(404).json({ error: 'Order not found' });

        // Fetch order items
        const { data: items, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', order.id);
        if (itemsError) throw itemsError;

        // Fetch products for items
        const productIds = items.map(item => item.product_id);
        const { data: products } = await supabase
          .from('products')
          .select('*')
          .in('id', productIds);

        const itemsWithProducts = items.map(item => ({
          ...item,
          product: products?.find(p => p.id === item.product_id)
        }));

        return res.status(200).json({ ...order, items: itemsWithProducts });
      }

      // Fetch all orders for user, or ALL orders if admin
      let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (!isAdmin) {
        query = query.eq('user_id', user.id);
      }

      const { data: orders, error: ordersError } = await query;
      if (ordersError) throw ordersError;
      if (!orders || orders.length === 0) return res.status(200).json([]);

      // Fetch order items for all these orders
      const orderIds = orders.map(o => o.id);
      const { data: orderItems, error: itemsError } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);
      if (itemsError) throw itemsError;

      // Fetch products for all these order items
      const productIds = [...new Set(orderItems.map(oi => oi.product_id))];
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds);

      const ordersWithItems = orders.map(order => {
        const items = orderItems
          .filter(oi => oi.order_id === order.id)
          .map(oi => ({
            ...oi,
            product: products?.find(p => p.id === oi.product_id)
          }));
        return {
          ...order,
          items
        };
      });

      return res.status(200).json(ordersWithItems);
    }

    if (req.method === 'POST') {
      const { full_name, email, address, city, postal_code, phone, payment_method, cart_items } = req.body;

      if (!full_name || !address || !city || !postal_code || !phone || !cart_items || cart_items.length === 0) {
        return res.status(400).json({ error: 'Missing required shipping or cart details' });
      }

      // 1. Verify stock of all items in cart
      const productIds = cart_items.map(item => item.product_id);
      const { data: products, error: prodError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds);

      if (prodError) throw prodError;

      for (const item of cart_items) {
        const product = products.find(p => p.id === item.product_id);
        if (!product) {
          return res.status(400).json({ error: `Product not found: ${item.product_id}` });
        }
        if (product.stock < item.quantity) {
          return res.status(400).json({ error: `Insufficient stock for ${product.name}. Only ${product.stock} left.` });
        }
      }

      // 2. Calculate prices
      let subtotal = 0;
      cart_items.forEach(item => {
        const product = products.find(p => p.id === item.product_id);
        const price = product.discount_price || product.price;
        subtotal += price * item.quantity;
      });

      const shipping_fee = subtotal > 100 ? 0 : 9.99;
      const tax = parseFloat((subtotal * 0.08).toFixed(2)); // 8% tax
      const total_amount = parseFloat((subtotal + shipping_fee + tax).toFixed(2));

      // 3. Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          full_name,
          email: email || user.email,
          address,
          city,
          postal_code,
          phone,
          total_amount,
          shipping_fee,
          tax,
          payment_method: payment_method || 'COD',
          status: 'Pending',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 4. Create order items
      const orderItemsToInsert = cart_items.map(item => {
        const product = products.find(p => p.id === item.product_id);
        const price = product.discount_price || product.price;
        return {
          order_id: order.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price
        };
      });

      const { error: itemsInsertError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsInsertError) throw itemsInsertError;

      // 5. Decrement products stock
      for (const item of cart_items) {
        const product = products.find(p => p.id === item.product_id);
        const newStock = product.stock - item.quantity;
        await supabase
          .from('products')
          .update({ stock: newStock })
          .eq('id', product.id);
      }

      // 6. Clear user's cart
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      return res.status(201).json(order);
    }

    if (req.method === 'PUT') {
      // Update order status (Admin only)
      if (!isAdmin) {
        return res.status(403).json({ error: 'Forbidden: Admin access required' });
      }

      const { id, status } = req.body;
      if (!id || !status) return res.status(400).json({ error: 'Order ID and status are required' });

      const { data: updatedOrder, error: updateError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;
      return res.status(200).json(updatedOrder);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Orders API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
