import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Seller, Product } from '../../types';
import { Button } from '../../components/Button';

interface BuyerHomeProps {
  user: User;
  onLogout: () => void;
}

/* ================= HELPER ================= */
const getFinalPrice = (price: number, discount?: number | null) => {
  if (!discount || discount <= 0) return price;
  return Math.round(price - (price * discount / 100));
};

const CART_KEY = 'SEKAINO_cart';

const BuyerHome: React.FC<BuyerHomeProps> = ({ user, onLogout }) => {
  const API = 'http://127.0.0.1:8000/api/products';

  const [searchTerm, setSearchTerm] = useState('');
  const [seller, setSeller] = useState<Seller | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('Semua');

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 tambahan minimal
  const [cartCount, setCartCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  /* ================= CART ================= */
  const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');

  const updateCartCount = () => {
    const cart = getCart();
    const total = cart.reduce((sum: number, i: any) => sum + i.qty, 0);
    setCartCount(total);
  };

  const addToCart = (product: Product) => {
    const cart = getCart();
    const finalPrice = getFinalPrice(product.price, product.discount_percent);

    const existing = cart.find((i: any) => i.id === product.id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: product.id,
        seller_id: Number(product.seller_id),
        name: product.name,
        price: finalPrice, // ✅ HARGA SETELAH DISKON
        original_price: product.price, // opsional (buat history)
        discount_percent: product.discount_percent,
        image: product.image,
        qty: 1,
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  };

  /* ================= FETCH ================= */
  const fetchProducts = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    updateCartCount();
  }, []);

  useEffect(() => {
    const fetchSeller = async () => {
      if (!selectedProduct) return;

      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/seller/${selectedProduct.seller_id}`,
          {
            headers: {
              Accept: 'application/json',
            },
          }
        );

        const data = await res.json();
        setSeller(data);
      } catch {
        setSeller(null);
      }
    };

    fetchSeller();
  }, [selectedProduct]);


  /* ================= FILTER ================= */
  const filteredBooks = products.filter(b => {
    const matchSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchCategory =
      activeCategory === 'Semua' || b.category === activeCategory;

    return matchSearch && matchCategory;
  });

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">

      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">

            <h1 className="text-2xl font-bold text-indigo-700">
              SEKAINO
            </h1>

            <div className="hidden md:flex gap-8 text-sm font-medium">
              <Link to="/buyer" className="text-indigo-600">
                Store
              </Link>
              <Link to="/buyer/transactions" className="text-slate-600 hover:text-indigo-600 transition">
                History
              </Link>
            </div>

            <div className="flex items-center gap-6 text-sm">

              <Link to="/buyer/profile">👤</Link>

              <Link to="/buyer/cart" className="relative">
                🛒
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                onClick={onLogout}
                className="text-slate-600 hover:text-red-500 transition"
              >
                Logout
              </button>

            </div>
          </div>
        </div>
      </nav>

      {/* ================= MAIN LAYOUT ================= */}
      <div className="max-w-7xl mx-auto px-6 py-10 flex gap-10">

        {/* ================= SIDEBAR ================= */}
        <aside className="hidden lg:block w-64 space-y-6">

          {/* SEARCH BOX */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border">
            <input
              placeholder="Cari buku..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* FILTER MOCKUP */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border space-y-3">
            <h3 className="font-semibold text-slate-700">Kategori</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="hover:text-indigo-600 cursor-pointer">Semua</li>
              <li className="hover:text-indigo-600 cursor-pointer">Novel</li>
              <li className="hover:text-indigo-600 cursor-pointer">Komik</li>
              <li className="hover:text-indigo-600 cursor-pointer">Teknologi</li>
            </ul>
          </div>

        </aside>

        {/* ================= CONTENT AREA ================= */}
        <div className="flex-1 space-y-10">

          {/* PROMO BANNER SMALL */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl p-10 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">
                Diskon Hingga 50%
              </h2>
              <p className="text-white/80 mt-2">
                Promo terbatas minggu ini
              </p>
            </div>
            <span className="text-6xl opacity-20">📚</span>
          </div>

          {/* PRODUCT GRID */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredBooks.map(book => {
              const finalPrice = getFinalPrice(book.price, book.discount_percent);

              return (
                <div
                  key={book.id}
                  onClick={() => setSelectedProduct(book)}
                  className="bg-white rounded-2xl border shadow-sm overflow-hidden cursor-pointer transition hover:shadow-xl"
                >
                  <div className="aspect-[3/4] bg-slate-100 overflow-hidden">
                    <img
                      src={`http://127.0.0.1:8000/storage/${book.image}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4 space-y-1">
                    <p className="text-xs font-semibold text-indigo-600 uppercase">
                      {book.category}
                    </p>

                    <h3 className="text-sm font-semibold line-clamp-2">
                      {book.name}
                    </h3>

                    {book.discount_percent > 0 && (
                      <p className="text-xs line-through text-slate-400">
                        Rp {book.price.toLocaleString()}
                      </p>
                    )}

                    <p className="font-bold text-indigo-700 text-sm">
                      Rp {finalPrice.toLocaleString()}
                    </p>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        addToCart(book);
                      }}
                      className="mt-3 w-full py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
                    >
                      + Keranjang
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* ================= MODAL ================= */}
      {selectedProduct && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-xl p-8 space-y-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <img
              src={`http://127.0.0.1:8000/storage/${selectedProduct.image}`}
              className="w-full h-72 object-cover rounded-2xl"
            />

            <h2 className="text-xl font-bold">
              {selectedProduct.name}
            </h2>

            <p className="font-bold text-indigo-700">
              Rp {getFinalPrice(
                selectedProduct.price,
                selectedProduct.discount_percent
              ).toLocaleString()}
            </p>

            <p className="text-sm text-slate-600">
              {selectedProduct.description || "-"}
            </p>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => addToCart(selectedProduct)}
                disabled={selectedProduct.stock <= 0}
              >
                + Keranjang
              </Button>
              <Button onClick={() => setSelectedProduct(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default BuyerHome;
