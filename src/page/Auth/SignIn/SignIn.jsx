import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { HiEye, HiEyeOff, HiOutlineMail, HiOutlineLockClosed } from 'react-icons/hi';
import { useLoginMutation } from '../../../redux/features/auth/authApi';
import { loggedUser } from '../../../redux/features/auth/authSlice';
import { toast } from 'sonner';

const SignIn = () => {
  const navigate   = useNavigate();
  const dispatch   = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [form, setForm]           = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]         = useState('');

  const handleChange = (e) => {
    setError('');
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }

    try {
      const res = await login(form).unwrap();

      // Server returns: { code, message, data: { user, tokens: { access: { token } } } }
      const token = res.data?.tokens?.access?.token;
      const user  = res.data?.user;

      if (!token) {
        setError('Login failed — no token received. Check your credentials.');
        return;
      }

      // Persist to localStorage for non-redux access
      localStorage.setItem('token', token);
      localStorage.setItem('user',  JSON.stringify(user));

      // Store in Redux
      dispatch(loggedUser({ token, user }));

      toast.success('Login successful! Welcome back.');
      navigate('/');
    } catch (err) {
      const isFetchError = err?.status === 'FETCH_ERROR' || err?.error?.includes?.('fetch');
      const msg = isFetchError
        ? 'Cannot reach the server. Make sure the backend is running and try again.'
        : err?.data?.message || err?.data?.error || 'Invalid email or password. Please try again.';
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* ── Left panel — illustration (desktop) ── */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-[#fffbea] to-[#fff3b0] px-12">
        <div className="text-center max-w-sm">
          <img src="/Auth/login.png" alt="Login illustration" className="w-full max-w-xs mx-auto drop-shadow-lg" />
          <h2 className="text-2xl font-bold text-gray-800 mt-6">Hajj Tour Admin</h2>
          <p className="text-gray-500 text-sm mt-2 leading-relaxed">
            Manage groups, track pilgrims and monitor devices in real-time.
          </p>
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* Logo + heading */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#fecd38] shadow-md mb-4">
              <img src="/Auth/logo.png" alt="logo" className="w-8 h-8 object-contain" onError={(e) => { e.currentTarget.style.display='none'; }} />
              <span className="text-2xl font-bold text-gray-900 hidden">H</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome Back</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in to your admin panel</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-7 sm:p-9">

            {/* Error banner */}
            {error && (
              <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
                <span className="mt-0.5 shrink-0">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="text-gray-700 font-semibold text-sm block mb-1.5" htmlFor="email">
                  Email Address
                </label>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 gap-2 bg-gray-50 focus-within:border-[#fecd38] focus-within:ring-2 focus-within:ring-[#fecd38]/20 transition-all">
                  <HiOutlineMail className="text-gray-400 text-lg shrink-0" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    className="w-full py-2.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-gray-700 font-semibold text-sm block mb-1.5" htmlFor="password">
                  Password
                </label>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 gap-2 bg-gray-50 focus-within:border-[#fecd38] focus-within:ring-2 focus-within:ring-[#fecd38]/20 transition-all">
                  <HiOutlineLockClosed className="text-gray-400 text-lg shrink-0" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                    className="w-full py-2.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
                  >
                    {showPassword ? <HiEyeOff size={18} /> : <HiEye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" className="rounded accent-[#fecd38]" />
                  <span className="text-gray-600 text-sm">Remember me</span>
                </label>
                <Link
                  to="/auth/forget-password"
                  className="text-[#ca9a00] text-sm hover:text-[#fecd38] transition-colors font-semibold"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#fecd38] hover:bg-yellow-400 active:bg-yellow-500 text-gray-900 font-bold rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-sm tracking-wide shadow-sm mt-1"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </button>
            </form>
          </div>

          <p className="text-center text-gray-400 text-xs mt-6">
            GPS Tracking Admin Panel &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
