import { useState } from 'react';
import { Leaf, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function AboutUsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <div className="text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123D2A] text-[#C7E86B] text-xs font-bold">
          <Leaf className="w-3.5 h-3.5" /> Our Story
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#123D2A]">Freshness You Can Feel. Nature Delivered.</h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
          FRUITORA was founded to bridge the gap between sustainable orchard growers and modern kitchens—eliminating weeks of warehouse storage in favor of 24-hour cold-chain harvests.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          { title: 'Our Mission', text: 'Deliver peak-ripeness, traceable, chemical-conscious fruits while paying partner farmers fairly.' },
          { title: 'Quality Standards', text: 'Every batch undergoes optical brix testing, firmness checks, and 4°C hydro-cooling within 45 minutes.' },
          { title: 'Sustainability', text: '100% recyclable kraft crates, woven bamboo hampers, and electric refrigerated last-mile vans.' },
        ].map((card) => (
          <div key={card.title} className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 shadow-soft">
            <h3 className="font-serif text-xl font-bold text-[#123D2A]">{card.title}</h3>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactSupportPage() {
  const { user, addToast } = useAppStore();
  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    orderNumber: '',
    category: 'general',
    subject: '',
    message: '',
  });
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post('/support', form);
    setSubmittedTicket(data.ticket.ticketNumber);
    addToast(`Support ticket ${data.ticket.ticketNumber} created!`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-2 gap-10">
      <div className="space-y-6">
        <span className="text-xs font-bold uppercase tracking-widest text-[#55A95B]">Customer Care</span>
        <h1 className="font-serif text-4xl font-bold text-[#123D2A]">Contact & Support Center</h1>
        <p className="text-sm text-gray-600">Need help with an order, damaged fruit report, subscription, or corporate gifting? Our team responds within 2 hours.</p>
        <div className="space-y-3 text-sm text-[#123D2A]">
          <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#55A95B]" /> support@fruitora.com</p>
          <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#55A95B]" /> +1 (800) 555-FRUIT</p>
          <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#55A95B]" /> 500 Orchard Way, San Francisco, CA 94107</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-[#123D2A]/10 shadow-soft">
        {submittedTicket ? (
          <div className="text-center py-10 space-y-3">
            <ShieldCheck className="w-12 h-12 text-[#55A95B] mx-auto" />
            <h3 className="font-bold text-xl text-[#123D2A]">Ticket {submittedTicket} Received</h3>
            <p className="text-xs text-gray-500">Track updates anytime in your Customer Dashboard.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <h2 className="font-bold text-lg text-[#123D2A]">Create a Support Ticket</h2>
            <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-3 rounded-xl border text-xs" />
            <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-3 rounded-xl border text-xs" />
            <input placeholder="Order Number (optional)" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} className="w-full p-3 rounded-xl border text-xs" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full p-3 rounded-xl border text-xs">
              <option value="general">General Inquiry</option>
              <option value="order_complaint">Order Complaint</option>
              <option value="missing_item">Missing Item Report</option>
              <option value="damaged_fruit">Damaged Fruit Report</option>
              <option value="refund_request">Refund Request</option>
            </select>
            <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full p-3 rounded-xl border text-xs" />
            <textarea required rows={4} placeholder="Describe how we can help..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full p-3 rounded-xl border text-xs" />
            <button type="submit" className="w-full py-3 rounded-xl bg-[#123D2A] text-white font-bold text-xs">Submit Support Ticket</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function PolicyPage({ title, summary }: { title: string; summary: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-4">
      <h1 className="font-serif text-4xl font-bold text-[#123D2A]">{title}</h1>
      <p className="text-xs text-gray-400">Last updated: {new Date().getFullYear()}</p>
      <div className="bg-white p-8 rounded-3xl border border-[#123D2A]/10 text-sm text-gray-700 leading-relaxed space-y-4">
        <p>{summary}</p>
        <p>FRUITORA operates with strict data privacy, PCI-compliant tokenized payment handling (never storing raw card details), and a 100% Freshness Guarantee on all cold-chain fruit deliveries.</p>
      </div>
    </div>
  );
}
