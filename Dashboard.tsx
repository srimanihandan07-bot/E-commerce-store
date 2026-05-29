import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Heart, User, Settings, Star, ChevronDown, Package, Clock, Truck, CheckCircle2 } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, profile, session, signOut, fetchProfile } = useAuth();
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  // Profile Edit Form
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  useEffect(() => {
    if (!session) {
      navigate('/auth?redirect=/dashboard');
    }
  }, [session, navigate]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setAvatarUrl(profile.avatar_url || '');
    }
  }, [profile]);

  const fetchOrders = async () => {
    if (!session) return;
    setLoadingOrders(true);
    try {
      const res = await fetch('/api/orders', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab, session]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setUpdatingProfile(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          full_name: fullName,
          avatar_url: avatarUrl
        })
      });

      if (res.ok) {
        showToast('Profile updated successfully!', 'success');
        await fetchProfile(session);
      } else {
        showToast('Failed to update profile', 'error');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleAddToCart = async (productId: number) => {
    const result = await addToCart(productId, 1);
    if (result.success) {
      showToast('Added to cart!', 'success');
    } else {
      showToast(result.error || 'Failed to add to cart', 'error');
    }
  };

  const handleRemoveWishlist = async (productId: number) => {
    const result = await toggleWishlist(productId);
    if (result.success) {
      showToast('Removed from wishlist', 'success');
    }
  };

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
            <img
              src={profile?.avatar_url || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60`}
              alt={profile?.full_name || 'User'}
              className="w-12 h-12 rounded-full object-cover border border-zinc-800"
            />
            <div className="truncate">
              <h3 className="font-bold text-zinc-200 text-sm truncate">{profile?.full_name || 'User'}</h3>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">{profile?.role || 'User'}</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-2.5 px-4 h-11 rounded-xl text-xs font-semibold text-left transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-600/15 border border-indigo-500/20 text-indigo-400'
                    : 'bg-transparent border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2.5 px-4 h-11 rounded-xl text-xs font-semibold text-left text-rose-400 hover:bg-zinc-900/40 hover:text-rose-300 border border-transparent mt-4"
            >
              Sign Out
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 border border-zinc-900 bg-zinc-950/20 rounded-2xl p-6 sm:p-8 min-h-[400px]">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="border-b border-zinc-900 pb-4">
                <h2 className="text-xl font-bold text-zinc-100">My Profile</h2>
                <p className="text-xs text-zinc-500 mt-1">Manage your personal information and avatar settings.</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-400">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ''}
                    className="w-full h-11 px-4 bg-zinc-900/50 border border-zinc-850 rounded-xl text-sm text-zinc-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-400">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-400">Avatar URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="h-11 rounded-xl bg-indigo-600 px-6 text-xs font-semibold text-zinc-100 hover:bg-indigo-500 focus:outline-none transition-colors disabled:opacity-50"
                >
                  {updatingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="border-b border-zinc-900 pb-4">
                <h2 className="text-xl font-bold text-zinc-100">My Orders</h2>
                <p className="text-xs text-zinc-500 mt-1">Review your purchase history and track active orders.</p>
              </div>

              {loadingOrders ? (
                <div className="space-y-4 animate-pulse">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-24 bg-zinc-900 rounded-xl w-full" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-zinc-850 rounded-2xl bg-zinc-950/10 space-y-4">
                  <p className="text-zinc-500 text-xs">You haven't placed any orders yet.</p>
                  <Link
                    to="/products"
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-zinc-100 hover:bg-indigo-500"
                  >
                    Shop Now
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const isExpanded = expandedOrderId === order.id;
                    return (
                      <div
                        key={order.id}
                        className="border border-zinc-900 bg-zinc-950/30 rounded-2xl overflow-hidden"
                      >
                        {/* Order Header */}
                        <div
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-zinc-900/10 transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-zinc-200 text-sm">Order #{order.id}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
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
                            </div>
                            <p className="text-xs text-zinc-500">
                              Placed on {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-left sm:text-right">
                              <span className="text-xs text-zinc-500 block">Total Amount</span>
                              <span className="font-extrabold text-zinc-200 text-sm">${order.total_amount}</span>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                          </div>
                        </div>

                        {/* Expanded Items */}
                        {isExpanded && (
                          <div className="p-5 border-t border-zinc-900 bg-zinc-950/50 space-y-4">
                            <div className="space-y-3">
                              {order.items?.map((item: any) => (
                                <div key={item.id} className="flex gap-4 items-center justify-between text-xs font-semibold">
                                  <div className="flex gap-3 items-center">
                                    <img
                                      src={item.product?.image_url}
                                      alt={item.product?.name}
                                      className="w-10 h-10 rounded-lg object-cover border border-zinc-900"
                                    />
                                    <div>
                                      <p className="text-zinc-200">{item.product?.name}</p>
                                      <p className="text-[10px] text-zinc-500">Qty: {item.quantity}</p>
                                    </div>
                                  </div>
                                  <span className="text-zinc-300">${item.price * item.quantity}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between pt-4 border-t border-zinc-900 gap-4">
                              <div className="text-xs text-zinc-500 space-y-1">
                                <p>Shipping to: <span className="text-zinc-300 font-semibold">{order.full_name}</span></p>
                                <p>{order.address}, {order.city} - {order.postal_code}</p>
                              </div>

                              <Link
                                to={`/order-tracking/${order.id}`}
                                className="h-9 inline-flex items-center justify-center rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600 hover:text-white px-4 text-xs font-bold transition-all"
                              >
                                Track Order Details
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="border-b border-zinc-900 pb-4">
                <h2 className="text-xl font-bold text-zinc-100">My Wishlist</h2>
                <p className="text-xs text-zinc-500 mt-1">Review your saved products and add them quickly to your cart.</p>
              </div>

              {wishlistItems.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-zinc-850 rounded-2xl bg-zinc-950/10 space-y-4">
                  <p className="text-zinc-500 text-xs">Your wishlist is currently empty.</p>
                  <Link
                    to="/products"
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-zinc-100 hover:bg-indigo-500"
                  >
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 p-4 border border-zinc-900 bg-zinc-950/40 rounded-xl items-center justify-between"
                    >
                      <div className="flex gap-3 items-center">
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-lg object-cover border border-zinc-900"
                        />
                        <div>
                          <Link to={`/product/${item.product_id}`} className="font-bold text-zinc-200 hover:text-white text-xs line-clamp-1">
                            {item.product.name}
                          </Link>
                          <span className="text-xs font-extrabold text-indigo-400 block mt-0.5">
                            ${item.product.discount_price || item.product.price}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 shrink-0">
                        {item.product.stock > 0 ? (
                          <button
                            onClick={() => handleAddToCart(item.product_id)}
                            className="h-8 rounded-lg bg-indigo-600 px-3 text-[10px] font-bold text-zinc-100 hover:bg-indigo-500 transition-colors"
                          >
                            Add to Cart
                          </button>
                        ) : (
                          <span className="text-[9px] font-bold text-rose-500 border border-rose-500/20 bg-rose-500/5 px-2 py-1 rounded-md text-center">
                            Sold Out
                          </span>
                        )}
                        <button
                          onClick={() => handleRemoveWishlist(item.product_id)}
                          className="text-[10px] font-semibold text-zinc-500 hover:text-rose-400 transition-colors text-center"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
