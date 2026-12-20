import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CalendarSync, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function SubscriptionsPage() {
  const { user, formatPrice, addToast } = useAppStore();
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [frequency, setFrequency] = useState('weekly');
  const [preferences, setPreferences] = useState<string[]>(['Organic Berries', 'Tropical Mangoes']);
  const [consent, setConsent] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/subscriptions/plans').then((res) => {
      setPlans(res.data.plans || []);
      if (res.data.plans?.[1]) setSelectedPlan(res.data.plans[1]);
    });
  }, []);

  const togglePref = (pref: string) => {
    setPreferences((p) => (p.includes(pref) ? p.filter((x) => x !== pref) : [...p, pref]));
  };

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login?redirect=/subscriptions');
      return;
    }
    if (!selectedPlan) return;
    await api.post('/subscriptions', {
      planName: selectedPlan.planName,
      frequency,
      boxSize: selectedPlan.boxSize,
      fruitPreferences: preferences,
      consentAccepted: consent,
    });
    addToast(`${selectedPlan.planName} subscription activated!`);
    navigate('/dashboard?tab=subscriptions');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#55A95B]">
          <CalendarSync className="w-4 h-4" /> Recurring Harvests
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#123D2A] mt-2">FRUITORA Fresh Subscriptions</h1>
        <p className="text-sm text-gray-600 mt-3">Handpicked orchard boxes delivered on autopilot. Pause, skip a week, or swap fruits anytime.</p>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-5">
        {plans.map((plan) => (
          <div
            key={plan.id}
            onClick={() => {
              setSelectedPlan(plan);
              setFrequency(plan.frequency);
            }}
            className={`cursor-pointer rounded-3xl p-6 border-2 transition-all flex flex-col justify-between ${
              selectedPlan?.id === plan.id ? 'border-[#123D2A] bg-white shadow-elevated' : 'border-transparent bg-white/80 hover:border-[#55A95B]/40'
            }`}
          >
            <div>
              <span className="px-2.5 py-1 rounded-full bg-[#C7E86B] text-[#123D2A] text-[10px] font-extrabold uppercase">{plan.badge}</span>
              <h3 className="font-serif text-xl font-bold text-[#123D2A] mt-3">{plan.planName}</h3>
              <p className="text-xs text-gray-500 mt-1">{plan.tagline}</p>
              <p className="text-2xl font-extrabold text-[#123D2A] mt-4">{formatPrice(plan.basePrice)} <span className="text-xs font-normal text-gray-500">/ {plan.frequency}</span></p>
              <ul className="mt-4 space-y-2 text-xs text-gray-700">
                {plan.features.map((f: string) => (
                  <li key={f} className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#55A95B] shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <button className={`mt-6 w-full py-2.5 rounded-xl text-xs font-bold ${selectedPlan?.id === plan.id ? 'bg-[#123D2A] text-[#C7E86B]' : 'bg-[#FFF9EF] text-[#123D2A]'}`}>
              {selectedPlan?.id === plan.id ? 'Selected Plan' : 'Select Plan'}
            </button>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <div className="bg-white rounded-3xl p-8 border border-[#123D2A]/10 max-w-3xl mx-auto space-y-6 shadow-soft">
          <h2 className="font-serif text-2xl font-bold text-[#123D2A] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#55A95B]" /> Customize Your {selectedPlan.planName}
          </h2>
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Delivery Frequency</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {['daily', 'weekly', 'biweekly', 'monthly'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFrequency(f)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize border ${frequency === f ? 'bg-[#123D2A] text-[#C7E86B]' : 'bg-[#FFF9EF]'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Fruit Preferences</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Organic Berries', 'Tropical Mangoes', 'Crisp Apples & Pears', 'Citrus & Vitamin C', 'Smoothie Mix', 'Exotic Picks'].map((pref) => (
                <button
                  key={pref}
                  onClick={() => togglePref(pref)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${preferences.includes(pref) ? 'bg-[#55A95B] text-white border-[#55A95B]' : 'bg-white'}`}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-gray-600 cursor-pointer">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#123D2A]" />
            I authorize recurring sandbox billing for {formatPrice(selectedPlan.basePrice)} per {frequency} delivery. I can pause, skip, or cancel anytime.
          </label>

          <button
            disabled={!consent}
            onClick={handleSubscribe}
            className="w-full py-4 rounded-2xl bg-[#123D2A] hover:bg-[#55A95B] text-white font-extrabold text-sm transition-colors disabled:opacity-50"
          >
            Start {selectedPlan.planName} Subscription
          </button>
        </div>
      )}
    </div>
  );
}
