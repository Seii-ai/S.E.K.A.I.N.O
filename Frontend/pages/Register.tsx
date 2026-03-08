import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

const API = 'http://127.0.0.1:8000/api/auth/register';

const Register = () => {
  const [role, setRole] = useState<'customer' | 'seller'>('customer');

  const [form, setForm] = useState({
    nik: '',
    name: '',
    email: '',
    alamat: '',
    password: '',
    password_confirmation: '',
    no_rekening: '',
  });

  const [foto, setFoto] = useState<File | null>(null);
  const [qris, setQris] = useState<File | null>(null);

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!foto) {
        throw new Error('Foto profil wajib diisi');
      }

      const formData = new FormData();
      formData.append('role', role);
      formData.append('foto', foto);

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (role === 'seller' && qris) {
        formData.append('qris_image', qris);
      }

      const res = await fetch(API, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registrasi gagal');

      setSuccess('Registrasi berhasil, silakan login');
      setForm({
        nik: '',
        name: '',
        email: '',
        alamat: '',
        password: '',
        password_confirmation: '',
        no_rekening: '',
      });
      setFoto(null);
      setQris(null);
      setRole('customer');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-white">

      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-600 overflow-hidden">

        <div className="absolute w-72 h-72 bg-white/20 rounded-full blur-3xl top-20 left-10"></div>
        <div className="absolute w-96 h-96 bg-purple-400/20 rounded-full blur-3xl bottom-10 right-10"></div>

        <div className="relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-lg flex items-center justify-center text-4xl shadow-xl">
            🚀
          </div>

          <h1 className="mt-10 text-5xl font-extrabold leading-tight">
            Join <br />
            <span className="text-pink-200">SEKAINO</span>
          </h1>

          <p className="mt-6 text-lg text-white/80 max-w-md">
            Buat akun dan mulai gunakan platform dengan sistem modern dan profesional.
          </p>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          © {new Date().getFullYear()} SEKAINO Platform
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">

        <div className="w-full max-w-md animate-fadeSlide">

          <h2 className="text-3xl font-bold mb-2">
            Create Account
          </h2>

          <p className="text-slate-400 mb-6">
            Lengkapi data berikut untuk mendaftar
          </p>

          {/* ROLE TOGGLE */}
          <div className="flex bg-slate-800 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${role === 'customer'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600'
                  : 'text-slate-400'
                }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${role === 'seller'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600'
                  : 'text-slate-400'
                }`}
            >
              Seller
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500 text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded bg-green-500/10 border border-green-500 text-green-400 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* FOTO */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Foto Profil
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={e => setFoto(e.target.files?.[0] || null)}
                className="w-full text-sm file:bg-purple-600 file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:mr-4 file:cursor-pointer bg-slate-800 p-2 rounded"
                required
              />
            </div>

            {/* FLOATING INPUTS */}
            {['nik', 'name', 'email', 'alamat'].map((field) => (
              <div key={field} className="relative">
                <input
                  name={field}
                  type={field === 'email' ? 'email' : 'text'}
                  value={(form as any)[field]}
                  onChange={handleChange}
                  required
                  className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
                />
                <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
                peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
                peer-valid:-top-3 peer-valid:text-xs">
                  {field.toUpperCase()}
                </label>
              </div>
            ))}

            {/* PASSWORD */}
            <div className="relative">
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
              />
              <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
              peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
              peer-valid:-top-3 peer-valid:text-xs">
                Password
              </label>
            </div>

            <div className="relative">
              <input
                name="password_confirmation"
                type="password"
                value={form.password_confirmation}
                onChange={handleChange}
                required
                className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
              />
              <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
              peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
              peer-valid:-top-3 peer-valid:text-xs">
                Konfirmasi Password
              </label>
            </div>

            {/* SELLER SECTION */}
            {role === 'seller' && (
              <div className="space-y-5 pt-4 border-t border-slate-800">

                <div className="relative">
                  <input
                    name="no_rekening"
                    value={form.no_rekening}
                    onChange={handleChange}
                    required
                    className="peer w-full bg-transparent border-b border-slate-600 py-3 focus:outline-none focus:border-purple-500 transition"
                  />
                  <label className="absolute left-0 top-3 text-slate-400 text-sm transition-all 
                  peer-focus:-top-3 peer-focus:text-xs peer-focus:text-purple-400
                  peer-valid:-top-3 peer-valid:text-xs">
                    Nomor Rekening
                  </label>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    QRIS (Opsional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setQris(e.target.files?.[0] || null)}
                    className="w-full text-sm file:bg-purple-600 file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:mr-4 file:cursor-pointer bg-slate-800 p-2 rounded"
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              fullWidth
              disabled={loading}
              className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 text-white shadow-lg hover:scale-[1.02] transition-all duration-300"
            >
              {loading ? 'Loading...' : 'Daftar'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Sudah punya akun?{' '}
            <Link
              to="/login"
              className="text-pink-400 hover:text-purple-400 transition font-medium"
            >
              Login
            </Link>
          </div>

        </div>
      </div>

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

export default Register;
