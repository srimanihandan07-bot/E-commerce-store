import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit2,
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  X
} from 'lucide-react';

export const Admin: React.FC = () => {
  const { session, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add/Edit Product Modal Form States
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCat, setProdCat] = useState('Wearables');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDiscPrice, setProdDiscPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodImg, setProdImg] = useState('');

  useEffect(() => {
    if (!session || !isAdmin) {
      showToast('Forbidden: Admin access required', 'error');
      navigate('/products');
    }
  }, [session, isAdmin, navigate]);

  const fetchAdminData = async () => {
    if (!session) return;
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await fetch('/api/admin-stats', {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Fetch products
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }

      // Fetch orders
      const orderRes = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrders(orderData);
      }
    } catch (err) {
      console.error('Error fetching admin details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [session]);

  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    const payload = {
      id: editingProduct?.id,
      name: prodName,
      description: prodDesc,
      category: prodCat,
      price: prodPrice,
      discount_price: prodDiscPrice || null,
      stock: prodStock,
      image_url: prodImg
    };

    try {
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch('/api/products', {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(editingProduct ? 'Product updated successfully!' : 'Product created successfully!', 'success');
        setShowProductModal(false);
        setEditingProduct(null);
        resetProductForm();
        fetchAdminData();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save product', 'error');
      }
    } catch (err) {
      console.error('Error saving product:', err);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!session) return;
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const res = await fetch('/api/products', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify({ id })
        });
        if (res.ok) {
          showToast('Product deleted successfully!', 'success');
          fetchAdminData();
        } else {
          showToast('Failed to delete product', 'error');
        }
      } catch (err) {
        console.error('Error deleting product:', err);
      }
    }
  };

  const handleUpdateOrderStatus = async (id: number, status: string) => {
    if (!session) return;
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ id, status })
      });
      if (res.ok) {
        showToast('Order status updated successfully!', 'success');
        fetchAdminData();
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const openEditModal = (prod: any) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdDesc(prod.description || '');
    setProdCat(prod.category || 'Wearables');
    setProdPrice(prod.price.toString());
    setProdDiscPrice(prod.discount_price ? prod.discount_price.toString() : '');
    setProdStock(prod.stock.toString());
    setProdImg(prod.image_url || '');
    setShowProductModal(true);
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdCat('Wearables');
    setProdPrice('');
    setProdDiscPrice('');
    setProdStock('');
    setProdImg('');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 animate-pulse space-y-12">
        <div className="h-10 bg-zinc-900 rounded-xl w-1/4" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-zinc-900 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const summary = stats?.summary || { totalRevenue: 0, totalOrders: 0, totalProducts: 0, totalUsers: 0 };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-100">Admin Control Center</h1>
          <p className="text-sm text-zinc-500 mt-1">Manage inventories, fulfill orders, and monitor overall smart store performance.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => { resetProductForm(); setShowProductModal(true); }}
            className="h-10 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-zinc-100 hover:bg-indigo-500 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Smart Product
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-zinc-900 gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'stats' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Overview Stats
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'products' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Manage Products
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'orders' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Fulfill Orders
        </button>
      </div>

      {/* Overview Stats Tab */}
      {activeTab === 'stats' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-zinc-500 block">Total Revenue</span>
                <span className="text-2xl font-extrabold text-zinc-100">${summary.totalRevenue}</span>
              </div>
            </div>

            <div className="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-zinc-500 block">Total Orders</span>
                <span className="text-2xl font-extrabold text-zinc-100">{summary.totalOrders}</span>
              </div>
            </div>

            <div className="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-zinc-500 block">Smart Products</span>
                <span className="text-2xl font-extrabold text-zinc-100">{summary.totalProducts}</span>
              </div>
            </div>

            <div className="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-violet-500/10 rounded-xl text-violet-400">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-zinc-500 block">Registered Users</span>
                <span className="text-2xl font-extrabold text-zinc-100">{summary.totalUsers}</span>
              </div>
            </div>
          </div>

          {/* Graphical Representation using CSS Bar Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Sales by Category */}
            <div className="border border-zinc-900 bg-zinc-950/20 p-6 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4.5 h-4.5 text-indigo-400" /> Sales By Category ($)
              </h3>
              
              <div className="space-y-4 pt-2">
                {stats?.salesByCategory?.map((cat: any) => {
                  const maxSales = Math.max(...stats.salesByCategory.map((c: any) => c.sales), 1);
                  const percentage = (cat.sales / maxSales) * 100;
                  return (
                    <div key={cat.category} className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-bold text-zinc-400">
                        <span>{cat.category}</span>
                        <span className="text-zinc-200">${cat.sales}</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {(!stats?.salesByCategory || stats.salesByCategory.length === 0) && (
                  <p className="text-xs text-zinc-500 text-center py-6">No category sales recorded yet.</p>
                )}
              </div>
            </div>

            {/* Orders Status Distribution */}
            <div className="border border-zinc-900 bg-zinc-950/20 p-6 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="w-4.5 h-4.5 text-indigo-400" /> Orders Status Distribution
              </h3>

              <div className="grid grid-cols-5 gap-3 pt-4 text-center">
                {Object.keys(stats?.ordersByStatus || {}).map((status) => {
                  const count = stats.ordersByStatus[status];
                  return (
                    <div key={status} className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-1">
                      <span className="text-xs font-bold text-zinc-200 block">{count}</span>
                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">{status}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="border border-zinc-900 bg-zinc-950/20 rounded-2xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 font-bold uppercase tracking-wider">
                  <th className="p-4">Product details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-semibold text-zinc-300">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="p-4 flex gap-3 items-center">
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-10 h-10 rounded-lg object-cover border border-zinc-900"
                      />
                      <div>
                        <span className="text-zinc-200 font-bold block">{prod.name}</span>
                        <span className="text-[10px] text-zinc-500 block">ID: #{prod.id}</span>
                      </div>
                    </td>
                    <td className="p-4">{prod.category}</td>
                    <td className="p-4">
                      {prod.discount_price ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-200">${prod.discount_price}</span>
                          <span className="text-[10px] text-zinc-500 line-through">${prod.price}</span>
                        </div>
                      ) : (
                        `$${prod.price}`
                      )}
                    </td>
                    <td className="p-4">
                      <span className={prod.stock === 0 ? 'text-rose-500' : prod.stock < 5 ? 'text-amber-500' : 'text-zinc-400'}>
                        {prod.stock} items
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-all"
                        title="Edit Product"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="p-1.5 rounded-lg border border-zinc-800 text-rose-400 hover:text-rose-300 hover:border-zinc-700 transition-all"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="border border-zinc-900 bg-zinc-950/20 rounded-2xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 font-bold uppercase tracking-wider">
                  <th className="p-4">Order details</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Fulfill Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-semibold text-zinc-300">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="p-4 space-y-0.5">
                      <span className="text-zinc-200 font-bold block">Order #{order.id}</span>
                      <span className="text-[10px] text-zinc-500 block">
                        Placed: {new Date(order.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4 space-y-0.5">
                      <span className="text-zinc-200 block">{order.full_name}</span>
                      <span className="text-[10px] text-zinc-500 block">{order.phone}</span>
                    </td>
                    <td className="p-4">${order.total_amount}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            : order.status === 'Cancelled'
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            : order.status === 'Shipped'
                            ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="h-8 px-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-850 bg-zinc-950 p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => { setShowProductModal(false); setEditingProduct(null); resetProductForm(); }}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-zinc-200">
              {editingProduct ? 'Edit Smart Product' : 'Add New Smart Product'}
            </h3>

            <form onSubmit={handleCreateOrUpdateProduct} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div className="space-y-1.5">
                <label className="block">Product Name *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block">Category</label>
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                  >
                    <option value="Wearables">Wearables</option>
                    <option value="Smart Home">Smart Home</option>
                    <option value="Audio">Audio</option>
                    <option value="Entertainment">Entertainment</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block">Base Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block">Discount Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={prodDiscPrice}
                    onChange={(e) => setProdDiscPrice(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={prodImg}
                  onChange={(e) => setProdImg(e.target.value)}
                  className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block">Description</label>
                <textarea
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full p-3 bg-zinc-900 border border-zinc-850 rounded-xl text-zinc-200 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 text-sm font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors"
              >
                {editingProduct ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
