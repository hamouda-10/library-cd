import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CartCheckoutDrawer,
  CartItem,
  OrderRecord,
} from './components/CartCheckoutDrawer';
import { CraftsmanshipFooter } from './components/CraftsmanshipFooter';
import { RecordWall } from './components/RecordWall';
import { StoreSection } from './components/StoreSection';
import {
  ALL_STORE_PRODUCTS,
  formatEgp,
  ProductCategory,
  StoreProduct,
  VinylRecordItem,
} from './data/catalog';

const CART_STORAGE_KEY = 'dar_el_vinyl_cart_v1';
const ORDERS_STORAGE_KEY = 'dar_el_vinyl_orders_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<{ id: string; quantity: number }>;
      return parsed
        .map((entry) => {
          const prod = ALL_STORE_PRODUCTS.find((p) => p.id === entry.id);
          return prod ? { product: prod, quantity: Math.max(1, entry.quantity) } : null;
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'cart' | 'orders'>('cart');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [externalPullShelfIndex, setExternalPullShelfIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart.map((c) => ({ id: c.product.id, quantity: c.quantity })))
      );
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const addProductToCart = useCallback(
    (product: StoreProduct, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + qty }
              : item
          );
        }
        return [...prev, { product, quantity: qty }];
      });
      showToast(`تمت إضافة «${product.nameAr}» إلى السلة`);
    },
    [showToast]
  );

  const addVinylRecordToCart = useCallback(
    (record: VinylRecordItem) => {
      const product = ALL_STORE_PRODUCTS.find((p) => p.id === record.id);
      if (product) {
        addProductToCart(product, 1);
      }
    },
    [addProductToCart]
  );

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleOrderComplete = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handlePullOnWall = useCallback(
    (shelfIndex: number) => {
      setExternalPullShelfIndex(shelfIndex);
      scrollToSection('record-wall');
    },
    [scrollToSection]
  );

  const handleOpenStoreCategory = useCallback(
    (cat: ProductCategory | 'all') => {
      setActiveCategory(cat);
      scrollToSection('vinyl-store');
    },
    [scrollToSection]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotalEgp = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.priceEgp * item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-[#f6f6f8] text-[#17181c] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white/92 backdrop-blur-md border-b border-black/8">
        <div className="max-w-[1380px] h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark in Professional Ruq'ah Calligraphy */}
          <a
            href="#record-wall"
            className="font-ruqaa text-2xl sm:text-[26px] font-bold text-[#17181c] whitespace-nowrap shrink-0"
          >
            دار الفينيل
          </a>

          {/* Zone 2: 4 Concise Single-Line Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#17181c]/70"
          >
            <button
              type="button"
              onClick={() => scrollToSection('record-wall')}
              className="hover:text-[#17181c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              جدار الأسطوانات
            </button>
            <button
              type="button"
              onClick={() => handleOpenStoreCategory('all')}
              className="hover:text-[#17181c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              متجر الفينيل
            </button>
            <button
              type="button"
              onClick={() => handleOpenStoreCategory('turntables')}
              className="hover:text-[#17181c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              المشغلات والملحقات
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerTab('orders');
                setDrawerOpen(true);
              }}
              className="hover:text-[#17181c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              طلباتي
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button (Shopping Cart) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setDrawerTab('cart');
                setDrawerOpen(true);
              }}
              aria-label="فتح سلة المشتريات"
              className="px-4 py-2 bg-[#17181c] hover:bg-[#2a2c35] text-white text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span>السلة</span>
              <span className="font-mono-code text-xs opacity-90 tabular-nums">
                ({cartCount})
              </span>
              {cartTotalEgp > 0 && (
                <span className="hidden sm:inline text-xs font-medium opacity-80 border-r border-white/25 pr-2.5 tabular-nums">
                  {formatEgp(cartTotalEgp)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Full-Viewport Interactive Living-Room Record Wall */}
        <RecordWall
          onAddToCart={addVinylRecordToCart}
          externalPullShelfIndex={externalPullShelfIndex}
          onExternalPullHandled={() => setExternalPullShelfIndex(null)}
          onScrollToStore={() => scrollToSection('vinyl-store')}
        />

        {/* 2. Complete Egyptian Vinyl & Audio Storefront */}
        <StoreSection
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onAddToCart={addProductToCart}
          onPullOnWall={handlePullOnWall}
        />

        {/* 3. Craftsmanship, Egyptian Shipping & Footer */}
        <CraftsmanshipFooter
          onOpenStoreCategory={(cat) => handleOpenStoreCategory(cat)}
          onScrollToWall={() => scrollToSection('record-wall')}
        />
      </main>

      {/* Slide-Over Cart & Egyptian Multi-Payment Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={drawerOpen}
        initialTab={drawerTab}
        items={cart}
        orders={orders}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderComplete={handleOrderComplete}
        onNotify={showToast}
      />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 bg-[#17181c] text-white px-4 py-3 rounded-xl shadow-xl text-xs sm:text-sm font-bold flex items-center gap-3 border border-white/10"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setDrawerTab('cart');
              setDrawerOpen(true);
              setToast(null);
            }}
            className="text-xs underline underline-offset-4 opacity-85 hover:opacity-100 cursor-pointer whitespace-nowrap"
          >
            عرض السلة
          </button>
        </div>
      )}
    </div>
  );
}
