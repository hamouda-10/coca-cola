import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatEgp, PackOption, Product } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, pack: PackOption, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedPackId, setSelectedPackId] = useState<PackOption['id']>('single');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedPackId(product.packs[0].id);
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const pack =
    product.packs.find((p) => p.id === selectedPackId) || product.packs[0];
  const total = pack.priceEgp * qty;

  const renderMeter = (label: string, val: number) => (
    <div className="flex items-center justify-between gap-4 text-xs">
      <span className="text-[#9ca7b8] w-16">{label}</span>
      <div className="flex-1 flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-1.5 flex-1 rounded-full ${
              step <= val ? 'bg-[#cf9e61]' : 'bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#0b101d] border border-white/10 rounded-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق تفاصيل المنتج"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-[#04070e]/80 text-[#e2e8ef] border border-white/12 flex items-center justify-center hover:bg-[#131a2c] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Visual Showcase */}
        <div className="relative min-h-[280px] md:min-h-full">
          <ProductVisual product={product} className="w-full h-full min-h-[300px]" />
        </div>

        {/* Contiguous Purchase Module */}
        <div className="p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#cf9e61]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
            </div>

            <h2 className="font-ruqaa text-3xl md:text-4xl font-bold text-[#f3e9de] mt-2 leading-tight">
              {product.name}
            </h2>

            <p className="text-sm leading-relaxed text-[#b4bfce] mt-3">
              {product.description}
            </p>

            {/* Tasting notes & specs */}
            <div className="grid grid-cols-3 gap-3 mt-5 py-4 border-y border-white/8 text-center">
              <div>
                <div className="text-[11px] text-[#8f9bad]">التخمير</div>
                <div className="text-sm font-semibold text-[#f3e9de] mt-0.5 tabular-nums">
                  {product.steepHours} ساعة
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#8f9bad]">الكافيين</div>
                <div className="text-sm font-semibold text-[#f3e9de] mt-0.5 tabular-nums">
                  {product.caffeineMg} ملجم
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#8f9bad]">السعرات</div>
                <div className="text-sm font-semibold text-[#f3e9de] mt-0.5 tabular-nums">
                  {product.calories} سعر
                </div>
              </div>
            </div>

            {/* Flavor Profile */}
            <div className="space-y-2.5 mt-4">
              {renderMeter('التركيز', product.intensity)}
              {renderMeter('الحلاوة', product.sweetness)}
              {renderMeter('القوام', product.body)}
            </div>

            <p className="text-xs text-[#9ca7b8] mt-4">
              الإيحاءات:{' '}
              <span className="text-[#e2e8ef]">
                {product.notes.join(' · ')}
              </span>
            </p>

            {/* Pack selector */}
            <div className="mt-6">
              <div className="text-xs font-medium text-[#c4ccd7] mb-2.5">
                اختر حجم الباقة
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {product.packs.map((pk) => {
                  const active = pk.id === pack.id;
                  return (
                    <button
                      key={pk.id}
                      type="button"
                      onClick={() => setSelectedPackId(pk.id)}
                      className={`p-3 rounded-lg border text-right transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#cf9e61]/15 border-[#cf9e61] text-[#f3e9de]'
                          : 'bg-[#070b14] border-white/10 text-[#a8b3c2] hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold">{pk.label}</div>
                      <div className="text-sm font-bold text-[#f3e9de] mt-1 tabular-nums">
                        {formatEgp(pk.priceEgp)}
                      </div>
                      {pk.compareAtEgp && (
                        <div className="text-[11px] text-[#cf9e61] tabular-nums">
                          وفّر {formatEgp(pk.compareAtEgp - pk.priceEgp)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity & Primary CTA */}
          <div className="flex items-center gap-3 mt-7 pt-5 border-t border-white/8">
            <div className="flex items-center h-12 rounded-lg bg-[#070b14] border border-white/12">
              <button
                type="button"
                aria-label="تقليل الكمية"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-full flex items-center justify-center text-[#c4ccd7] hover:text-white cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold text-[#f3e9de] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label="زيادة الكمية"
                onClick={() => setQty((q) => q + 1)}
                className="w-10 h-full flex items-center justify-center text-[#c4ccd7] hover:text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, pack, qty);
                onClose();
              }}
              className="flex-1 h-12 px-5 rounded-lg bg-[#cf9e61] hover:bg-[#dcb079] text-[#15100a] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>أضف للسلة · {formatEgp(total)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
