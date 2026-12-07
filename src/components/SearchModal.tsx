import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { formatEgp, PackOption, Product, PRODUCTS } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, pack: PackOption, qty?: number) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 5);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.enName.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.notes.some((n) => n.toLowerCase().includes(q)),
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="البحث في منتجات نوكتورن"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0b101d] border border-white/12 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/8">
          <Search className="w-5 h-5 text-[#cf9e61] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن نكهة (كراميل، فانيليا، بندق، هيل، صندوق...)"
            className="flex-1 bg-transparent text-[#f3e9de] placeholder:text-[#7f8ba0] text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#9ca7b8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/6">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-[#9ca7b8]">
              لا توجد نتائج مطابقة لـ «{query}». جرّب البحث عن كراميل أو فانيليا أو
              صناديق.
            </div>
          ) : (
            results.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  onClose();
                  onSelectProduct(product);
                }}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/4 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0">
                    <ProductVisual product={product} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-ruqaa text-xl font-bold text-[#f3e9de] truncate">
                      {product.name}
                    </div>
                    <div className="text-xs text-[#9ca7b8] truncate">
                      {product.categoryLabel} · {product.notes.join('، ')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-[#f3e9de] tabular-nums">
                    {formatEgp(product.packs[0].priceEgp)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(product, product.packs[0], 1);
                    }}
                    aria-label={`أضف ${product.name} للسلة`}
                    className="w-9 h-9 rounded-lg bg-[#cf9e61] text-[#15100a] flex items-center justify-center hover:bg-[#dcb079] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
