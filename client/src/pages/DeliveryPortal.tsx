import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, CheckCircle2, MapPin, DollarSign, LogOut } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function DeliveryPortal() {
  const { user, logout, formatPrice, addToast, initAuth } = useAppStore();
  const [orders, setOrders] = useState<any[]>([]);

  const loadAssigned = () => {
    api.get('/delivery/assigned').then((res) => setOrders(res.data.orders || [])).catch(() => {});
  };

  useEffect(() => {
    if (user) loadAssigned();
  }, [user?._id]);

  if (!user || !['delivery_partner', 'delivery_manager', 'super_admin'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <Truck className="w-12 h-12 text-[#55A95B] mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Delivery Partner Portal</h2>
        <p className="text-sm text-gray-500 mt-2 mb-6">Sign in with your Delivery Partner credentials (e.g. driver@fruitora.com).</p>
        <Link to="/login" className="px-6 py-3 rounded-xl bg-[#123D2A] text-white font-bold text-sm">Partner Sign In</Link>
      </div>
    );
  }

  const toggleAvailability = async () => {
    await api.patch('/delivery/availability', { isAvailable: !user.deliveryPartnerProfile?.isAvailable });
    await initAuth();
    addToast('Availability updated');
  };

  const updateStatus = async (orderId: string, status: string) => {
    await api.patch(`/delivery/orders/${orderId}/status`, { status });
    addToast(`Order marked as ${status}`);
    loadAssigned();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-[#123D2A] text-white p-6 rounded-3xl flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase text-[#C7E86B]">FRUITORA Cold-Chain Fleet</span>
          <h1 className="font-serif text-3xl font-bold mt-1">Welcome, {user.fullName}</h1>
          <p className="text-xs text-white/75">{user.deliveryPartnerProfile?.vehicleType} • {user.deliveryPartnerProfile?.vehicleNumber}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={toggleAvailability} className="px-5 py-2.5 rounded-xl bg-[#C7E86B] text-[#123D2A] text-xs font-extrabold">
            Status: {user.deliveryPartnerProfile?.isAvailable ? 'Online & Available' : 'Offline'}
          </button>
          <button onClick={logout} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border">
          <p className="text-xs text-gray-500 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Earnings</p>
          <p className="text-2xl font-extrabold text-[#123D2A] mt-1">{formatPrice(user.deliveryPartnerProfile?.earningsTotal || 0)}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border">
          <p className="text-xs text-gray-500">Completed Drops</p>
          <p className="text-2xl font-extrabold text-[#55A95B] mt-1">{user.deliveryPartnerProfile?.completedDeliveries || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border">
          <p className="text-xs text-gray-500">Partner Rating</p>
          <p className="text-2xl font-extrabold text-[#FFB703] mt-1">{user.deliveryPartnerProfile?.rating || 4.9} ★</p>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Assigned Deliveries</h2>
        {orders.map((o) => (
          <div key={o._id} className="bg-white p-5 rounded-3xl border flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="font-bold text-base text-[#123D2A]">#{o.orderNumber} • {o.shippingAddress?.recipientName}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#55A95B]" /> {o.shippingAddress?.street}, {o.shippingAddress?.city}
              </p>
              <p className="text-xs font-semibold text-[#55A95B] mt-1">Current: {o.status}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => updateStatus(o._id, 'Out for delivery')} className="px-3.5 py-2 rounded-xl border text-xs font-bold">
                Mark Out for Delivery
              </button>
              <button onClick={() => updateStatus(o._id, 'Delivered')} className="px-3.5 py-2 rounded-xl bg-[#123D2A] text-[#C7E86B] text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Confirm Delivered
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
