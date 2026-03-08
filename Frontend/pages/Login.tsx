import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, UserRole } from '../types';
import { Button } from '../components/Button';

interface LoginProps {
  onLogin: (user: User) => void;
  user: User | null;
}

const API = 'http://127.0.0.1:8000/api/auth/login';

const Login: React.FC<LoginProps> = ({ onLogin, user }) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* ================= REDIRECT ================= */
  useEffect(() => {
    if (!user) return;
    if (!user.role) return;

    let path = '/login';

    if (user.role === UserRole.SUPER_ADMIN) path = '/admin';
    else if (user.role === UserRole.SELLER) path = '/seller';
    else if (user.role === UserRole.CUSTOMER) path = '/buyer';

    navigate(path, { replace: true });
  }, [user, navigate]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        localStorage.removeItem('user');
        throw new Error(data.message || 'Login gagal');
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-white">

      {/* LEFT PANEL - BRANDING */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-600 overflow-hidden">

        {/* Decorative blur */}
        <div className="absolute w-72 h-72 bg-white/20 rounded-full blur-3xl top-20 left-10"></div>
        <div className="absolute w-96 h-96 bg-purple-400/20 rounded-full blur-3xl bottom-10 right-10"></div>

        <div className="relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-lg flex items-center justify-center text-4xl shadow-xl">
            📚
          </div>

          <h1 className="mt-10 text-5xl font-extrabold leading-tight">
            Welcome to <br />
            <span className="text-pink-200">SEKAINO</span>
          </h1>

          <p className="mt-6 text-lg text-white/80 max-w-md">
            Platform modern untuk mengelola sistem Anda dengan lebih cepat,
            aman, dan profesional.
          </p>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          © {new Date().getFullYear()} SEKAINO Platform
        </div>
      </div>

      {/* RIGHT PANEL - FORM */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">

        <div className="w-full max-w-md animate-fadeSlide">

          <h2 className="text-3xl font-bold mb-2">
            Login Account
          </h2>

          <p className="text-slate-400 mb-8">
            Masukkan email dan password Anda
          </p>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Floating Email */}
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
              />
              <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
              peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
              peer-valid:-top-3 peer-valid:text-xs">
                Email
              </label>
            </div>

            {/* Floating Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition pr-10"
              />
              <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
              peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
              peer-valid:-top-3 peer-valid:text-xs">
                Password
              </label>

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-3 text-slate-400 hover:text-pink-400 transition"
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>

            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm text-purple-400 hover:text-pink-400 transition"
              >
                Lupa password?
              </Link>
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              disabled={loading}
              className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              {loading ? 'Loading...' : 'Login'}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-400">
            Belum punya akun?{' '}
            <Link
              to="/register"
              className="text-pink-400 hover:text-purple-400 font-medium transition"
            >
              Daftar sekarang
            </Link>
          </div>

        </div>
      </div>

      {/* Animation */}
      <style>
        {`
        .animate-fadeSlide {
          animation: fadeSlide 0.7s ease-out;
        }

        @keyframes fadeSlide {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}
      </style>

    </div>
  );
};

export default Login;