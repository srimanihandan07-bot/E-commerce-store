import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal, shippingFee, tax, total, loading } = useCart();
  const { showToast } = useToast();

  const handleUpdateQty = async (productId: number, cartItemId: number | undefined, currentQty: number, change: number) => {
    const targetQty = currentQty + change;
    const itemIdentifier = cartItemId || productId; // Fallback to product ID for guests
    const result = await updateQuantity(itemIdentifier, targetQty);
    if (!result.success) {
      showToast(result.error || 'Failed to update quantity', 'error');
    }
  };

  const handleRemove = async (productId: number, cartItemId: number | undefined) => {
    const itemIdentifier = cartItemId || productId; // Fallback to product ID for guests
    const result = await removeFromCart(itemIdentifier);
    if (result.success) {
      showToast('Item removed from cart', 'success');
    } else {
      showToast(result.error || 'Failed to remove item', 'error');
    }
  };

  const handleClear = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      const result = await clearCart();
      if (result.success) {
        showToast('Cart cleared successfully', 'success');
      }
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 animate-pulse space-y-12">
        <div className="h-10 bg-zinc-900 rounded-xl w-1/4" />
        <div className="h-64 bg-zinc-900 rounded-2xl w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-100">Shopping Cart</h1>
        <p className="text-sm text-zinc-500 mt-1">Review and modify your selected smart electronics before checkout.</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-850 rounded-3xl bg-zinc-950/20 space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-zinc-900/50 flex items-center justify-center text-zinc-500">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <p className="text-zinc-400 font-semibold">Your cart is currently empty</p>
            <p className="text-zinc-500 text-xs">Add some smart watches, speakers, or home gadgets to get started.</p>
          </div>
          <Link
            to="/products"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-6 font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Items ({cartItems.length})</span>
              <button
                onClick={handleClear}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            </div>

            <div className="space-y-4">
              {cartItems.map((item) => {
                const price = item.product.discount_price || item.product.price;
                return (
                  <div
                    key={item.id || item.product_id}
                    className="flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border border-zinc-900 bg-zinc-950/20 items-start sm:items-center justify-between"
                  >
                    {/* Product Image & Info */}
                    <div className="flex gap-4 items-center">
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover border border-zinc-900"
                      />
                      <div>
                        <Link to={`/product/${item.product_id}`} className="font-bold text-zinc-200 hover:text-white transition-colors line-clamp-1">
                          {item.product.name}
                        </Link>
                        <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mt-0.5">
                          {item.product.category}
                        </span>
                        <div className="flex items-center gap-2 mt-1.5">
                          {item.product.discount_price ? (
                            <>
                              <span className="text-sm font-extrabold text-zinc-100">${item.product.discount_price}</span>
                              <span className="text-xs text-zinc-500 line-through">${item.product.price}</span>
                            </>
                          ) : (
                            <span className="text-sm font-extrabold text-zinc-100">${item.product.price}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t border-zinc-900 sm:border-t-0 pt-4 sm:pt-0">
                      <div className="flex items-center border border-zinc-800 bg-zinc-950 rounded-lg h-9 overflow-hidden">
                        <button
                          onClick={() => handleUpdateQty(item.product_id, item.id, item.quantity, -1)}
                          className="px-3 h-full text-zinc-400 hover:text-zinc-200 transition-colors"
                        >
                          -
                        </button>
                        <span className="px-3 font-bold text-zinc-200 text-xs">{item.quantity}</span>
                        <button
                          disabled={item.quantity >= item.product.stock}
                          onClick={() => handleUpdateQty(item.product_id, item.id, item.quantity, 1)}
                          className="px-3 h-full text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-zinc-100 block">
                          ${parseFloat((price * item.quantity).toFixed(2))}
                        </span>
                        <button
                          onClick={() => handleRemove(item.product_id, item.id)}
                          className="text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-colors mt-1 inline-flex items-center gap-0.5"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Checkout Summary */}
          <div className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-6 shadow-2xl">
            <h3 className="font-bold text-zinc-200 border-b border-zinc-900 pb-4">Order Summary</h3>

            <div className="space-y-3 text-xs font-semibold text-zinc-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-zinc-200">${parseFloat(subtotal.toFixed(2))}</span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (8%)</span>
                <span className="text-zinc-200">${parseFloat(tax.toFixed(2))}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="text-zinc-200">
                  {shippingFee === 0 ? <span className="text-emerald-400">FREE</span> : `$${shippingFee}`}
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-[10px] text-zinc-500 font-normal leading-relaxed">
                  Add <span className="text-indigo-400 font-semibold">${parseFloat((100 - subtotal).toFixed(2))}</span> more to qualify for FREE shipping!
                </p>
              )}
            </div>

            <div className="border-t border-zinc-900 pt-4 flex justify-between items-baseline">
              <span className="text-sm font-bold text-zinc-200">Total Amount</span>
              <span className="text-2xl font-extrabold text-indigo-400">${parseFloat(total.toFixed(2))}</span>
            </div>

            <Link
              to="/checkout"
              className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-zinc-100 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/15"
            >
              Proceed to Checkout
              <ArrowRight className="w-4.5 h-4.5" />
            </Link>

            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-zinc-500 border-t border-zinc-900/50 pt-4">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Secure Checkout & Data Encryption
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
