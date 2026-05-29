import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import {
  ArrowRight,
  Cpu,
  Tv,
  Smartphone,
  Sparkles,
  Volume2,
  Watch,
  Heart,
  ShoppingCart,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  discount_price: number | null;
  stock: number;
  image_url: string;
  rating: number;
  reviews_count: number;
}

export const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          // Take first 4 as featured
          setFeaturedProducts(data.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleAddToCart = async (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await addToCart(productId, 1);
    if (result.success) {
      showToast('Added to shopping cart!', 'success');
    } else {
      showToast(result.error || 'Failed to add to cart', 'error');
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await toggleWishlist(productId);
    if (result.success) {
      showToast(result.added ? 'Added to wishlist!' : 'Removed from wishlist!', 'success');
    } else {
      showToast(result.error || 'Failed to update wishlist', 'error');
    }
  };

  const categories = [
    { name: 'Wearables', icon: Watch, count: '3 Products', bg: 'from-violet-500/20 to-indigo-500/10 border-violet-500/20' },
    { name: 'Smart Home', icon: Cpu, count: '3 Products', bg: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/20' },
    { name: 'Audio', icon: Volume2, count: '1 Product', bg: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/20' },
    { name: 'Entertainment', icon: Tv, count: '1 Product', bg: 'from-rose-500/20 to-amber-500/10 border-rose-500/20' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-zinc-950 pt-20 pb-16 lg:pt-32 lg:pb-24 border-b border-zinc-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/15 via-zinc-950 to-zinc-950" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-400">
              <Sparkles className="w-3.5 h-3.5" />
              The Next Gen Smart Living
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-100 leading-tight">
              Upgrade Your Life With{' '}
              <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Smart Tech
              </span>
            </h1>
            <p className="text-zinc-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Discover a curated collection of next-generation wearables, smart home controllers, premium sound gadgets, and immersive home theater devices.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center rounded-full bg-indigo-600 px-6 font-semibold text-zinc-100 hover:bg-indigo-500 transition-all gap-2 group shadow-lg shadow-indigo-600/25"
              >
                Explore Catalog
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-800 bg-zinc-950 px-6 font-semibold text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
          
          {/* Hero Feature Image */}
          <div className="relative flex justify-center items-center">
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-indigo-500/5 blur-3xl" />
            <img
              src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80"
              alt="Smart Watch Hero"
              className="w-full max-w-md rounded-3xl border border-zinc-800 shadow-2xl relative z-10 transform hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* Feature Badges */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-6 rounded-2xl border border-zinc-900 bg-zinc-950/50">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-zinc-200">Free Shipping</h4>
              <p className="text-xs text-zinc-500">On all orders above $100</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-6 rounded-2xl border border-zinc-900 bg-zinc-950/50">
            <div className="p-3 bg-violet-500/10 rounded-xl text-violet-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-zinc-200">Secure Payments</h4>
              <p className="text-xs text-zinc-500">SSL-encrypted COD & Online</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-6 rounded-2xl border border-zinc-900 bg-zinc-950/50">
            <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-zinc-200">30-Day Returns</h4>
              <p className="text-xs text-zinc-500">Hassle-free moneyback guarantee</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center md:text-left space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-100">Shop By Category</h2>
          <p className="text-sm text-zinc-500">Browse through our specialized smart home and lifestyle collections.</p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className={`group flex flex-col items-center justify-center p-8 rounded-2xl border bg-gradient-to-br ${cat.bg} hover:border-zinc-700 transition-all duration-300 text-center gap-4`}
            >
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <cat.icon className="w-6 h-6 text-zinc-300 group-hover:text-indigo-400 transition-colors" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-200 group-hover:text-white transition-colors">{cat.name}</h3>
                <p className="text-xs text-zinc-500 mt-1">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-100">Featured Smart Devices</h2>
            <p className="text-sm text-zinc-500">Our highest rated and newly released gadgets of the week.</p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 rounded-2xl border border-zinc-900 bg-zinc-950/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => {
              const inWish = isInWishlist(prod.id);
              return (
                <Link
                  key={prod.id}
                  to={`/product/${prod.id}`}
                  className="group relative flex flex-col rounded-2xl border border-zinc-900 bg-zinc-950/30 overflow-hidden hover:border-zinc-800 transition-all duration-300"
                >
                  {/* Image Container */}
                  <div className="relative aspect-square w-full overflow-hidden bg-zinc-900">
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Wishlist Button */}
                    <button
                      onClick={(e) => handleWishlistToggle(e, prod.id)}
                      className={`absolute top-3 right-3 p-2 rounded-full border backdrop-blur-md transition-colors ${
                        inWish
                          ? 'bg-rose-500/20 border-rose-500/30 text-rose-500'
                          : 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${inWish ? 'fill-current' : ''}`} />
                    </button>

                    {/* Stock Alert */}
                    {prod.stock === 0 && (
                      <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-xs flex items-center justify-center">
                        <span className="text-xs font-bold text-rose-500 tracking-wider uppercase border border-rose-500/30 bg-rose-500/10 px-3 py-1 rounded-full">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                        {prod.category}
                      </span>
                      <h3 className="font-bold text-zinc-200 group-hover:text-white transition-colors line-clamp-1">
                        {prod.name}
                      </h3>
                      
                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                        <span className="text-xs font-semibold text-zinc-300">{prod.rating}</span>
                        <span className="text-xs text-zinc-500">({prod.reviews_count})</span>
                      </div>
                    </div>

                    {/* Price & Cart */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-baseline gap-2">
                        {prod.discount_price ? (
                          <>
                            <span className="text-lg font-extrabold text-zinc-100">${prod.discount_price}</span>
                            <span className="text-xs text-zinc-500 line-through">${prod.price}</span>
                          </>
                        ) : (
                          <span className="text-lg font-extrabold text-zinc-100">${prod.price}</span>
                        )}
                      </div>
                      
                      {prod.stock > 0 && (
                        <button
                          onClick={(e) => handleAddToCart(e, prod.id)}
                          className="p-2.5 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all"
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Promo Banner / Newsletter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-zinc-800 bg-zinc-950 overflow-hidden py-16 px-6 sm:px-12 lg:px-20 text-center space-y-6">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-violet-900/10 via-zinc-950 to-zinc-950" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-100 leading-tight">
              Get 10% Off Your First Purchase
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Join our SmartStore community today. Subscribe to our newsletter to receive weekly tech updates, exclusive discounts, and early access to new product drops.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); showToast('Subscribed successfully!', 'success'); }} className="flex flex-col sm:flex-row gap-3 pt-4 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                className="flex-1 h-11 px-4 bg-zinc-900 border border-zinc-800 rounded-full text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="h-11 rounded-full bg-indigo-600 px-6 font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors whitespace-nowrap text-sm"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
