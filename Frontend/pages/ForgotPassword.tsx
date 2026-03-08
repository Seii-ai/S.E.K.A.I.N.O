import React, { useState } from 'react';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';

const API = 'http://127.0.0.1:8000/api';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  /* ================= KIRIM OTP ================= */
  const sendOtp = async () => {
    if (!email) {
      setMsg('Email wajib diisi');
      return;
    }

    setLoading(true);
    setMsg('');

    try {
      const res = await fetch(`${API}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setLoading(false);

      setMsg(data.message);

      // ✅ HANYA PINDAH STEP JIKA OTP BENAR-BENAR DIKIRIM
      if (data.message === 'OTP berhasil dikirim ke email') {
        setStep(2);
      }
    } catch {
      setLoading(false);
      setMsg('Terjadi kesalahan, coba lagi');
    }
  };

  /* ================= RESET PASSWORD ================= */
  const resetPassword = async () => {
    if (!otp || !password || !confirm) {
      setMsg('Semua field wajib diisi');
      return;
    }

    if (password !== confirm) {
      setMsg('Konfirmasi password tidak cocok');
      return;
    }

    setLoading(true);
    setMsg('');

    try {
      const res = await fetch(`${API}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp,
          password,
          password_confirmation: confirm,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setMsg(data.message);
        return;
      }

      alert('Password berhasil direset');
      navigate('/login');
    } catch {
      setLoading(false);
      setMsg('Server error, coba lagi nanti');
    }
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen flex bg-slate-950 text-white">

      {/* LEFT SIDE - BRAND */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-600 overflow-hidden">

        <div className="absolute w-72 h-72 bg-white/20 rounded-full blur-3xl top-20 left-10"></div>
        <div className="absolute w-96 h-96 bg-purple-400/20 rounded-full blur-3xl bottom-10 right-10"></div>

        <div className="relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-lg flex items-center justify-center text-4xl shadow-xl">
            🔐
          </div>

          <h1 className="mt-10 text-5xl font-extrabold leading-tight">
            Secure <br />
            <span className="text-pink-200">Password Recovery</span>
          </h1>

          <p className="mt-6 text-lg text-white/80 max-w-md">
            Kami membantu Anda mengamankan kembali akun Anda dengan proses OTP yang aman dan cepat.
          </p>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          © {new Date().getFullYear()} SEKAINO Platform
        </div>
      </div>

      {/* RIGHT SIDE - FORM */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">

        <div className="w-full max-w-md animate-fadeSlide">

          {/* Step Indicator */}
          <div className="flex items-center justify-center mb-8 space-x-4">
            <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold 
            ${step === 1 ? 'bg-purple-600' : 'bg-green-500'}`}>
              1
            </div>
            <div className="w-10 h-[2px] bg-slate-600"></div>
            <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold 
            ${step === 2 ? 'bg-purple-600' : 'bg-slate-700'}`}>
              2
            </div>
          </div>

          <div className="mb-6">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex items-center text-sm text-slate-400 hover:text-pink-400 transition group"
            >
              <span className="mr-2 transform group-hover:-translate-x-1 transition">
                ←
              </span>
              Kembali ke Login
            </button>
          </div>
          <h2 className="text-3xl font-bold mb-2">
            {step === 1 ? 'Forgot Password' : 'Reset Password'}
          </h2>

          <p className="text-slate-400 mb-8">
            {step === 1
              ? 'Masukkan email untuk menerima OTP'
              : 'Masukkan OTP dan password baru Anda'}
          </p>

          {msg && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500 text-red-400 text-sm">
              {msg}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">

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

              <Button
                onClick={sendOtp}
                disabled={loading}
                fullWidth
                className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 text-white shadow-lg hover:scale-[1.02] transition-all duration-300"
              >
                {loading ? 'Mengirim...' : 'Kirim OTP'}
              </Button>

              <p className="text-xs text-center text-slate-500">
                Jika email terdaftar, OTP akan dikirim
              </p>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">

              <input
                value={email}
                disabled
                className="w-full bg-slate-800 border border-slate-700 py-3 px-4 rounded-lg text-slate-400"
              />

              <div className="relative">
                <input
                  type="number"
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  required
                  className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
                />
                <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
                peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
                peer-valid:-top-3 peer-valid:text-xs">
                  OTP Code
                </label>
              </div>

              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
                />
                <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
                peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
                peer-valid:-top-3 peer-valid:text-xs">
                  Password Baru
                </label>
              </div>

              <div className="relative">
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
                />
                <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
                peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
                peer-valid:-top-3 peer-valid:text-xs">
                  Konfirmasi Password
                </label>
              </div>

              <Button
                onClick={resetPassword}
                disabled={loading}
                fullWidth
                className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 text-white shadow-lg hover:scale-[1.02] transition-all duration-300"
              >
                {loading ? 'Memproses...' : 'Reset Password'}
              </Button>
            </div>
          )}

        </div>
      </div>

      {/* Animation */}
      <style>
        {`
        .animate-fadeSlide {
          animation: fadeSlide 0.6s ease-out;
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

export default ForgotPassword;
