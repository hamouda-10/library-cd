import React, { useMemo, useState } from 'react';
import {
  ALL_STORE_PRODUCTS,
  formatEgp,
  ProductCategory,
  StoreProduct,
} from '../data/catalog';
import { vinylAudio } from '../utils/audioEngine';
import { ProductVisual } from './SleeveArtwork';

interface StoreSectionProps {
  activeCategory: ProductCategory | 'all';
  onCategoryChange: (cat: ProductCategory | 'all') => void;
  onAddToCart: (product: StoreProduct, qty?: number) => void;
  onPullOnWall: (shelfIndex: number) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const CATEGORIES: Array<{ id: ProductCategory | 'all'; labelAr: string }> = [
  { id: 'all', labelAr: 'الكل' },
  { id: 'illustrated', labelAr: 'أسطوانات مصورة' },
  { id: 'collector', labelAr: 'إصدارات كلاسيكية نادرة' },
  { id: 'turntables', labelAr: 'مشغلات فينيل' },
  { id: 'speakers', labelAr: 'سماعات ومضخمات' },
  { id: 'accessories', labelAr: 'العناية والملحقات' },
];

export const StoreSection: React.FC<StoreSectionProps> = ({
  activeCategory,
  onCategoryChange,
  onAddToCart,
  onPullOnWall,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [previewPlayingId, setPreviewPlayingId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [visibleCount, setVisibleCount] = useState(12);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = ALL_STORE_PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.nameAr.toLowerCase().includes(q) ||
        p.subtitleEn.toLowerCase().includes(q) ||
        p.brandAr.toLowerCase().includes(q) ||
        p.descriptionAr.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => (b.year || 2026) - (a.year || 2026));
    }

    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const toggleAudioPreview = (product: StoreProduct) => {
    if (previewPlayingId === product.id) {
      vinylAudio.stop();
      setPreviewPlayingId(null);
      return;
    }
    const seed =
      product.shelfIndex !== undefined
        ? product.shelfIndex
        : product.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 44;
    vinylAudio.start(seed);
    setPreviewPlayingId(product.id);
  };

  const openQuickView = (product: StoreProduct) => {
    setSelectedProduct(product);
    setModalQty(1);
  };

  return (
    <section
      id="vinyl-store"
      aria-label="متجر دار الفينيل"
      className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-20"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-black/8">
        <div>
          <p className="text-xs text-[#17181c]/55 mb-2">
            أسطوانات فينيل أصلية · مشغلات صوتية · ملحقات العناية · أسعار بالجنيه المصري
          </p>
          <h1 className="font-ruqaa text-4xl sm:text-5xl font-bold text-[#17181c] tracking-tight">
            مجموعة دار الفينيل الكاملة
          </h1>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-[260px]">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(12);
              }}
              placeholder="ابحث عن ألبوم، فنان، أو مشغل..."
              aria-label="ابحث في المتجر"
              className="w-full h-11 pr-10 pl-4 bg-white border border-black/10 rounded-lg text-sm text-[#17181c] placeholder:text-[#17181c]/40 focus:outline-none focus:border-[#17181c]"
            />
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#17181c]/45 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="ترتيب المنتجات"
            className="h-11 px-4 bg-white border border-black/10 rounded-lg text-sm text-[#17181c] focus:outline-none focus:border-[#17181c] cursor-pointer"
          >
            <option value="featured">الأكثر تميزاً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
            <option value="newest">الأحدث إصداراً</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4 py-6">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full"
          role="tablist"
          aria-label="أقسام المتجر"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onCategoryChange(cat.id);
                  setVisibleCount(12);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#17181c] text-white'
                    : 'bg-white text-[#17181c]/70 hover:text-[#17181c] border border-black/8'
                }`}
              >
                {cat.labelAr}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#17181c]/55 tabular-nums whitespace-nowrap">
          عرض {displayedProducts.length} من أصل {filteredProducts.length} منتج
        </p>
      </div>

      {/* Product Grid */}
      {displayedProducts.length === 0 ? (
        <div className="bg-white border border-black/8 rounded-xl py-16 px-6 text-center">
          <p className="font-ruqaa text-2xl text-[#17181c] mb-2">
            لا توجد منتجات مطابقة لبحثك
          </p>
          <p className="text-sm text-[#17181c]/55 mb-5">
            جرّب البحث بكلمة أخرى أو تصفح جميع الأقسام المتاحة.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onCategoryChange('all');
            }}
            className="px-5 py-2.5 bg-[#17181c] text-white text-sm font-bold rounded-lg hover:bg-[#2a2c35] transition-colors cursor-pointer"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedProducts.map((product) => {
            const isVinyl =
              product.category === 'illustrated' || product.category === 'collector';
            const isPreviewing = previewPlayingId === product.id;

            return (
              <article
                key={product.id}
                className="group bg-white border border-black/7 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-22px_rgba(23,24,28,0.22)]"
              >
                {/* 1:1 Product Visual */}
                <div className="relative aspect-square bg-[#f1f1f4] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    aria-label={`عرض تفاصيل ${product.nameAr}`}
                    className="w-full h-full block cursor-pointer"
                  >
                    <ProductVisual
                      product={product}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Quick interactive audio preview / wall pull controls */}
                  {isVinyl && (
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAudioPreview(product)}
                        aria-label={
                          isPreviewing
                            ? `إيقاف معاينة ${product.nameAr}`
                            : `معاينة صوتية ${product.nameAr}`
                        }
                        className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold backdrop-blur-md transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                          isPreviewing
                            ? 'bg-[#17181c] text-white'
                            : 'bg-white/88 text-[#17181c] hover:bg-white'
                        }`}
                      >
                        {isPreviewing ? (
                          <>
                            <span className="inline-block w-2 h-2 bg-white rounded-[1px]" />
                            <span>إيقاف المعاينة</span>
                          </>
                        ) : (
                          <>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            <span>استمع</span>
                          </>
                        )}
                      </button>

                      {product.shelfIndex !== undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            if (previewPlayingId) {
                              vinylAudio.stop();
                              setPreviewPlayingId(null);
                            }
                            onPullOnWall(product.shelfIndex!);
                          }}
                          className="px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-white/88 hover:bg-white text-[#17181c] backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          اسحب على الجدار
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Details */}
                <div className="p-4 flex flex-col flex-1">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center gap-1.5 text-[11.5px] text-[#17181c]/52 mb-1 truncate">
                    <span className="truncate">{product.brandAr}</span>
                    {product.grade && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-code">{product.grade}</span>
                      </>
                    )}
                    {product.year && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-code">{product.year}</span>
                      </>
                    )}
                    {product.badgeAr && !product.grade && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#8a6523] font-medium">{product.badgeAr}</span>
                      </>
                    )}
                  </div>

                  {/* Product Title */}
                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    className="text-right cursor-pointer"
                  >
                    <h3 className="text-[15.5px] font-bold text-[#17181c] leading-snug line-clamp-2 hover:underline underline-offset-4">
                      {product.nameAr}
                    </h3>
                  </button>

                  <p className="text-xs text-[#17181c]/55 mt-1.5 line-clamp-2 leading-relaxed">
                    {product.descriptionAr}
                  </p>

                  {/* Price & Action Baseline */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-black/6">
                    <div className="flex flex-col">
                      <span className="text-[16px] font-extrabold text-[#17181c] tabular-nums">
                        {formatEgp(product.priceEgp)}
                      </span>
                      {product.oldPriceEgp && (
                        <span className="text-[11px] text-[#17181c]/40 line-through tabular-nums">
                          {formatEgp(product.oldPriceEgp)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart(product, 1)}
                      className="px-3.5 py-2 bg-[#17181c] hover:bg-[#2c2e38] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      أضف للسلة
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Load More Button */}
      {hasMore && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="px-6 py-3 bg-white hover:bg-[#17181c] hover:text-white text-[#17181c] border border-black/15 rounded-lg text-sm font-bold transition-colors cursor-pointer"
          >
            عرض المزيد ({filteredProducts.length - displayedProducts.length} منتج إضافي)
          </button>
        </div>
      )}

      {/* Product Detail Quick View Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.nameAr}
          onClick={() => setSelectedProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-black/10 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
          >
            {/* Left/Top Visual */}
            <div className="bg-[#f1f1f4] aspect-square md:aspect-auto relative">
              <ProductVisual product={selectedProduct} />
            </div>

            {/* Right/Bottom Contiguous Purchase Module */}
            <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-[#17181c]/55">
                    {selectedProduct.brandAr}
                    {selectedProduct.grade ? ` · الحالة ${selectedProduct.grade}` : ''}
                    {selectedProduct.year ? ` · ${selectedProduct.year}` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="إغلاق"
                    className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#17181c]/70 cursor-pointer shrink-0"
                  >
                    ✕
                  </button>
                </div>

                <h2 className="font-ruqaa text-3xl font-bold text-[#17181c] mt-2 leading-snug">
                  {selectedProduct.nameAr}
                </h2>
                <p className="font-latin text-xs text-[#17181c]/50 mt-1">
                  {selectedProduct.subtitleEn}
                </p>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-2xl font-extrabold text-[#17181c] tabular-nums">
                    {formatEgp(selectedProduct.priceEgp)}
                  </span>
                  {selectedProduct.oldPriceEgp && (
                    <span className="text-sm text-[#17181c]/40 line-through tabular-nums">
                      {formatEgp(selectedProduct.oldPriceEgp)}
                    </span>
                  )}
                  <span className="text-xs text-[#1e6b45] font-bold">متوفر للشحن الفوري</span>
                </div>

                <p className="mt-4 text-sm text-[#17181c]/75 leading-relaxed">
                  {selectedProduct.descriptionAr}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-black/8 pt-4">
                  {selectedProduct.specsAr.map((spec) => (
                    <li key={spec} className="text-xs text-[#17181c]/70 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#17181c]/40 shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quantity & Purchase Actions */}
              <div className="space-y-3 pt-4 border-t border-black/8">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-black/15 rounded-lg overflow-hidden h-11">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="تقليل الكمية"
                      className="w-10 h-full hover:bg-black/5 text-base font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-bold tabular-nums">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.min(10, q + 1))}
                      aria-label="زيادة الكمية"
                      className="w-10 h-full hover:bg-black/5 text-base font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(selectedProduct, modalQty);
                      setSelectedProduct(null);
                    }}
                    className="flex-1 h-11 bg-[#17181c] hover:bg-[#2b2d37] text-white text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    أضف للسلة · {formatEgp(selectedProduct.priceEgp * modalQty)}
                  </button>
                </div>

                {selectedProduct.shelfIndex !== undefined && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = selectedProduct.shelfIndex!;
                      setSelectedProduct(null);
                      onPullOnWall(idx);
                    }}
                    className="w-full h-10 bg-[#f6f6f8] hover:bg-[#ececf0] text-[#17181c] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    اسحب هذه الأسطوانة وشغّلها على جدار الغرفة
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
