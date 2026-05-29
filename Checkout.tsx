import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ShoppingBag, ArrowLeft, CreditCard, Truck, CheckCircle, Sparkles } from 'lucide-react';

export const Checkout: React.FC = () => {
  const { cartItems, subtotal, shippingFee, tax, total, clearCart } = useCart();
  const { session, user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Form States
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEmail(profile.email || '');
    }
  }, [profile]);

  // If cart is empty and not success, redirect to cart
  useEffect(() => {
    if (cartItems.length === 0 && !isSuccess) {
      navigate('/cart');
    }
  }, [cartItems, isSuccess, navigate]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      showToast('Please sign in to place an order.', 'warning');
      navigate('/auth?redirect=/checkout');
      return;
    }

    if (!fullName || !phone || !address || !city || !postalCode) {
      showToast('Please fill in all required shipping details.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          address,
          city,
          postal_code: postalCode,
          payment_method: paymentMethod,
          cart_items: cartItems.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity
          }))
        })
      });

      const data = await res.json();
      if (res.ok) {
        setCreatedOrderId(data.id);
        setIsSuccess(true);
        await clearCart();
        showToast('Order placed successfully!', 'success');
      } else {
        showToast(data.error || 'Failed to place order', 'error');
      }
    } catch (err) {
      console.error('Error placing order:', err);
      showToast('Server error placing order', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-8">
        <div className="relative inline-flex items-center justify-center">
          <div className="absolute w-24 h-24 rounded-full bg-indigo-500/10 blur-xl animate-pulse" />
          <div className="p-5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-full relative z-10">
            <CheckCircle className="w-12 h-12" />
          </div>
          <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-amber-400 animate-bounce" />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold text-zinc-100">Thank You!</h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Your order has been placed successfully. Our fulfillment team is already preparing your smart devices for shipment.
          </p>
          {createdOrderId && (
            <p className="text-xs font-bold text-indigo-400">Order ID: #{createdOrderId}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <Link
            to={`/order-tracking/${createdOrderId}`}
            className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-indigo-600 font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors"
          >
            Track Your Order
          </Link>
          <Link
            to="/products"
            className="w-full h-11 inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-sm font-semibold text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex items-center gap-2">
        <Link to="/cart" className="p-2 border border-zinc-850 rounded-xl text-zinc-400 hover:text-zinc-200 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-100">Checkout</h1>
          <p className="text-sm text-zinc-500 mt-1">Provide your shipping address and select a payment method.</p>
        </div>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-2 border border-zinc-900 bg-zinc-950/20 rounded-2xl p-6 sm:p-8 space-y-6">
          <h3 className="font-bold text-zinc-200 flex items-center gap-2">
            <Truck className="w-4.5 h-4.5 text-indigo-400" />
            Shipping Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Phone Number *</label>
              <input
                type="tel"
                required
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400">Email Address (for updates)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400">Street Address *</label>
            <input
              type="text"
              required
              placeholder="Apartment, suite, unit, street address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Postal Code *</label>
              <input
                type="text"
                required
                placeholder="10001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Payment Options */}
          <div className="space-y-4 pt-4 border-t border-zinc-900">
            <h3 className="font-bold text-zinc-200 flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-indigo-400" />
              Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex flex-col p-4 rounded-xl border text-left gap-1 transition-all ${
                  paymentMethod === 'COD'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                    : 'bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:border-zinc-800'
                }`}
              >
                <span className="text-xs font-bold text-zinc-200">Cash on Delivery (COD)</span>
                <span className="text-[10px] text-zinc-500 leading-relaxed">Pay with cash when your smart device is delivered. No extra fees.</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Online')}
                className={`flex flex-col p-4 rounded-xl border text-left gap-1 transition-all ${
                  paymentMethod === 'Online'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                    : 'bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:border-zinc-800'
                }`}
              >
                <span className="text-xs font-bold text-zinc-200">Stripe / Credit Card (Simulated)</span>
                <span className="text-[10px] text-zinc-500 leading-relaxed">Secure, encrypted sandbox payment simulation. All cards accepted.</span>
              </button>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-6 shadow-2xl">
          <h3 className="font-bold text-zinc-200 border-b border-zinc-900 pb-4">Order Summary</h3>

          {/* Mini Items List */}
          <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
            {cartItems.map((item) => {
              const price = item.product.discount_price || item.product.price;
              return (
                <div key={item.id || item.product_id} className="flex gap-3 items-center justify-between text-xs">
                  <div className="flex gap-2 items-center">
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-10 h-10 rounded-lg object-cover border border-zinc-900"
                    />
                    <div>
                      <p className="font-bold text-zinc-300 line-clamp-1">{item.product.name}</p>
                      <p className="text-[10px] text-zinc-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-zinc-200">${parseFloat((price * item.quantity).toFixed(2))}</span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-zinc-900 pt-4 space-y-2.5 text-xs font-semibold text-zinc-400">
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
          </div>

          <div className="border-t border-zinc-900 pt-4 flex justify-between items-baseline">
            <span className="text-sm font-bold text-zinc-200">Total Amount</span>
            <span className="text-2xl font-extrabold text-indigo-400">${parseFloat(total.toFixed(2))}</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-zinc-100 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/15 disabled:opacity-50"
          >
            {isSubmitting ? 'Placing Order...' : `Place Order (${paymentMethod === 'COD' ? 'COD' : 'Pay Now'})`}
          </button>
        </div>
      </form>
    </div>
  );
};
