import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function LoginPage() {
  const { login, addToast } = useAppStore();
  const [email, setEmail] = useState('customer@fruitora.com');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      const redirect = params.get('redirect');
      if (redirect) navigate(redirect);
      else if (user.role === 'super_admin' || user.role === 'store_admin') navigate('/admin');
      else if (user.role === 'delivery_partner') navigate('/delivery');
      else navigate('/dashboard');
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-[#123D2A]/10 shadow-elevated space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#123D2A] text-[#C7E86B] flex items-center justify-center mx-auto mb-3">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#123D2A]">Welcome to FRUITORA</h1>
          <p className="text-xs text-gray-500 mt-1">Sign in to manage orders, rewards & subscriptions</p>
        </div>

        {/* Quick Demo Credentials */}
        <div className="p-3 rounded-2xl bg-[#FFF9EF] border border-[#123D2A]/10 text-[11px] space-y-1.5">
          <p className="font-bold text-[#123D2A]">Quick Demo Accounts (Password: Password123!):</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setEmail('customer@fruitora.com')} className="px-2.5 py-1 rounded-lg bg-white border font-semibold">Customer</button>
            <button type="button" onClick={() => setEmail('admin@fruitora.com')} className="px-2.5 py-1 rounded-lg bg-white border font-semibold">Super Admin</button>
            <button type="button" onClick={() => setEmail('driver@fruitora.com')} className="px-2.5 py-1 rounded-lg bg-white border font-semibold">Delivery Partner</button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#123D2A]">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-xl border text-sm mt-1" />
          </div>
          <div>
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-[#123D2A]">Password</label>
              <button type="button" onClick={() => setForgotMode(!forgotMode)} className="text-[11px] font-semibold text-[#55A95B] hover:underline">
                Forgot password?
              </button>
            </div>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 rounded-xl border text-sm mt-1" />
          </div>
          <button disabled={loading} type="submit" className="w-full py-3.5 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white font-bold text-sm transition-colors">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {forgotMode && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
              addToast(data.message, 'info');
              setForgotMode(false);
            }}
            className="p-4 rounded-2xl bg-[#FFF9EF] border space-y-2"
          >
            <p className="text-xs font-bold text-[#123D2A]">Reset Password</p>
            <input type="email" required placeholder="Enter your account email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className="w-full p-2.5 rounded-xl border text-xs bg-white" />
            <button type="submit" className="w-full py-2 rounded-xl bg-[#55A95B] text-white text-xs font-bold">Send Reset Instructions</button>
          </form>
        )}

        <div className="text-center text-xs text-gray-500">
          New to FRUITORA? <Link to="/register" className="font-bold text-[#123D2A] underline">Create an account</Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, addToast } = useAppStore();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', referralCode: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-[#123D2A]/10 shadow-elevated space-y-6">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold text-[#123D2A]">Join FRUITORA</h1>
          <p className="text-xs text-gray-500 mt-1">Get 100 Fresh Rewards points on signup</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-3 rounded-xl border text-sm" />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-3 rounded-xl border text-sm" />
          <input required type="password" minLength={6} placeholder="Password (min 6 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-3 rounded-xl border text-sm" />
          <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-3 rounded-xl border text-sm" />
          <input placeholder="Referral Code (optional)" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} className="w-full p-3 rounded-xl border text-sm" />
          <button type="submit" className="w-full py-3.5 rounded-xl bg-[#123D2A] text-white font-bold text-sm">Create Account</button>
        </form>
        <p className="text-center text-xs text-gray-500">
          Already have an account? <Link to="/login" className="font-bold text-[#123D2A] underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
