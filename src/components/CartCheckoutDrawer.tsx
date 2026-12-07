import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  EGYPT_GOVERNORATES,
  EGYPT_PAYMENT_METHODS,
  formatEgp,
  FREE_SHIPPING_THRESHOLD_EGP,
  PackOption,
  PaymentMethodId,
  Product,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

export interface CartItem {
  key: string;
  product: Product;
  pack: PackOption;
  quantity: number;
}

interface CartCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

interface ConfirmedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  eta: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  referenceCode?: string;
  valuMonths?: number;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Checkout customer fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState(EGYPT_GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instapayHandle, setInstapayHandle] = useState('');
  const [walletProvider, setWalletProvider] = useState('فودافون كاش');
  const [walletPhone, setWalletPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [valuMonths, setValuMonths] = useState<3 | 6 | 12>(6);
  const [valuPhone, setValuPhone] = useState('');
  const [codPreference, setCodPreference] = useState<'cash' | 'pos'>('cash');

  const [formError, setFormError] = useState('');
  const [copiedText, setCopiedText] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.pack.priceEgp * item.quantity,
    0,
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);

  const selectedGov =
    EGYPT_GOVERNORATES.find((g) => g.id === governorateId) ||
    EGYPT_GOVERNORATES[0];
  const freeShippingUnlocked = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP;
  const shippingFee =
    items.length === 0 || freeShippingUnlocked ? 0 : selectedGov.shippingFee;
  const codFee =
    step !== 'cart' && paymentMethod === 'cod' && afterDiscount < 1000 ? 20 : 0;
  const grandTotal = afterDiscount + shippingFee + codFee;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_EGP - afterDiscount,
  );
  const freeShippingProgress = Math.min(
    100,
    (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100,
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'NOCTURNE10' || code === 'CAIRO10' || code === 'NIGHT10') {
      setPromoApplied(code);
      setPromoError('');
    } else {
      setPromoError('كود غير صالح. جرّب NOCTURNE10 للحصول على خصم ١٠٪');
    }
  };

  const handleCopy = (val: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => undefined);
    }
    setCopiedText(val);
    window.setTimeout(() => setCopiedText(''), 1800);
  };

  const formatCardDisplay = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const detectCardNetwork = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('5078')) return 'ميزة (Meeza)';
    if (digits.startsWith('4')) return 'Visa';
    if (digits.startsWith('5') || digits.startsWith('2')) return 'Mastercard';
    return 'ميزة / Visa / Mastercard';
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (fullName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم بالكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقماً (مثال: 01012345678).');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى كتابة العنوان بالتفصيل (المنطقة، الشارع، رقم العمارة).');
      return;
    }

    if (paymentMethod === 'wallet') {
      const wPhone = (walletPhone || cleanPhone).replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(wPhone)) {
        setFormError('يرجى إدخال رقم محفظة إلكترونية صحيح.');
        return;
      }
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setFormError('يرجى إدخال رقم البطاقة المكوّن من ١٦ رقماً.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setFormError('يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('يرجى إدخال رمز الأمان CVV المكوّن من ٣ أرقام.');
        return;
      }
    }

    const orderNum = `NOC-${Math.floor(100000 + Math.random() * 900000)}`;
    const methodObj = EGYPT_PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;

    let refCode: string | undefined;
    if (paymentMethod === 'fawry') {
      refCode = `${Math.floor(7000000000 + Math.random() * 2999999999)}`;
    } else if (paymentMethod === 'instapay') {
      refCode = `IPA-${Math.floor(10000000 + Math.random() * 89999999)}`;
    }

    const receipt: ConfirmedOrder = {
      orderNumber: orderNum,
      createdAt: new Date().toLocaleString('ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: fullName.trim(),
      phone: cleanPhone,
      governorate: selectedGov.name,
      eta: selectedGov.eta,
      address: address.trim(),
      paymentMethod,
      paymentLabel:
        paymentMethod === 'wallet'
          ? `${walletProvider} (${walletPhone || cleanPhone})`
          : paymentMethod === 'valu'
            ? `تقسيط فاليو (${valuMonths} أشهر)`
            : paymentMethod === 'cod'
              ? `الدفع عند الاستلام (${codPreference === 'pos' ? 'ماكينة فيزا' : 'نقداً'})`
              : methodObj.name,
      referenceCode: refCode,
      valuMonths: paymentMethod === 'valu' ? valuMonths : undefined,
      items: [...items],
      subtotal,
      discount,
      shipping: shippingFee,
      codFee,
      total: grandTotal,
    };

    try {
      const saved = JSON.parse(
        localStorage.getItem('nocturne_orders_eg') || '[]',
      );
      saved.unshift(receipt);
      localStorage.setItem(
        'nocturne_orders_eg',
        JSON.stringify(saved.slice(0, 10)),
      );
    } catch {
      // ignore storage failure
    }

    setConfirmedOrder(receipt);
    onClearCart();
    setStep('confirmed');
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'instapay':
        return <Building2 className="w-4 h-4 text-[#cf9e61]" />;
      case 'wallet':
        return <Smartphone className="w-4 h-4 text-[#cf9e61]" />;
      case 'fawry':
        return <Receipt className="w-4 h-4 text-[#cf9e61]" />;
      case 'card':
        return <CreditCard className="w-4 h-4 text-[#cf9e61]" />;
      case 'valu':
        return <CalendarClock className="w-4 h-4 text-[#cf9e61]" />;
      case 'cod':
        return <Banknote className="w-4 h-4 text-[#cf9e61]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق وإتمام الطلب"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[520px] h-full bg-[#090e1a] border-r border-white/10 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 h-[72px] border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة إلى السلة"
                className="w-8 h-8 rounded-lg bg-white/6 hover:bg-white/12 flex items-center justify-center text-[#e2e8ef] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-ruqaa text-2xl font-bold text-[#f3e9de]">
              {step === 'cart'
                ? 'سلة التسوق'
                : step === 'checkout'
                  ? 'الشحن والدفع المحلي'
                  : 'تم تأكيد طلبك'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (step === 'confirmed') setStep('cart');
              onClose();
            }}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full bg-white/6 hover:bg-white/12 text-[#c4ccd7] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            {/* Free shipping bar */}
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#0d1424] border-b border-white/6 shrink-0">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="flex items-center gap-2 text-[#c4ccd7]">
                    <Truck className="w-4 h-4 text-[#cf9e61]" />
                    {freeShippingUnlocked ? (
                      <span className="text-[#e5bc88] font-medium">
                        مبروك! حصلت على شحن مجاني مبرد داخل مصر
                      </span>
                    ) : (
                      <span>
                        أضف بقيمة{' '}
                        <strong className="text-[#f3e9de] tabular-nums">
                          {formatEgp(remainingForFreeShipping)}
                        </strong>{' '}
                        للحصول على شحن مجاني
                      </span>
                    )}
                  </span>
                  <span className="text-[#8f9bad] tabular-nums">
                    {Math.round(freeShippingProgress)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#cf9e61] transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#cf9e61]" />
                  </div>
                  <h3 className="font-ruqaa text-2xl text-[#f3e9de]">
                    سلة التسوق فارغة حالياً
                  </h3>
                  <p className="text-sm text-[#9ca7b8] mt-2 max-w-xs">
                    تصفح تشكيلة قهوة نوكتورن الباردة واختر نكهاتك المفضلة بالجنيه
                    المصري.
                  </p>
                  <a
                    href="#shop"
                    onClick={onClose}
                    className="mt-6 h-11 px-6 rounded-lg bg-[#cf9e61] text-[#15100a] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#dcb079]"
                  >
                    استكشف المتجر
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 p-3.5 rounded-xl bg-[#0e1526] border border-white/8"
                    >
                      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                        <ProductVisual
                          product={item.product}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-ruqaa text-xl font-bold text-[#f3e9de] truncate">
                              {item.product.name}
                            </h3>
                            <div className="text-xs text-[#9ca7b8]">
                              {item.pack.label} · {formatEgp(item.pack.priceEgp)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`حذف ${item.product.name}`}
                            className="text-[#8f9bad] hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center h-8 rounded-md bg-[#070b14] border border-white/10">
                            <button
                              type="button"
                              aria-label="تقليل"
                              onClick={() => onUpdateQty(item.key, -1)}
                              className="w-8 h-full flex items-center justify-center text-[#c4ccd7] hover:text-white cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold text-[#f3e9de] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="زيادة"
                              onClick={() => onUpdateQty(item.key, 1)}
                              className="w-8 h-full flex items-center justify-center text-[#c4ccd7] hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#f3e9de] tabular-nums">
                            {formatEgp(item.pack.priceEgp * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Promo code form */}
                  <form
                    onSubmit={handleApplyPromo}
                    className="pt-3 border-t border-white/8"
                  >
                    <label
                      htmlFor="promo-code"
                      className="block text-xs text-[#9ca7b8] mb-2"
                    >
                      كود الخصم (جرّب <span className="text-[#cf9e61] font-mono">NOCTURNE10</span> لخصم ١٠٪)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo-code"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="أدخل كود الخصم"
                        className="flex-1 h-10 px-3.5 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-[#f3e9de] placeholder:text-[#6f7b90] focus:outline-none focus:border-[#cf9e61]"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-semibold text-[#f3e9de] whitespace-nowrap cursor-pointer"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoApplied && (
                      <p className="text-xs text-emerald-400 mt-1.5">
                        تم تطبيق كود {promoApplied} بنجاح (خصم ١٠٪)
                      </p>
                    )}
                    {promoError && (
                      <p className="text-xs text-rose-400 mt-1.5">{promoError}</p>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Cart Footer Summary */}
            {items.length > 0 && (
              <div className="px-6 py-5 bg-[#0c1221] border-t border-white/10 shrink-0 space-y-2.5">
                <div className="flex justify-between text-sm text-[#b4bfce]">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">{formatEgp(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-400">
                    <span>الخصم ({promoApplied})</span>
                    <span className="tabular-nums">− {formatEgp(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-[#b4bfce]">
                  <span>الشحن التقديري</span>
                  <span className="tabular-nums">
                    {freeShippingUnlocked ? 'مجاني' : formatEgp(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#f3e9de] pt-2.5 border-t border-white/8">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">{formatEgp(grandTotal)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 mt-3 rounded-lg bg-[#cf9e61] hover:bg-[#dcb079] text-[#15100a] text-sm font-bold transition-colors cursor-pointer"
                >
                  متابعة الشحن والدفع · {formatEgp(grandTotal)}
                </button>
                <p className="text-[11.5px] text-center text-[#8f9bad]">
                  ندعم إنستا باي · فودافون كاش · فوري · ميزة · فيزا · فاليو · الدفع عند الاستلام
                </p>
              </div>
            )}
          </>
        )}

        {/* STEP 2: EGYPT CHECKOUT & LOCAL PAYMENT METHODS */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            className="flex-1 flex flex-col min-h-0"
          >
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Customer & Shipping Section */}
              <div className="space-y-3.5">
                <h3 className="text-sm font-semibold text-[#cf9e61]">
                  ١. بيانات المستلم والعنوان في مصر
                </h3>

                <div>
                  <label className="block text-xs text-[#b4bfce] mb-1.5">
                    الاسم بالكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: أحمد محمود حسن"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-[#f3e9de] placeholder:text-[#667388] focus:outline-none focus:border-[#cf9e61]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#b4bfce] mb-1.5">
                      رقم الموبايل (مصري)
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full h-11 px-3.5 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-left text-[#f3e9de] placeholder:text-[#667388] focus:outline-none focus:border-[#cf9e61] tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#b4bfce] mb-1.5">
                      المحافظة
                    </label>
                    <select
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-[#f3e9de] focus:outline-none focus:border-[#cf9e61]"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({freeShippingUnlocked ? 'شحن مجاني' : `${g.shippingFee} ج.م`})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="text-[11.5px] text-[#9ca7b8]">
                  وقت التوصيل المتوقع لـ {selectedGov.name}:{' '}
                  <span className="text-[#e2e8ef]">{selectedGov.eta}</span>
                </p>

                <div>
                  <label className="block text-xs text-[#b4bfce] mb-1.5">
                    العنوان بالتفصيل
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="المنطقة، اسم الشارع، رقم العمارة والشقة"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-[#f3e9de] placeholder:text-[#667388] focus:outline-none focus:border-[#cf9e61]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#b4bfce] mb-1.5">
                    ملاحظات التوصيل (اختياري)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أفضل وقت للتوصيل أو علامة مميزة"
                    className="w-full h-10 px-3.5 rounded-lg bg-[#0d1424] border border-white/10 text-sm text-[#f3e9de] placeholder:text-[#667388] focus:outline-none focus:border-[#cf9e61]"
                  />
                </div>
              </div>

              {/* Payment Methods Section */}
              <div className="space-y-3 pt-4 border-t border-white/8">
                <h3 className="text-sm font-semibold text-[#cf9e61]">
                  ٢. اختر وسيلة الدفع بالجنيه المصري (ج.م)
                </h3>

                <div className="space-y-2.5">
                  {EGYPT_PAYMENT_METHODS.map((method) => {
                    const selected = paymentMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        className={`rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#10182b] border-[#cf9e61]'
                            : 'bg-[#0c1221] border-white/8 hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className="w-full p-3.5 flex items-start gap-3 text-right cursor-pointer"
                        >
                          <div
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              selected
                                ? 'border-[#cf9e61]'
                                : 'border-white/30'
                            }`}
                          >
                            {selected && (
                              <span className="w-2 h-2 rounded-full bg-[#cf9e61]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#f3e9de] flex items-center gap-2">
                                {renderPaymentIcon(method.id)}
                                <span>{method.name}</span>
                              </span>
                              {method.badgeText && (
                                <span className="text-[11px] font-medium text-[#cf9e61]">
                                  {method.badgeText}
                                </span>
                              )}
                              {method.extraFeeEgp && afterDiscount < 1000 && (
                                <span className="text-[11px] text-[#9ca7b8] tabular-nums">
                                  + {method.extraFeeEgp} ج.م
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#9ca7b8] mt-1">
                              {method.subtitle}
                            </p>
                          </div>
                        </button>

                        {/* Method-specific interactive fields */}
                        {selected && (
                          <div className="px-4 pb-4 pt-1 border-t border-white/6 space-y-3 text-xs">
                            {method.id === 'instapay' && (
                              <>
                                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#070b14] border border-white/8">
                                  <div>
                                    <div className="text-[11px] text-[#8f9bad]">
                                      عنوان إنستا باي الرسمي (IPA)
                                    </div>
                                    <div
                                      dir="ltr"
                                      className="font-mono text-sm text-[#f3e9de] mt-0.5 text-left"
                                    >
                                      nocturne.eg@instapay
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy('nocturne.eg@instapay')
                                    }
                                    className="h-8 px-3 rounded-md bg-white/8 hover:bg-white/14 text-[#e2e8ef] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    {copiedText === 'nocturne.eg@instapay' ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>تم النسخ</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>نسخ</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <div>
                                  <label className="block text-[#b4bfce] mb-1">
                                    عنوان إنستا باي أو رقمك المحوّل منه (اختياري)
                                  </label>
                                  <input
                                    type="text"
                                    dir="ltr"
                                    value={instapayHandle}
                                    onChange={(e) =>
                                      setInstapayHandle(e.target.value)
                                    }
                                    placeholder="yourname@instapay"
                                    className="w-full h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61]"
                                  />
                                </div>
                              </>
                            )}

                            {method.id === 'wallet' && (
                              <>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {[
                                    'فودافون كاش',
                                    'اتصالات كاش',
                                    'أورنج كاش',
                                    'WE Pay',
                                  ].map((prov) => (
                                    <button
                                      key={prov}
                                      type="button"
                                      onClick={() => setWalletProvider(prov)}
                                      className={`h-8 rounded-md text-[11.5px] font-medium cursor-pointer border ${
                                        walletProvider === prov
                                          ? 'bg-[#cf9e61]/18 border-[#cf9e61] text-[#f3e9de]'
                                          : 'bg-[#070b14] border-white/8 text-[#9ca7b8]'
                                      }`}
                                    >
                                      {prov}
                                    </button>
                                  ))}
                                </div>
                                <div>
                                  <label className="block text-[#b4bfce] mb-1">
                                    رقم المحفظة الإلكترونية
                                  </label>
                                  <input
                                    type="tel"
                                    dir="ltr"
                                    value={walletPhone}
                                    onChange={(e) =>
                                      setWalletPhone(e.target.value)
                                    }
                                    placeholder={phone || '01012345678'}
                                    className="w-full h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61] tabular-nums"
                                  />
                                </div>
                                <p className="text-[#9ca7b8]">
                                  سيصلك طلب دفع فوري على تطبيق {walletProvider} لتأكيد
                                  المبلغ ({formatEgp(grandTotal)}).
                                </p>
                              </>
                            )}

                            {method.id === 'fawry' && (
                              <p className="text-[#b4bfce] leading-relaxed">
                                عند الضغط على تأكيد الطلب، سيظهر لك{' '}
                                <strong className="text-[#f3e9de]">
                                  كود دفع فوري من ١٠ أرقام
                                </strong>{' '}
                                صالح لمدة ٤٨ ساعة للدفع في أي منفذ فوري أو عبر تطبيق
                                myFawry بالجنيه المصري.
                              </p>
                            )}

                            {method.id === 'card' && (
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between text-[11px] text-[#9ca7b8]">
                                  <span>رقم البطاقة</span>
                                  <span className="text-[#cf9e61] font-medium">
                                    {detectCardNetwork(cardNumber)}
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  dir="ltr"
                                  inputMode="numeric"
                                  value={cardNumber}
                                  onChange={(e) =>
                                    setCardNumber(
                                      formatCardDisplay(e.target.value),
                                    )
                                  }
                                  placeholder="5078 0000 0000 0000"
                                  className="w-full h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61] font-mono"
                                />
                                <div className="grid grid-cols-2 gap-2.5">
                                  <input
                                    type="text"
                                    dir="ltr"
                                    maxLength={5}
                                    value={cardExpiry}
                                    onChange={(e) => {
                                      let v = e.target.value.replace(/[^\d/]/g, '');
                                      if (v.length === 2 && !v.includes('/')) {
                                        v = `${v}/`;
                                      }
                                      setCardExpiry(v.slice(0, 5));
                                    }}
                                    placeholder="MM/YY"
                                    className="h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61] font-mono"
                                  />
                                  <input
                                    type="password"
                                    dir="ltr"
                                    maxLength={4}
                                    value={cardCvv}
                                    onChange={(e) =>
                                      setCardCvv(
                                        e.target.value.replace(/\D/g, '').slice(0, 4),
                                      )
                                    }
                                    placeholder="CVV"
                                    className="h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61] font-mono"
                                  />
                                </div>
                              </div>
                            )}

                            {method.id === 'valu' && (
                              <div className="space-y-2.5">
                                <div className="grid grid-cols-3 gap-2">
                                  {([3, 6, 12] as const).map((m) => {
                                    const monthly = Math.ceil(grandTotal / m);
                                    return (
                                      <button
                                        key={m}
                                        type="button"
                                        onClick={() => setValuMonths(m)}
                                        className={`p-2 rounded-lg border text-center cursor-pointer ${
                                          valuMonths === m
                                            ? 'bg-[#cf9e61]/18 border-[#cf9e61] text-[#f3e9de]'
                                            : 'bg-[#070b14] border-white/8 text-[#9ca7b8]'
                                        }`}
                                      >
                                        <div className="font-semibold">{m} أشهر</div>
                                        <div className="text-[11px] text-[#cf9e61] tabular-nums mt-0.5">
                                          {formatEgp(monthly)} / شهر
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                                <input
                                  type="tel"
                                  dir="ltr"
                                  value={valuPhone}
                                  onChange={(e) => setValuPhone(e.target.value)}
                                  placeholder={
                                    phone || 'رقم الهاتف المسجل في فاليو'
                                  }
                                  className="w-full h-9 px-3 rounded-lg bg-[#070b14] border border-white/10 text-left text-[#f3e9de] focus:outline-none focus:border-[#cf9e61] tabular-nums"
                                />
                              </div>
                            )}

                            {method.id === 'cod' && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setCodPreference('cash')}
                                  className={`flex-1 h-9 rounded-lg border text-xs font-medium cursor-pointer ${
                                    codPreference === 'cash'
                                      ? 'bg-[#cf9e61]/18 border-[#cf9e61] text-[#f3e9de]'
                                      : 'bg-[#070b14] border-white/8 text-[#9ca7b8]'
                                  }`}
                                >
                                  دفع نقدي (كاش)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCodPreference('pos')}
                                  className={`flex-1 h-9 rounded-lg border text-xs font-medium cursor-pointer ${
                                    codPreference === 'pos'
                                      ? 'bg-[#cf9e61]/18 border-[#cf9e61] text-[#f3e9de]'
                                      : 'bg-[#070b14] border-white/8 text-[#9ca7b8]'
                                  }`}
                                >
                                  بطاقة عبر ماكينة المندوب
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-rose-500/12 border border-rose-500/35 text-xs text-rose-300">
                  {formError}
                </div>
              )}
            </div>

            {/* Checkout Submit Footer */}
            <div className="px-6 py-4 bg-[#0c1221] border-t border-white/10 shrink-0 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#9ca7b8]">
                <span>
                  المنتجات ({items.reduce((a, b) => a + b.quantity, 0)}) · الشحن (
                  {shippingFee === 0 ? 'مجاني' : formatEgp(shippingFee)})
                  {codFee > 0 ? ` · تحصيل ${formatEgp(codFee)}` : ''}
                </span>
                <span className="text-base font-bold text-[#f3e9de] tabular-nums">
                  {formatEgp(grandTotal)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-lg bg-[#cf9e61] hover:bg-[#dcb079] text-[#15100a] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>تأكيد الطلب الآن · {formatEgp(grandTotal)}</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMED RECEIPT */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-7 space-y-6">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="font-ruqaa text-3xl text-[#f3e9de]">
                شكراً لطلبك من نوكتورن
              </h3>
              <p className="text-xs text-[#9ca7b8] mt-1.5">
                رقم الطلب:{' '}
                <span className="text-[#cf9e61] font-mono font-semibold">
                  #{confirmedOrder.orderNumber}
                </span>{' '}
                · {confirmedOrder.createdAt}
              </p>
            </div>

            {/* Fawry or InstaPay Reference Code Box */}
            {confirmedOrder.referenceCode && (
              <div className="p-4 rounded-xl bg-[#10182b] border border-[#cf9e61]/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#cf9e61]">
                    {confirmedOrder.paymentMethod === 'fawry'
                      ? 'كود الدفع عبر فوري (صالح ٤٨ ساعة)'
                      : 'الرقم المرجعي لتحويل إنستا باي'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(confirmedOrder.referenceCode!)}
                    className="text-xs text-[#e2e8ef] inline-flex items-center gap-1 hover:text-[#cf9e61] cursor-pointer"
                  >
                    {copiedText === confirmedOrder.referenceCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الكود</span>
                      </>
                    )}
                  </button>
                </div>
                <div
                  dir="ltr"
                  className="text-2xl font-mono font-bold tracking-wider text-center text-[#f3e9de] py-2 rounded-lg bg-[#070b14]"
                >
                  {confirmedOrder.referenceCode}
                </div>
              </div>
            )}

            {/* Delivery Info Summary */}
            <div className="p-4 rounded-xl bg-[#0e1526] border border-white/8 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8f9bad]">المستلم</span>
                <span className="text-[#f3e9de] font-medium">
                  {confirmedOrder.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8f9bad]">الموبايل</span>
                <span className="text-[#f3e9de] tabular-nums" dir="ltr">
                  {confirmedOrder.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8f9bad]">المحافظة</span>
                <span className="text-[#f3e9de]">
                  {confirmedOrder.governorate}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#8f9bad] shrink-0">العنوان</span>
                <span className="text-[#f3e9de] text-left">
                  {confirmedOrder.address}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8f9bad]">التوصيل المتوقع</span>
                <span className="text-[#cf9e61]">{confirmedOrder.eta}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8f9bad]">وسيلة الدفع</span>
                <span className="text-[#f3e9de]">
                  {confirmedOrder.paymentLabel}
                </span>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="p-4 rounded-xl bg-[#0e1526] border border-white/8 space-y-2.5">
              <div className="text-xs font-semibold text-[#cf9e61]">
                ملخص المنتجات
              </div>
              {confirmedOrder.items.map((it) => (
                <div
                  key={it.key}
                  className="flex justify-between text-xs text-[#c4ccd7]"
                >
                  <span>
                    {it.product.name} ({it.pack.label}) × {it.quantity}
                  </span>
                  <span className="tabular-nums text-[#f3e9de]">
                    {formatEgp(it.pack.priceEgp * it.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-white/8 flex justify-between text-sm font-bold text-[#f3e9de]">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">
                  {formatEgp(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="w-full h-11 rounded-lg bg-[#cf9e61] hover:bg-[#dcb079] text-[#15100a] text-sm font-bold cursor-pointer"
            >
              متابعة التصفح
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
