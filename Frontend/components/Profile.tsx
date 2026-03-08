import React, { useEffect, useState } from 'react';
import { Button } from './Button';

const Profile: React.FC = () => {
  /* ===== AUTH ===== */
  const authRaw = localStorage.getItem('user');
  const auth = authRaw ? JSON.parse(authRaw) : null;

  if (!auth) return <p className="text-center">User tidak ditemukan</p>;

  const userId = auth.id;
  const role = auth.role; // SUPER_ADMIN | SELLER | CUSTOMER

  const isSeller = role === 'SELLER';
  const isCustomer = role === 'CUSTOMER';

  /* ===== STATE ===== */
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    nik: '',
    alamat: '',
    no_rekening: '',
  });

  const [foto, setFoto] = useState<File | null>(null);
  const [qris, setQris] = useState<File | null>(null);

  const [profileFoto, setProfileFoto] = useState<string | null>(null);
  const [qrisPreview, setQrisPreview] = useState<string | null>(null);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  /* ===== FETCH PROFILE ===== */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/user/profile/${userId}`,
          { headers: { Accept: 'application/json' } }
        );

        const data = await res.json();

        setForm({
          name: data.user.name || '',
          email: data.user.email || '',
          password: '',
          nik: data.user.nik || '',
          alamat: data.user.alamat || '',
          no_rekening: data.user.no_rekening || '',
        });

        setProfileFoto(data.user.foto ?? null);
        setQrisPreview(data.user.qris ?? null);

        setLoading(false);
      } catch {
        setAlert({ type: 'error', message: 'Gagal mengambil data profil' });
      }
    };

    fetchProfile();
  }, [userId]);

  /* ===== HANDLER ===== */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setAlert(null);

    const fd = new FormData();
    fd.append('id', userId);
    fd.append('name', form.name);
    fd.append('email', form.email);

    if (form.password) fd.append('password', form.password);
    if (foto) fd.append('foto', foto);

    if (isSeller || isCustomer) {
      fd.append('nik', form.nik);
      fd.append('alamat', form.alamat);
    }

    if (isSeller) {
      fd.append('no_rekening', form.no_rekening);
      if (qris) fd.append('qris', qris);
    }

    try {
      const res = await fetch(
        'http://127.0.0.1:8000/api/user/profile/update',
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: fd,
        }
      );

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setAlert({
          type: 'error',
          message: data.message || 'Gagal memperbarui profil',
        });
        return;
      }

      // ⬅️ INI KUNCI: JANGAN TIMPA AUTH
      const oldUser = JSON.parse(localStorage.getItem('user')!);
      localStorage.setItem(
        'user',
        JSON.stringify({
          ...oldUser,
          ...data.user,
        })
      );

      setAlert({
        type: 'success',
        message: data.message || 'Profil berhasil diperbarui',
      });
    } catch {
      setAlert({
        type: 'error',
        message: 'Server error, coba lagi nanti',
      });
    }
  };

  if (loading) return <p className="text-center">Loading...</p>;

  /* ===== UI ===== */
  return (
    <div className="max-w-4xl mx-auto">

      {/* CARD */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden">

        {/* HEADER */}
        <div className="px-8 py-6 border-b border-slate-200 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
          <h2 className="text-2xl font-bold text-white">
            Profil Saya
          </h2>
          <p className="text-white/80 text-sm mt-1">
            Kelola informasi akun Anda
          </p>
        </div>

        <div className="p-8 space-y-8">

          {/* ALERT */}
          {alert && (
            <div
              className={`p-4 rounded-xl text-sm font-medium ${alert.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
                }`}
            >
              {alert.message}
            </div>
          )}

          {/* FOTO SECTION */}
          <div className="flex flex-col md:flex-row md:items-center gap-8">

            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                {profileFoto ? (
                  <img
                    src={`http://127.0.0.1:8000/storage/${profileFoto}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400 text-sm">
                    No Foto
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-600 mb-2">
                Ganti Foto Profil
              </label>
              <input
                type="file"
                onChange={(e) => setFoto(e.target.files?.[0] || null)}
                className="w-full text-sm file:bg-indigo-600 file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:mr-4 file:cursor-pointer bg-slate-100 p-2 rounded-lg"
              />
            </div>

          </div>

          {/* FORM GRID */}
          <div className="grid md:grid-cols-2 gap-6">

            <div className="space-y-5">

              <div>
                <label className="block text-sm text-slate-500 mb-1">Nama</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-500 mb-1">Email</label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-500 mb-1">
                  Password Baru
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Kosongkan jika tidak diubah"
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                />
              </div>

            </div>

            {(isSeller || isCustomer) && (
              <div className="space-y-5">

                <div>
                  <label className="block text-sm text-slate-500 mb-1">NIK</label>
                  <input
                    name="nik"
                    value={form.nik}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-500 mb-1">Alamat</label>
                  <input
                    name="alamat"
                    value={form.alamat}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                  />
                </div>

              </div>
            )}
          </div>

          {/* SELLER SECTION */}
          {isSeller && (
            <div className="pt-6 border-t border-slate-200 space-y-6">

              <h3 className="text-lg font-semibold text-slate-700">
                Informasi Seller
              </h3>

              <div className="grid md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-sm text-slate-500 mb-1">
                    No Rekening
                  </label>
                  <input
                    name="no_rekening"
                    value={form.no_rekening}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-500 mb-2">
                    QRIS
                  </label>

                  {qrisPreview && (
                    <img
                      src={`http://127.0.0.1:8000/storage/${qrisPreview}`}
                      className="w-40 mb-3 border rounded-lg shadow"
                    />
                  )}

                  <input
                    type="file"
                    onChange={(e) => setQris(e.target.files?.[0] || null)}
                    className="w-full text-sm file:bg-indigo-600 file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:mr-4 file:cursor-pointer bg-slate-100 p-2 rounded-lg"
                  />
                </div>

              </div>
            </div>
          )}

          {/* BUTTON */}
          <div className="pt-4">
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 text-white shadow-lg hover:scale-[1.02] transition-all duration-300"
            >
              Simpan Perubahan
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
};

/* ===== HELPER ===== */
const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    {children}
  </div>
);

export default Profile;
