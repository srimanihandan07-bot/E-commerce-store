import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    // Verify admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    if (req.method === 'GET') {
      // 1. Fetch all orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*');
      if (ordersError) throw ordersError;

      // 2. Fetch all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');
      if (profilesError) throw profilesError;

      // 3. Fetch all products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*');
      if (productsError) throw productsError;

      // Calculate stats
      const totalOrders = orders.length;
      const totalUsers = profiles.length;
      const totalProducts = products.length;

      // Total revenue (sum total_amount for non-cancelled orders)
      const validOrders = orders.filter(o => o.status !== 'Cancelled');
      const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);

      // Orders by status
      const ordersByStatus = {
        Pending: 0,
        Processing: 0,
        Shipped: 0,
        Delivered: 0,
        Cancelled: 0
      };
      orders.forEach(o => {
        if (ordersByStatus[o.status] !== undefined) {
          ordersByStatus[o.status]++;
        } else {
          ordersByStatus[o.status] = 1;
        }
      });

      // Sales by category
      // To calculate sales by category, we need to look at order items
      const { data: orderItems } = await supabase.from('order_items').select('*');
      const categorySales = {};
      
      if (orderItems && products) {
        orderItems.forEach(item => {
          const product = products.find(p => p.id === item.product_id);
          if (product) {
            const cat = product.category || 'Other';
            const itemSales = item.price * item.quantity;
            categorySales[cat] = (categorySales[cat] || 0) + itemSales;
          }
        });
      }

      // Format category sales for response
      const salesByCategory = Object.keys(categorySales).map(cat => ({
        category: cat,
        sales: parseFloat(categorySales[cat].toFixed(2))
      }));

      // Monthly sales (last 6 months)
      const monthlySales = {};
      validOrders.forEach(o => {
        const date = new Date(o.created_at);
        const monthYear = date.toLocaleString('default', { month: 'short', year: '2-digit' });
        monthlySales[monthYear] = (monthlySales[monthYear] || 0) + o.total_amount;
      });

      const formattedMonthlySales = Object.keys(monthlySales).map(month => ({
        month,
        sales: parseFloat(monthlySales[month].toFixed(2))
      })).slice(-6); // last 6 months

      // Top selling products
      const productSalesCount = {};
      if (orderItems) {
        orderItems.forEach(item => {
          productSalesCount[item.product_id] = (productSalesCount[item.product_id] || 0) + item.quantity;
        });
      }

      const topProducts = products
        .map(p => ({
          ...p,
          units_sold: productSalesCount[p.id] || 0,
          revenue_generated: (productSalesCount[p.id] || 0) * (p.discount_price || p.price)
        }))
        .sort((a, b) => b.units_sold - a.units_sold)
        .slice(0, 5);

      // Recent orders (last 5)
      const recentOrders = [...orders]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);

      return res.status(200).json({
        summary: {
          totalRevenue: parseFloat(totalRevenue.toFixed(2)),
          totalOrders,
          totalUsers,
          totalProducts
        },
        ordersByStatus,
        salesByCategory,
        monthlySales: formattedMonthlySales,
        topProducts,
        recentOrders
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Admin Stats API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
