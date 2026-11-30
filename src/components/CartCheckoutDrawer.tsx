import React, { useMemo, useState } from 'react';
import {
  EGYPT_GOVERNORATES,
  EGYPT_PAYMENT_METHODS,
  formatEgp,
  FREE_SHIPPING_THRESHOLD_EGP,
  PaymentMethodId,
  StoreProduct,
} from '../data/catalog';
import { ProductVisual } from './SleeveArtwork';

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: Array<{ id: string; nameAr: string; priceEgp: number; quantity: number }>;
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  paymentFeeEgp: number;
  totalEgp: number;
  governorateNameAr: string;
  etaAr: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentNameAr: string;
  paymentReference?: string;
  fawryCode?: string;
}

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  initialTab?: 'cart' | 'orders';
  items: CartItem[];
  orders: OrderRecord[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderComplete: (order: OrderRecord) => void;
  onNotify: (msg: string) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  initialTab = 'cart',
  items,
  orders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderComplete,
  onNotify,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success' | 'orders'>(
    initialTab
  );
  const [governorateId, setGovernorateId] = useState(EGYPT_GOVERNORATES[0].id);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Checkout customer fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Payment method fields
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instapayRef, setInstapayRef] = useState('');
  const [walletProvider, setWalletProvider] = useState('فودافون كاش');
  const [walletNumber, setWalletNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Sync step when drawer opens on a specific tab
  React.useEffect(() => {
    if (isOpen) {
      setStep(initialTab);
      setFormError('');
    }
  }, [initialTab, isOpen]);

  const governorate = useMemo(
    () =>
      EGYPT_GOVERNORATES.find((g) => g.id === governorateId) ||
      EGYPT_GOVERNORATES[0],
    [governorateId]
  );

  const paymentInfo = useMemo(
    () =>
      EGYPT_PAYMENT_METHODS.find((m) => m.id === paymentMethod) ||
      EGYPT_PAYMENT_METHODS[0],
    [paymentMethod]
  );

  const subtotalEgp = useMemo(
    () => items.reduce((sum, item) => sum + item.product.priceEgp * item.quantity, 0),
    [items]
  );

  const discountEgp = appliedPromo === 'VINYL10' ? Math.round(subtotalEgp * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotalEgp - discountEgp);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD_EGP - afterDiscount);
  const shippingEgp =
    items.length === 0
      ? 0
      : afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP
      ? 0
      : governorate.shippingEgp;
  const paymentFeeEgp = items.length === 0 ? 0 : paymentInfo.feeEgp;
  const totalEgp = afterDiscount + shippingEgp + paymentFeeEgp;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'VINYL10') {
      setAppliedPromo('VINYL10');
      setPromoError('');
      onNotify('تم تفعيل كود الخصم VINYL10 بنجاح (خصم ١٠٪)');
    } else {
      setPromoError('كود غير صحيح — جرّب VINYL10 لخصم ١٠٪');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم بالكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى إدخال عنوان التوصيل بالتفصيل (الحي، الشارع، رقم العمارة).');
      return;
    }

    if (paymentMethod === 'instapay' && instapayRef.trim().length < 4) {
      setFormError('يرجى إدخال رقم مرجع التحويل أو اسم حساب إنستا باي للتأكيد.');
      return;
    }

    if (paymentMethod === 'wallet') {
      const cleanWallet = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setFormError('يرجى إدخال رقم المحفظة الإلكترونية الصحيح المكون من ١١ رقماً.');
        return;
      }
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardHolder.trim().length < 3 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setFormError('يرجى التحقق من اكتمال بيانات بطاقة ميزة أو البطاقة البنكية.');
        return;
      }
    }

    const orderNum = `EG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fawryCode =
      paymentMethod === 'fawry'
        ? `789${Math.floor(1000000 + Math.random() * 8999999)}`
        : undefined;

    const paymentRef =
      paymentMethod === 'instapay'
        ? `InstaPay · ${instapayRef.trim()}`
        : paymentMethod === 'wallet'
        ? `${walletProvider} · ${walletNumber.trim()}`
        : paymentMethod === 'card'
        ? `بطاقة تنتهي بـ ${cardNumber.replace(/\D/g, '').slice(-4)}`
        : undefined;

    const newOrder: OrderRecord = {
      id: orderNum,
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      items: items.map((i) => ({
        id: i.product.id,
        nameAr: i.product.nameAr,
        priceEgp: i.product.priceEgp,
        quantity: i.quantity,
      })),
      subtotalEgp,
      discountEgp,
      shippingEgp,
      paymentFeeEgp,
      totalEgp,
      governorateNameAr: governorate.nameAr,
      etaAr: governorate.etaAr,
      customerName: customerName.trim(),
      phone: cleanPhone,
      address: `${address.trim()}${notes.trim() ? ` — ${notes.trim()}` : ''}`,
      paymentMethod,
      paymentNameAr: paymentInfo.nameAr,
      paymentReference: paymentRef,
      fawryCode,
    };

    setConfirmedOrder(newOrder);
    onOrderComplete(newOrder);
    setAppliedPromo(null);
    setPromoInput('');
    setStep('success');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وإتمام الطلب"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[490px] bg-white h-full flex flex-col shadow-2xl border-r border-black/10"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-black/8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-ruqaa text-2xl font-bold text-[#17181c]">
              {step === 'cart' && 'سلة المشتريات'}
              {step === 'checkout' && 'إتمام الطلب والدفع'}
              {step === 'success' && 'تم تأكيد طلبك'}
              {step === 'orders' && 'سجل طلباتي'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {step !== 'orders' && orders.length > 0 && (
              <button
                type="button"
                onClick={() => setStep('orders')}
                className="text-xs font-bold text-[#17181c]/65 hover:text-[#17181c] px-2.5 py-1.5 rounded-md hover:bg-black/5 cursor-pointer"
              >
                طلباتي ({orders.length})
              </button>
            )}
            {step === 'orders' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-bold text-[#17181c]/65 hover:text-[#17181c] px-2.5 py-1.5 rounded-md hover:bg-black/5 cursor-pointer"
              >
                العودة للسلة
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق السلة"
              className="w-9 h-9 rounded-full hover:bg-black/5 flex items-center justify-center text-[#17181c]/70 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Free shipping indicator */}
              {items.length > 0 && (
                <div className="bg-[#f6f6f8] rounded-xl p-3.5 border border-black/6">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-[#17181c]">
                      {freeShippingRemaining === 0
                        ? 'مبروك! طلبك مؤهل للشحن المجاني داخل مصر'
                        : `أضف بقيمة ${formatEgp(freeShippingRemaining)} للحصول على شحن مجاني`}
                    </span>
                    <span className="font-mono-code text-[#17181c]/60">
                      {Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100))}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-black/8 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100
                        )}%`,
                      }}
                      className="h-full bg-[#17181c] transition-all duration-300"
                    />
                  </div>
                </div>
              )}

              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-ruqaa text-2xl text-[#17181c] mb-2">
                    السلة فارغة حالياً
                  </p>
                  <p className="text-sm text-[#17181c]/55 mb-6">
                    اسحب أسطوانة من الجدار أو تصفح متجر الفينيل والمشغلات لإضافتها هنا.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 bg-[#17181c] text-white text-sm font-bold rounded-lg hover:bg-[#2a2c35] transition-colors cursor-pointer"
                  >
                    العودة للتصفح
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-black/7">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="py-4 flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#f1f1f4] shrink-0 border border-black/6">
                        <ProductVisual product={product} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#17181c] truncate">
                          {product.nameAr}
                        </p>
                        <p className="text-xs text-[#17181c]/55 truncate">
                          {product.brandAr}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#17181c] tabular-nums">
                            {formatEgp(product.priceEgp * quantity)}
                          </span>
                          <div className="flex items-center gap-2">
                            <div className="inline-flex items-center border border-black/12 rounded-md overflow-hidden h-7">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(product.id, -1)}
                                aria-label="تقليل"
                                className="w-7 h-full hover:bg-black/5 text-xs font-bold cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-7 text-center text-xs font-bold tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(product.id, 1)}
                                aria-label="زيادة"
                                className="w-7 h-full hover:bg-black/5 text-xs font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label="حذف المنتج"
                              className="text-xs text-[#17181c]/45 hover:text-[#b91c1c] px-1 cursor-pointer"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Promo Code */}
              {items.length > 0 && (
                <div className="pt-2">
                  <label className="block text-xs font-bold text-[#17181c]/70 mb-1.5">
                    كود خصم (جرّب VINYL10)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="أدخل كود الخصم"
                      className="flex-1 h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-4 h-10 bg-white border border-black/15 hover:bg-[#17181c] hover:text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      تطبيق
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-xs text-[#b91c1c] mt-1">{promoError}</p>
                  )}
                  {appliedPromo && (
                    <p className="text-xs text-[#1e6b45] font-bold mt-1">
                      تم تطبيق خصم ١٠٪ ({formatEgp(discountEgp)})
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-black/8 bg-[#fafafb] space-y-3 shrink-0">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#17181c]/70">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums font-medium">{formatEgp(subtotalEgp)}</span>
                  </div>
                  {discountEgp > 0 && (
                    <div className="flex justify-between text-[#1e6b45]">
                      <span>خصم VINYL10</span>
                      <span className="tabular-nums font-bold">−{formatEgp(discountEgp)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#17181c]/70">
                    <span>الشحن ({governorate.nameAr})</span>
                    <span className="tabular-nums font-medium">
                      {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#17181c] pt-2 border-t border-black/8">
                    <span>الإجمالي التقديري</span>
                    <span className="tabular-nums">{formatEgp(afterDiscount + shippingEgp)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 bg-[#17181c] hover:bg-[#2a2c35] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer"
                >
                  المتابعة للشحن وخيارات الدفع المصرية
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT & LOCAL EGYPTIAN PAYMENT */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-bold text-[#17181c]/60 hover:text-[#17181c] cursor-pointer"
              >
                → الرجوع لتعديل السلة
              </button>

              {/* Shipping Info */}
              <div className="space-y-3.5">
                <h3 className="font-ruqaa text-xl font-bold text-[#17181c]">
                  ١. بيانات التوصيل داخل مصر
                </h3>

                <div>
                  <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمود"
                    className="w-full h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                      رقم الموبايل المصري
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm text-right font-mono-code focus:outline-none focus:border-[#17181c]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                      المحافظة
                    </label>
                    <select
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="w-full h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nameAr} ({afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP ? 'شحن مجاني' : formatEgp(g.shippingEgp)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                    العنوان بالتفصيل
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الزمالك، شارع ٢٦ يوليو، عمارة ١٤، الدور الثالث"
                    className="w-full h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                    ملاحظات للمندوب (اختياري)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="توصيل مساءً بعد الساعة ٥"
                    className="w-full h-10 px-3 bg-[#f6f6f8] border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                  />
                </div>
              </div>

              {/* Egyptian Local Payment Methods */}
              <div className="space-y-3">
                <h3 className="font-ruqaa text-xl font-bold text-[#17181c]">
                  ٢. اختر وسيلة الدفع بالجنيه المصري
                </h3>

                <div className="space-y-2">
                  {EGYPT_PAYMENT_METHODS.map((method) => {
                    const selected = paymentMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={`block p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#17181c] bg-[#f6f6f8]'
                            : 'border-black/10 bg-white hover:border-black/25'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={selected}
                            onChange={() => {
                              setPaymentMethod(method.id);
                              setFormError('');
                            }}
                            className="mt-1 accent-[#17181c]"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#17181c]">
                                {method.nameAr}
                              </span>
                              <span className="text-xs font-bold text-[#17181c]/60 whitespace-nowrap">
                                {method.feeEgp === 0 ? 'بدون رسوم' : `+${formatEgp(method.feeEgp)}`}
                              </span>
                            </div>
                            <p className="text-xs text-[#17181c]/55 mt-0.5">
                              {method.subtitleAr}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Method-Specific Input Panel */}
                <div className="p-4 bg-[#f6f6f8] rounded-xl border border-black/8 space-y-3">
                  {paymentMethod === 'instapay' && (
                    <>
                      <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-lg border border-black/8">
                        <div>
                          <p className="text-[11px] text-[#17181c]/55">عنوان الدفع الفوري (IPA)</p>
                          <p className="font-mono-code text-sm font-bold text-[#17181c]" dir="ltr">
                            vinylwall@instapay
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText('vinylwall@instapay');
                            onNotify('تم نسخ عنوان إنستا باي vinylwall@instapay');
                          }}
                          className="px-3 py-1.5 bg-[#17181c] text-white text-xs font-bold rounded-md cursor-pointer"
                        >
                          نسخ
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                          رقم مرجع التحويل أو اسم المرسل على إنستا باي
                        </label>
                        <input
                          type="text"
                          value={instapayRef}
                          onChange={(e) => setInstapayRef(e.target.value)}
                          placeholder="مثال: IPN-849201 أو اسم حسابك"
                          className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm focus:outline-none focus:border-[#17181c]"
                        />
                      </div>
                    </>
                  )}

                  {paymentMethod === 'wallet' && (
                    <>
                      <div className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-lg border border-black/8">
                        <span className="text-[#17181c]/60">رقم محفظة المتجر</span>
                        <span className="font-mono-code font-bold text-[#17181c]" dir="ltr">
                          0109-884-2210
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                            مزود المحفظة
                          </label>
                          <select
                            value={walletProvider}
                            onChange={(e) => setWalletProvider(e.target.value)}
                            className="w-full h-10 px-2.5 bg-white border border-black/10 rounded-lg text-xs font-bold"
                          >
                            <option value="فودافون كاش">فودافون كاش</option>
                            <option value="اتصالات كاش">اتصالات كاش</option>
                            <option value="أورنج كاش">أورنج كاش</option>
                            <option value="وي باي">وي باي (WE Pay)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                            رقم محفظتك
                          </label>
                          <input
                            type="tel"
                            dir="ltr"
                            value={walletNumber}
                            onChange={(e) => setWalletNumber(e.target.value)}
                            placeholder="010XXXXXXXX"
                            className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm text-right font-mono-code"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                          الاسم على البطاقة
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="AHMED MAHMOUD"
                          className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                          رقم بطاقة ميزة / فيزا / ماستركارد
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                            const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
                            setCardNumber(formatted);
                          }}
                          placeholder="5078 0300 0000 0000"
                          className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm text-right font-mono-code"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                            تاريخ الانتهاء
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="09/28"
                            className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm text-right font-mono-code"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#17181c]/75 mb-1">
                            رمز الأمان (CVV)
                          </label>
                          <input
                            type="password"
                            dir="ltr"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className="w-full h-10 px-3 bg-white border border-black/10 rounded-lg text-sm text-right font-mono-code"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'fawry' && (
                    <p className="text-xs text-[#17181c]/75 leading-relaxed">
                      بمجرد تأكيد الطلب سيصدر لك كود دفع فوري مكون من ١٠ أرقام صالح لمدة ٤٨ ساعة للسداد من أي ماكينة أو تطبيق فوري، وبعدها يتم تجهيز الشحنة فوراً.
                    </p>
                  )}

                  {paymentMethod === 'cod' && (
                    <p className="text-xs text-[#17181c]/75 leading-relaxed">
                      يمكنك معاينة التغليف الخارجي للأسطوانات قبل الدفع نقداً أو ببطاقتك البنكية مباشرة لمندوب الشحن ({governorate.etaAr}).
                    </p>
                  )}
                </div>

                {formError && (
                  <p className="text-xs font-bold text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}
              </div>
            </div>

            {/* Checkout Submit Footer */}
            <div className="p-6 border-t border-black/8 bg-[#fafafb] space-y-3 shrink-0">
              <div className="space-y-1 text-xs text-[#17181c]/70">
                <div className="flex justify-between">
                  <span>قيمة المنتجات</span>
                  <span className="tabular-nums">{formatEgp(afterDiscount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>الشحن ({governorate.nameAr} · {governorate.etaAr})</span>
                  <span className="tabular-nums">
                    {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
                  </span>
                </div>
                {paymentFeeEgp > 0 && (
                  <div className="flex justify-between">
                    <span>رسوم {paymentInfo.nameAr}</span>
                    <span className="tabular-nums">{formatEgp(paymentFeeEgp)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-[#17181c] pt-2 border-t border-black/8">
                  <span>الإجمالي المستحق</span>
                  <span className="tabular-nums">{formatEgp(totalEgp)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 bg-[#17181c] hover:bg-[#2a2c35] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer"
              >
                تأكيد الطلب الآن · {formatEgp(totalEgp)}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION RECEIPT */}
        {step === 'success' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#17181c] text-white mx-auto flex items-center justify-center text-lg">
                ✓
              </div>
              <h3 className="font-ruqaa text-3xl font-bold text-[#17181c]">
                شكراً لك يا {confirmedOrder.customerName}
              </h3>
              <p className="text-sm text-[#17181c]/65">
                تم تسجيل طلبك بنجاح وجارٍ تجهيز الأسطوانات بتغليف مضاد للصدمات.
              </p>
            </div>

            <div className="bg-[#f6f6f8] rounded-xl p-4 border border-black/8 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#17181c]/60">رقم الطلب</span>
                <span className="font-mono-code font-bold text-[#17181c]">
                  #{confirmedOrder.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#17181c]/60">طريقة الدفع</span>
                <span className="font-bold text-[#17181c]">{confirmedOrder.paymentNameAr}</span>
              </div>
              {confirmedOrder.paymentReference && (
                <div className="flex justify-between">
                  <span className="text-[#17181c]/60">مرجع الدفع</span>
                  <span className="font-mono-code text-xs text-[#17181c]">
                    {confirmedOrder.paymentReference}
                  </span>
                </div>
              )}
              {confirmedOrder.fawryCode && (
                <div className="bg-white p-3 rounded-lg border border-black/10 text-center">
                  <p className="text-xs text-[#17181c]/60">كود الدفع عبر فوري (صالح ٤٨ ساعة)</p>
                  <p className="font-mono-code text-xl font-bold tracking-widest text-[#17181c] mt-1">
                    {confirmedOrder.fawryCode}
                  </p>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#17181c]/60">التوصيل المتوقع</span>
                <span className="font-bold text-[#17181c]">
                  {confirmedOrder.governorateNameAr} · {confirmedOrder.etaAr}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-black/8 text-base font-extrabold">
                <span>الإجمالي المدفوع / المستحق</span>
                <span className="tabular-nums">{formatEgp(confirmedOrder.totalEgp)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#17181c]/65">المنتجات المطلوبة</p>
              <ul className="divide-y divide-black/7 border border-black/8 rounded-xl px-4">
                {confirmedOrder.items.map((it) => (
                  <li key={it.id} className="py-2.5 flex justify-between text-xs">
                    <span className="text-[#17181c] font-medium">
                      {it.nameAr} × {it.quantity}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('orders')}
                className="flex-1 h-11 bg-white border border-black/15 text-[#17181c] text-xs font-bold rounded-xl hover:bg-black/5 cursor-pointer"
              >
                عرض سجل طلباتي
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 bg-[#17181c] text-white text-xs font-bold rounded-xl hover:bg-[#2a2c35] cursor-pointer"
              >
                متابعة التصفح
              </button>
            </div>
          </div>
        )}

        {/* ORDERS HISTORY VIEW */}
        {step === 'orders' && (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {orders.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-ruqaa text-2xl text-[#17181c] mb-2">
                  لا توجد طلبات سابقة بعد
                </p>
                <p className="text-sm text-[#17181c]/55">
                  ستظهر هنا جميع فواتيرك وأكواد التتبع فور إتمام أول طلب.
                </p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-xl border border-black/10 bg-[#fafafb] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs font-bold text-[#17181c]">
                      #{ord.id}
                    </span>
                    <span className="text-xs font-bold text-[#1e6b45]">
                      مؤكد · قيد التجهيز
                    </span>
                  </div>
                  <p className="text-[11px] text-[#17181c]/55">
                    {ord.createdAt} · {ord.paymentNameAr}
                  </p>
                  {ord.fawryCode && (
                    <p className="text-xs font-mono-code bg-white border border-black/8 rounded px-2.5 py-1.5">
                      كود فوري: <strong>{ord.fawryCode}</strong>
                    </p>
                  )}
                  <div className="space-y-1 pt-2 border-t border-black/7">
                    {ord.items.map((it) => (
                      <div key={it.id} className="flex justify-between text-xs text-[#17181c]/80">
                        <span className="truncate pl-2">
                          {it.nameAr} × {it.quantity}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatEgp(it.priceEgp * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#17181c] pt-2 border-t border-black/7">
                    <span>الإجمالي ({ord.governorateNameAr})</span>
                    <span className="tabular-nums">{formatEgp(ord.totalEgp)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
