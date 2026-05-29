import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Star, ShoppingCart, Heart, ShieldAlert, BadgeCheck, RotateCcw, Truck } from 'lucide-react';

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

interface Review {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export const ProductDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user, session } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProductAndReviews = async () => {
    try {
      const res = await fetch(`/api/products`);
      if (res.ok) {
        const products = await res.json();
        const found = products.find((p: any) => p.id === parseInt(id || '0'));
        if (found) {
          setProduct(found);
          // Fetch reviews
          const revRes = await fetch(`/api/reviews?product_id=${found.id}`);
          if (revRes.ok) {
            const revData = await revRes.json();
            setReviews(revData);
          }
        } else {
          showToast('Product not found', 'error');
          navigate('/products');
        }
      }
    } catch (err) {
      console.error('Error fetching product details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductAndReviews();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    const result = await addToCart(product.id, qty);
    if (result.success) {
      showToast(`Added ${qty} item(s) to cart!`, 'success');
    } else {
      showToast(result.error || 'Failed to add to cart', 'error');
    }
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    const result = await toggleWishlist(product.id);
    if (result.success) {
      showToast(result.added ? 'Added to wishlist!' : 'Removed from wishlist!', 'success');
    } else {
      showToast(result.error || 'Failed to update wishlist', 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      showToast('Please sign in to write a review.', 'warning');
      navigate(`/auth?redirect=/product/${id}`);
      return;
    }
    if (!comment.trim()) {
      showToast('Please enter a review comment.', 'warning');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          product_id: product?.id,
          rating,
          comment
        })
      });

      if (res.ok) {
        showToast('Review submitted successfully!', 'success');
        setComment('');
        setRating(5);
        fetchProductAndReviews(); // reload reviews & product rating
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to submit review', 'error');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 animate-pulse space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-zinc-900 rounded-2xl" />
          <div className="space-y-6">
            <div className="h-10 bg-zinc-900 rounded-xl w-3/4" />
            <div className="h-6 bg-zinc-900 rounded-xl w-1/4" />
            <div className="h-32 bg-zinc-900 rounded-xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const inWish = isInWishlist(product.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Product Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Product Image */}
        <div className="relative aspect-square w-full rounded-3xl overflow-hidden border border-zinc-900 bg-zinc-950">
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover object-center"
          />
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-xs flex items-center justify-center">
              <span className="text-sm font-bold text-rose-500 tracking-wider uppercase border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Product Content */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{product.category}</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-100">{product.name}</h1>
            
            {/* Rating */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(product.rating)
                        ? 'text-amber-400 fill-current'
                        : 'text-zinc-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-zinc-300">{product.rating} / 5</span>
              <span className="text-sm text-zinc-500">({product.reviews_count} Customer reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 border-y border-zinc-900 py-4">
            {product.discount_price ? (
              <>
                <span className="text-3xl font-extrabold text-zinc-100">${product.discount_price}</span>
                <span className="text-sm text-zinc-500 line-through">${product.price}</span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                  Save ${parseFloat((product.price - product.discount_price).toFixed(2))}
                </span>
              </>
            ) : (
              <span className="text-3xl font-extrabold text-zinc-100">${product.price}</span>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2 text-sm text-zinc-400 leading-relaxed">
            <h3 className="font-bold text-zinc-200">Product Description</h3>
            <p>{product.description}</p>
          </div>

          {/* Stock & Action Buttons */}
          <div className="space-y-4 pt-4">
            {product.stock > 0 ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-zinc-800 bg-zinc-950 rounded-xl h-12 overflow-hidden">
                  <button
                    disabled={qty <= 1}
                    onClick={() => setQty(qty - 1)}
                    className="px-4 h-full text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-30"
                  >
                    -
                  </button>
                  <span className="px-4 font-bold text-zinc-200 text-sm">{qty}</span>
                  <button
                    disabled={qty >= product.stock}
                    onClick={() => setQty(qty + 1)}
                    className="px-4 h-full text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-semibold text-zinc-500">
                  Only {product.stock} items left in stock
                </span>
              </div>
            ) : (
              <span className="text-xs font-bold text-rose-500 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Currently Out of Stock
              </span>
            )}

            <div className="flex flex-wrap gap-4 pt-2">
              {product.stock > 0 && (
                <button
                  onClick={handleAddToCart}
                  className="flex-1 min-w-[200px] h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-zinc-100 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/15"
                >
                  <ShoppingCart className="w-4.5 h-4.5" />
                  Add to Shopping Cart
                </button>
              )}

              <button
                onClick={handleWishlistToggle}
                className={`h-12 px-5 inline-flex items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
                  inWish
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                <Heart className={`w-4.5 h-4.5 mr-2 ${inWish ? 'fill-current' : ''}`} />
                {inWish ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
            </div>
          </div>

          {/* Small guarantees */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-900 text-[11px] font-semibold text-zinc-500">
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-indigo-400" /> Free Shipping
            </div>
            <div className="flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-violet-400" /> 30-Day Returns
            </div>
            <div className="flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-cyan-400" /> 1-Year Warranty
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Submit Form Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start border-t border-zinc-900 pt-12">
        {/* Left: Write Review Form */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-zinc-100">Customer Reviews</h2>
            <p className="text-xs text-zinc-500">Share your experience with this smart device.</p>
          </div>

          <form onSubmit={handleReviewSubmit} className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-zinc-200">Write a Review</h3>

            {/* Star Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Your Rating</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating ? 'text-amber-400 fill-current' : 'text-zinc-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Review Comment</label>
              <textarea
                required
                rows={3}
                placeholder="What did you like or dislike about this smart gadget?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full h-10 inline-flex items-center justify-center rounded-xl bg-indigo-600 text-xs font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors disabled:opacity-50"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        {/* Right: Reviews List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">Reviews ({reviews.length})</h3>
          
          {reviews.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-850 rounded-2xl bg-zinc-950/10">
              <p className="text-zinc-500 text-xs">No reviews yet. Be the first to review this smart device!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 border border-zinc-900 bg-zinc-950/20 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-300 text-sm">{rev.user_name}</span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          star <= rev.rating ? 'text-amber-400 fill-current' : 'text-zinc-850'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-zinc-400 text-xs leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
