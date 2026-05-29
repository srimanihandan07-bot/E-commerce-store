import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { Search, SlidersHorizontal, Star, ShoppingCart, Heart, Grid, List, Check } from 'lucide-react';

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

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('latest');

  const categories = ['Wearables', 'Smart Home', 'Audio', 'Entertainment'];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('q', search);
      if (category) params.append('category', category);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (sort) params.append('sort', sort);

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Sync search and category from URL params
    setSearch(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [search, category, minPrice, maxPrice, sort]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    if (search) newParams.set('q', search);
    if (category) newParams.set('category', category);
    setSearchParams(newParams);
  };

  const handleCategorySelect = (cat: string) => {
    const nextCat = category === cat ? '' : cat;
    setCategory(nextCat);
    const newParams = new URLSearchParams(searchParams);
    if (nextCat) {
      newParams.set('category', nextCat);
    } else {
      newParams.delete('category');
    }
    setSearchParams(newParams);
  };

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

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Search and Header Section */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-100">Smart Catalog</h1>
          <p className="text-sm text-zinc-500 mt-1">Explore our smart lifestyle and home automation gadgets.</p>
        </div>

        <form onSubmit={handleFilterSubmit} className="relative w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search smart electronics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-11 pr-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
          <Search className="absolute left-4 top-3.5 w-4.5 h-4.5 text-zinc-500" />
        </form>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Filters Sidebar (Desktop) */}
        <div className="hidden lg:block space-y-6 bg-zinc-950/40 p-6 rounded-2xl border border-zinc-900">
          <h3 className="font-bold text-zinc-200 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
            Filters
          </h3>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Categories</h4>
            <div className="flex flex-col gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
                    category === cat
                      ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-400'
                      : 'bg-zinc-900/40 border border-zinc-900 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                  {category === cat && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Price Range ($)</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-300 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Sort By</h4>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-300 focus:outline-none"
            >
              <option value="latest">Latest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Mobile Filters Trigger */}
        <div className="lg:hidden flex items-center justify-between gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 h-11 bg-zinc-900 border border-zinc-850 rounded-xl text-xs font-bold text-zinc-300"
          >
            <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-xs text-zinc-300 focus:outline-none"
          >
            <option value="latest">Latest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {/* Mobile Filters Dropdown */}
        {showFilters && (
          <div className="lg:hidden p-6 rounded-2xl border border-zinc-900 bg-zinc-950 space-y-6">
            {/* Categories */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Categories</h4>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      category === cat
                        ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-400'
                        : 'bg-zinc-900/40 border border-zinc-900 text-zinc-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Price Range ($)</h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-300 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full h-10 px-3 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-300 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 rounded-2xl border border-zinc-900 bg-zinc-950/50 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 space-y-4 rounded-3xl border border-dashed border-zinc-850 bg-zinc-950/20">
              <p className="text-zinc-400 text-sm">No products found matching your search criteria.</p>
              <button
                onClick={() => { setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice(''); }}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-xs font-semibold text-zinc-300 hover:text-zinc-100"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => {
                const inWish = isInWishlist(prod.id);
                return (
                  <Link
                    key={prod.id}
                    to={`/product/${prod.id}`}
                    className="group relative flex flex-col rounded-2xl border border-zinc-900 bg-zinc-950/20 overflow-hidden hover:border-zinc-800 transition-all duration-300"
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

                      {/* Out of Stock Alert */}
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
        </div>
      </div>
    </div>
  );
};
