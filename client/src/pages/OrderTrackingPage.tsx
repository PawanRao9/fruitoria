import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { CheckCircle2, Printer, RotateCcw, XCircle, Star } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function OrderTrackingPage() {
  const { id } = useParams();
  const { formatPrice, addToast } = useAppStore();
  const [order, setOrder] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/orders/${id}`).then((res) => setOrder(res.data.order));

    const socket = io('/', { path: '/socket.io' });
    socket.emit('join:order', id);
    socket.on('order:updated', (updated) => {
      setOrder(updated);
      addToast(`Live Update: Order is now ${updated.status}`, 'info');
    });
    return () => {
      socket.disconnect();
    };
  }, [id]);

  if (!order) return <div className="max-w-4xl mx-auto px-6 py-16 text-center">Loading live order tracker...</div>;

  const handleCancel = async () => {
    try {
      const { data } = await api.post(`/orders/${order._id}/cancel`, { reason: 'Customer cancelled via tracker' });
      setOrder(data.order);
      addToast('Order cancelled & inventory restored', 'info');
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Cannot cancel', 'error');
    }
  };

  const handleRefund = async () => {
    const { data } = await api.post(`/orders/${order._id}/refund-request`, { reason: 'Freshness / quality issue' });
    setOrder(data.order);
    addToast('Refund request submitted', 'info');
  };

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post(`/orders/${order._id}/rate`, { rating, comment });
    setOrder(data.order);
    addToast('Thanks for rating your delivery!');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#123D2A]/10">
        <div>
          <span className="text-xs font-bold uppercase text-[#55A95B]">Live Order Tracking</span>
          <h1 className="font-serif text-3xl font-bold text-[#123D2A]">Order #{order.orderNumber}</h1>
          <p className="text-xs text-gray-500 mt-1">
            Slot: {order.deliverySlot?.date} • {order.deliverySlot?.timeWindow} • Payment: {order.payment?.status.toUpperCase()} ({order.payment?.isSimulated ? 'Sandbox' : 'Live'})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5">
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          {!['Dispatched', 'Out for delivery', 'Delivered', 'Cancelled', 'Refunded'].includes(order.status) && (
            <button onClick={handleCancel} className="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold flex items-center gap-1.5">
              <XCircle className="w-4 h-4" /> Cancel Order
            </button>
          )}
          {order.status === 'Delivered' && (
            <button onClick={handleRefund} className="px-4 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" /> Request Refund
            </button>
          )}
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#123D2A]/10">
        <h2 className="font-bold text-lg text-[#123D2A] mb-6">Delivery Progress — Current Status: <span className="text-[#55A95B]">{order.status}</span></h2>
        <div className="space-y-4 border-l-2 border-[#55A95B]/30 pl-6">
          {order.timeline?.map((t: any, idx: number) => (
            <div key={idx} className="relative">
              <CheckCircle2 className="w-5 h-5 text-[#55A95B] bg-white absolute -left-[35px] top-0.5" />
              <p className="font-bold text-sm text-[#123D2A]">{t.status}</p>
              <p className="text-xs text-gray-500">{t.note} • {new Date(t.timestamp).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Items & Rating */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-3">
          <h3 className="font-bold text-base text-[#123D2A]">Items Ordered</h3>
          {order.items?.map((it: any, idx: number) => (
            <div key={idx} className="flex justify-between text-xs py-2 border-b">
              <span>{it.name} ({it.variantLabel}) × {it.quantity}</span>
              <span className="font-bold">{formatPrice(it.totalPrice)}</span>
            </div>
          ))}
          <div className="pt-2 flex justify-between font-extrabold text-sm text-[#123D2A]">
            <span>Total Paid</span>
            <span>{formatPrice(order.pricing?.total)}</span>
          </div>
        </div>

        <form onSubmit={handleRate} className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-3">
          <h3 className="font-bold text-base text-[#123D2A] flex items-center gap-1.5"><Star className="w-4 h-4 text-[#FFB703]" /> Rate Your Order</h3>
          {order.customerRating ? (
            <p className="text-xs text-[#55A95B] font-bold">You rated this order {order.customerRating.rating}/5 ★</p>
          ) : (
            <>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full p-2.5 rounded-xl border text-xs">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
              </select>
              <textarea placeholder="Feedback on freshness & delivery..." value={comment} onChange={(e) => setComment(e.target.value)} className="w-full p-2.5 rounded-xl border text-xs" />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Submit Rating</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
