import React from 'react';

interface CraftsmanshipFooterProps {
  onOpenStoreCategory: (cat: 'illustrated' | 'turntables' | 'accessories') => void;
  onScrollToWall: () => void;
}

export const CraftsmanshipFooter: React.FC<CraftsmanshipFooterProps> = ({
  onOpenStoreCategory,
  onScrollToWall,
}) => {
  return (
    <>
      {/* Editorial Craftsmanship & Egyptian Shipping Guarantee Section */}
      <section
        id="about-house"
        aria-label="عن دار الفينيل وضمان الشحن في مصر"
        className="border-t border-black/8 bg-white"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs text-[#17181c]/52 mb-2">
              فحص يدوي للأسطوانات · تغليف آمن · دفع مرن بالجنيه المصري
            </p>
            <h2 className="font-ruqaa text-3xl sm:text-4xl font-bold text-[#17181c]">
              عناية أرشيفية من الرف حتى باب منزلك
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            <div className="space-y-2.5">
              <p className="font-mono-code text-xs text-[#17181c]/45">01.</p>
              <h3 className="font-ruqaa text-2xl font-bold text-[#17181c]">
                تقييم دقيق لكل أسطوانة
              </h3>
              <p className="text-sm text-[#17181c]/68 leading-relaxed">
                تخضع كل أسطوانة فينيل لفحص بصري وصوتي دقيق وفق معيار التقييم العالمي (M / NM / VG+) مع تنظيف بالموجات الصوتية وحفظ داخل غلاف مضاد للكهرباء الساكنة.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono-code text-xs text-[#17181c]/45">02.</p>
              <h3 className="font-ruqaa text-2xl font-bold text-[#17181c]">
                شحن مؤمّن لجميع محافظات مصر
              </h3>
              <p className="text-sm text-[#17181c]/68 leading-relaxed">
                نستخدم صناديق كرتونية مزدوجة ومبطنة خصيصاً لحماية زوايا الألبومات أثناء الشحن. التوصيل خلال ٢٤ ساعة في القاهرة والجيزة، وشحن مجاني لكل طلب فوق ٣٬٥٠٠ ج.م.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono-code text-xs text-[#17181c]/45">03.</p>
              <h3 className="font-ruqaa text-2xl font-bold text-[#17181c]">
                خيارات دفع مصرية متنوعة
              </h3>
              <p className="text-sm text-[#17181c]/68 leading-relaxed">
                ادفع بالطريقة الأنسب لك بالجنيه المصري عبر إنستا باي، فودافون كاش وباقي المحافظ الإلكترونية، بطاقات ميزة وفيزا وماستركارد، فوري باي، أو الدفع عند الاستلام.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-black/8 bg-[#f6f6f8]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-ruqaa text-2xl font-bold text-[#17181c]">
              دار الفينيل
            </p>
            <p className="text-xs text-[#17181c]/55 mt-1">
              الزمالك، القاهرة — جمهورية مصر العربية · جميع الأسعار شاملة الضريبة بالجنيه المصري
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#17181c]/70">
            <button
              type="button"
              onClick={onScrollToWall}
              className="hover:text-[#17181c] cursor-pointer"
            >
              جدار الأسطوانات
            </button>
            <button
              type="button"
              onClick={() => onOpenStoreCategory('illustrated')}
              className="hover:text-[#17181c] cursor-pointer"
            >
              الأسطوانات المصورة
            </button>
            <button
              type="button"
              onClick={() => onOpenStoreCategory('turntables')}
              className="hover:text-[#17181c] cursor-pointer"
            >
              مشغلات الفينيل
            </button>
            <button
              type="button"
              onClick={() => onOpenStoreCategory('accessories')}
              className="hover:text-[#17181c] cursor-pointer"
            >
              مستلزمات العناية
            </button>
          </div>
        </div>

        <div className="border-t border-black/6">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#17181c]/50">
            <p>© ٢٠٢٦ دار الفينيل — جميع الحقوق محفوظة.</p>
            <p>
              وسائل الدفع المقبولة: إنستا باي · فودافون كاش · ميزة · فيزا · فوري · الدفع عند الاستلام
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};
