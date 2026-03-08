import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, OrderStatus } from "../../types";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";

interface BuyerTransactionsProps {
  user: User | null;
}

type OrderItem = {
  name: string;
};

type Order = {
  id: number;
  status: OrderStatus;
  total_price: number;
  created_at: string;
  seller_id: number;
  resi?: string | null;
  expedition?: string | null;
  items: OrderItem[];
  seller_address?: string;
  refund_duration?: string;
};

const BuyerTransactions: React.FC<BuyerTransactionsProps> = ({ user }) => {
  const API = "http://127.0.0.1:8000/api";
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= BADGE VARIANT ================= */
  const getBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.APPROVED:
        return "success";
      case OrderStatus.PENDING:
        return "warning";
      case OrderStatus.SHIPPED:
        return "info";
      case OrderStatus.REJECTED:
        return "danger";
      case OrderStatus.DONE:
        return "primary";
      default:
        return "secondary";
    }
  };

  /* ================= FETCH ORDERS ================= */
  const fetchOrders = async (customerId: number) => {
    try {
      const res = await fetch(
        `${API}/orders?customer_id=${customerId}`,
        {
          headers: { Accept: "application/json" },
        }
      );

      if (!res.ok) {
        console.error("Response status:", res.status);
        throw new Error("Response tidak OK");
      }

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Gagal mengambil transaksi");
    } finally {
      setLoading(false);
    }
  };

  /* ================= USE EFFECT ================= */
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    fetchOrders(user.id);
  }, [user?.id]);

  /* ================= KONFIRMASI TERIMA ================= */
  const confirmReceived = async (orderId: number) => {
    if (!confirm("Yakin pesanan sudah diterima?")) return;

    try {
      const res = await fetch(`${API}/orders/${orderId}/confirm`, {
        method: "POST",
        headers: { Accept: "application/json" },
      });

      if (!res.ok) throw new Error();

      if (user?.id) fetchOrders(user.id);
    } catch {
      alert("Gagal konfirmasi pesanan");
    }
  };

  /* ================= TRACKING LINK ================= */
  const getTrackingUrl = (expedition?: string | null, resi?: string | null) => {
    if (!expedition || !resi) return "#";

    switch (expedition.toUpperCase()) {
      case "JNE":
        return `https://www.jne.co.id`;
      case "JNT":
        return `https://jet.co.id`;
      case "SICEPAT":
        return `https://www.sicepat.com`;
      default:
        return "#";
    }
  };

  /* ================= START CHAT ================= */
  const startChat = async (sellerId: number) => {
    if (!user?.id || !sellerId) {
      alert("User tidak valid");
      return;
    }

    try {
      const res = await fetch(`${API}/chats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          buyer_id: user.id,
          seller_id: sellerId,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.id) {
        alert(data.message || "Gagal memulai chat");
        return;
      }

      navigate(`/buyer/chat/${data.id}`);
    } catch {
      alert("Server error");
    }
  };

  /* ================= LOADING ================= */
  if (loading)
    return <p className="p-6 text-slate-500">Loading...</p>;

  if (!user)
    return <p className="p-6 text-red-500">User tidak ditemukan</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">

      {/* ================= NAVBAR ================= */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">

            <Link
              to="/buyer"
              className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
            >
              SEKAINO
            </Link>

            <div className="flex gap-8 text-sm font-medium">
              <Link to="/buyer" className="text-slate-500 hover:text-indigo-600 transition">
                Store
              </Link>
              <Link to="/buyer/transactions" className="text-indigo-600 font-semibold">
                History
              </Link>
            </div>

          </div>
        </div>
      </nav>

      {/* ================= CONTENT ================= */}
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-10">

        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Riwayat Transaksi
          </h1>
          <p className="text-slate-500 mt-2">
            Lihat status dan detail pesanan Anda
          </p>
        </div>

        {orders.length === 0 && (
          <div className="bg-white border rounded-2xl p-10 text-center text-slate-500 shadow-sm">
            Belum ada transaksi
          </div>
        )}

        <div className="space-y-8">

          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 space-y-6 transition hover:shadow-xl"
            >

              {/* TOP INFO */}
              <div className="flex justify-between items-start gap-6 flex-wrap">

                <div className="space-y-3">

                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="font-mono text-xs text-slate-400">
                      Order #{order.id}
                    </span>

                    <Badge variant={getBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-lg text-slate-800">
                    {order.items.map((i) => i.name).join(", ")}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {order.created_at}
                  </p>

                  <p className="text-lg font-bold text-indigo-700">
                    Rp {order.total_price.toLocaleString()}
                  </p>

                </div>

                <div className="flex flex-col gap-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => startChat(order.seller_id)}
                  >
                    Chat Penjual
                  </Button>

                  <Link to={`/buyer/invoice/${order.id}`}>
                    <Button size="sm" variant="outline">
                      Invoice
                    </Button>
                  </Link>
                </div>

              </div>

              {/* ================= SHIPPED ================= */}
              {order.status === OrderStatus.SHIPPED && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 space-y-5">

                  <div className="flex justify-between items-center flex-wrap gap-4">
                    <span className="text-sm font-semibold text-indigo-700">
                      Pesanan sedang dalam pengiriman
                    </span>

                    <Button
                      size="sm"
                      onClick={() => confirmReceived(order.id)}
                    >
                      Konfirmasi Terima
                    </Button>
                  </div>

                  <div className="bg-white border rounded-xl p-4 space-y-2 text-sm">

                    <p>
                      <b>Ekspedisi:</b> {order.expedition || "-"}
                    </p>

                    <p>
                      <b>Nomor Resi:</b>{" "}
                      <span className="font-mono text-indigo-600">
                        {order.resi || "Belum tersedia"}
                      </span>
                    </p>

                    {order.resi && order.expedition && (
                      <a
                        href={getTrackingUrl(order.expedition, order.resi)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline">
                          Lacak Paket
                        </Button>
                      </a>
                    )}

                  </div>

                </div>
              )}

              {/* ================= REJECTED ================= */}
              {order.status === OrderStatus.REJECTED && (
                <div className="bg-red-50 border border-red-100 rounded-2xl p-6 space-y-3">

                  <p className="text-sm font-semibold text-red-700">
                    Pesanan ditolak. Silakan lakukan refund ke toko.
                  </p>

                  <p className="text-sm">
                    <b>Alamat Toko:</b>{" "}
                    {order.seller_address || "Tidak tersedia"}
                  </p>

                  <p className="text-sm">
                    <b>Estimasi Refund:</b>{" "}
                    {order.refund_duration || "3–5 hari kerja"}
                  </p>

                </div>
              )}

            </div>
          ))}

        </div>

      </main>
    </div>
  );
};

export default BuyerTransactions;