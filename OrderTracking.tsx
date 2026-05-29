import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, Clock, RefreshCw, Truck, CheckCircle2, Package, ShieldCheck } from 'lucide-react';

interface Order {
  id: number;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  status: string;
  total_amount: number;
  shipping_fee: number;
  tax: number;
  created_at: string;
  items: Array<{
    id: number;
    price: number;
    quantity: number;
    product: {
      name: string;
      image_url: string;
    };
  }>;
}

export const OrderTracking: React.FC = () => {
  const { id } = useParams();
  const { session } = useAuth();
  const { showToast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrderDetails = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?id=${id}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        showToast('Failed to fetch order tracking', 'error');
      }
    } catch (err) {
      console.error('Error fetching tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id, session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 animate-pulse space-y-12">
        <div className="h-10 bg-zinc-900 rounded-xl w-1/4" />
        <div className="h-64 bg-zinc-900 rounded-2xl w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <p className="text-zinc-400 text-sm">Order tracking details not found or unauthorized.</p>
        <Link to="/dashboard?tab=orders" className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-6 text-xs font-semibold text-zinc-100">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const steps = [
    { name: 'Pending', label: 'Order Placed', desc: 'We have received your order request.', icon: Clock },
    { name: 'Processing', label: 'Processing', desc: 'Fulfillment team is preparing your devices.', icon: RefreshCw },
    { name: 'Shipped', label: 'Shipped', desc: 'Your package is in transit with our logistics partner.', icon: Truck },
    { name: 'Delivered', label: 'Delivered', desc: 'Package has been delivered to your address.', icon: CheckCircle2 },
  ];

  const currentStepIdx = steps.findIndex(s => s.name === order.status);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link to="/dashboard?tab=orders" className="p-2 border border-zinc-850 rounded-xl text-zinc-400 hover:text-zinc-200 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-100">Track Order #{order.id}</h1>
          <p className="text-sm text-zinc-500 mt-1">Real-time status tracking for your smart electronic devices.</p>
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="border border-zinc-900 bg-zinc-950/20 rounded-2xl p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isActive = idx === currentStepIdx;
            
            return (
              <div key={step.name} className="flex md:flex-col items-start gap-4 md:gap-3 text-left md:text-center relative">
                {/* Visual Node */}
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`p-2.5 rounded-full border transition-all ${
                      isCompleted
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                        : 'bg-zinc-950 border-zinc-900 text-zinc-600'
                    } ${isActive ? 'ring-2 ring-indigo-500/50 scale-110' : ''}`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className={`text-xs font-bold ${isCompleted ? 'text-zinc-200' : 'text-zinc-600'}`}>
                    {step.label}
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-relaxed max-w-xs md:mx-auto">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Shipping details */}
        <div className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-zinc-200 text-sm flex items-center gap-1.5 border-b border-zinc-900 pb-3">
            <Package className="w-4 h-4 text-indigo-400" /> Shipping Destination
          </h3>
          <div className="text-xs font-semibold text-zinc-400 space-y-1">
            <p className="text-zinc-200">{order.full_name}</p>
            <p>{order.address}</p>
            <p>{order.city} - {order.postal_code}</p>
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="border border-zinc-900 bg-zinc-950/40 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-zinc-200 text-sm flex items-center gap-1.5 border-b border-zinc-900 pb-3">
            <ShieldCheck className="w-4 h-4 text-indigo-400" /> Price Summary
          </h3>
          <div className="space-y-2 text-xs font-semibold text-zinc-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-zinc-200">${parseFloat((order.total_amount - order.shipping_fee - order.tax).toFixed(2))}</span>
            </div>
            <div className="flex justify-between">
              <span>Sales Tax (8%)</span>
              <span className="text-zinc-200">${order.tax}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-zinc-200">
                {order.shipping_fee === 0 ? <span className="text-emerald-400">FREE</span> : `$${order.shipping_fee}`}
              </span>
            </div>
            <div className="border-t border-zinc-900 pt-2 flex justify-between items-baseline text-sm font-bold">
              <span className="text-zinc-200">Total Paid</span>
              <span className="text-indigo-400">${order.total_amount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
