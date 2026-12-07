import React, { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  formatEgp,
  FREE_SHIPPING_THRESHOLD_EGP,
  PackOption,
  Product,
  ProductCategory,
  PRODUCTS,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface StoreSectionProps {
  onAddToCart: (product: Product, pack: PackOption, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع المنتجات' },
  { id: 'classic', label: 'كلاسيك وداكن' },
  { id: 'creamy', label: 'كريمي وحلو' },
  { id: 'signature', label: 'إصدارات خاصة' },
  { id: 'packs', label: 'صناديق التوفير' },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export const StoreSection: React.FC<StoreSectionProps> = ({
  onAddToCart,
  onSelectProduct,
}) => {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedPackByProduct, setSelectedPackByProduct] = useState<
    Record<string, PackOption['id']>
  >({});
  const [recentlyAdded, setRecentlyAdded] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    let list =
      category === 'all'
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => p.category === category);

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.packs[0].priceEgp - b.packs[0].priceEgp);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.packs[0].priceEgp - a.packs[0].priceEgp);
    }
    return list;
  }, [category, sortBy]);

  const getSelectedPack = (product: Product): PackOption => {
    const chosenId = selectedPackByProduct[product.id];
    return product.packs.find((pk) => pk.id === chosenId) || product.packs[0];
  };

  const handleQuickAdd = (
    e: React.MouseEvent,
    product: Product,
    pack: PackOption,
  ) => {
    e.stopPropagation();
    onAddToCart(product, pack, 1);

    // Subtle cart pill pulse
    const cartEl = document.getElementById('cart-pill');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (cartEl && !reduced && typeof cartEl.animate === 'function') {
      cartEl.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.1, 0.9)', offset: 0.35 },
          { transform: 'scale(1)' },
        ],
        { duration: 360, easing: 'ease-out' },
      );
    }

    const key = `${product.id}-${pack.id}`;
    setRecentlyAdded((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setRecentlyAdded((prev) => ({ ...prev, [key]: false }));
    }, 1100);
  };

  return (
    <section
      id="shop"
      className="relative bg-[#070b14] text-[#e2e8ef] py-20 md:py-28 border-t border-white/6"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#cf9e61] mb-3">
              متجر نوكتورن مصر · أسعار بالجنيه المصري · توصيل مبرد
            </p>
            <h2
              className="font-ruqaa text-4xl md:text-5xl font-bold text-[#f3e9de] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              تشكيلة الكولد برو المخمّرة على البارد
            </h2>
            <p className="text-[15px] leading-relaxed text-[#a8b3c2] mt-4">
              جميع عبواتنا تُخمّر ببطء لمدة ١٨ إلى ٢٢ ساعة في محمصة نوكتورن بالقاهرة
              وتصلك مبردة جاهزة للشرب. شحن مجاني للطلبات فوق{' '}
              <span className="text-[#f3e9de] font-medium tabular-nums">
                {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}
              </span>
              .
            </p>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <label htmlFor="store-sort" className="text-xs text-[#9ca7b8] whitespace-nowrap">
              الترتيب حسب
            </label>
            <select
              id="store-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 px-3.5 rounded-lg bg-[#0d1322] border border-white/10 text-sm text-[#e2e8ef] focus:outline-none focus:border-[#cf9e61] cursor-pointer"
            >
              <option value="featured">الأكثر مبيعاً وتميزاً</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          id="packs"
          className="flex items-center gap-2 overflow-x-auto py-6 no-scrollbar"
          role="tablist"
          aria-label="تصنيفات القهوة الباردة"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`h-10 px-5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#cf9e61] text-[#15100a]'
                    : 'bg-[#0d1322] text-[#c4ccd7] hover:text-white border border-white/8 hover:border-white/20'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-2">
          {filteredProducts.map((product) => {
            const activePack = getSelectedPack(product);
            const addedKey = `${product.id}-${activePack.id}`;
            const isAdded = !!recentlyAdded[addedKey];

            return (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="group flex flex-col bg-[#0b101d] border border-white/8 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cf9e61]/40 cursor-pointer"
              >
                {/* Product Photography (4:3 uniform) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <ProductVisual product={product} className="w-full h-full" />
                </div>

                {/* Product Content */}
                <div className="flex flex-col flex-1 p-5">
                  {/* Unboxed clean metadata */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9ca7b8]">
                    <div className="flex items-center gap-2 truncate">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>تخمير {product.steepHours} ساعة</span>
                    </div>
                    {product.featuredLabel && (
                      <span className="text-[#cf9e61] font-medium whitespace-nowrap shrink-0">
                        {product.featuredLabel}
                      </span>
                    )}
                  </div>

                  {/* Title in Ruq'ah calligraphy */}
                  <h3 className="font-ruqaa text-[26px] font-bold text-[#f3e9de] mt-2 leading-snug group-hover:text-[#e5bc88] transition-colors">
                    {product.name}
                  </h3>

                  <p className="text-[13.5px] leading-relaxed text-[#a8b3c2] mt-1.5 line-clamp-2">
                    {product.shortDesc}
                  </p>

                  {/* Pack Size Selector */}
                  <div
                    className="flex items-center gap-1.5 mt-4 pt-4 border-t border-white/6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {product.packs.map((pk) => {
                      const isSel = pk.id === activePack.id;
                      return (
                        <button
                          key={pk.id}
                          type="button"
                          onClick={() =>
                            setSelectedPackByProduct((prev) => ({
                              ...prev,
                              [product.id]: pk.id,
                            }))
                          }
                          className={`flex-1 h-8 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            isSel
                              ? 'bg-white/14 text-[#f3e9de] border border-[#cf9e61]/60'
                              : 'bg-transparent text-[#8f9bad] border border-white/8 hover:text-[#e2e8ef]'
                          }`}
                        >
                          {pk.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Price & Add to Cart */}
                  <div className="flex items-center justify-between gap-4 mt-5 pt-2">
                    <div className="flex flex-col">
                      <span className="text-[18px] font-semibold text-[#f3e9de] tabular-nums">
                        {formatEgp(activePack.priceEgp)}
                      </span>
                      {activePack.compareAtEgp ? (
                        <span className="text-xs text-[#8f9bad] line-through tabular-nums">
                          {formatEgp(activePack.compareAtEgp)}
                        </span>
                      ) : (
                        <span className="text-[11.5px] text-[#8f9bad]">
                          {product.volumeMl} · {product.caffeineMg} ملجم كافيين
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product, activePack)}
                      className={`h-10 px-4 rounded-lg text-[13.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#cf9e61] text-[#15100a] hover:bg-[#dcb079]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" strokeWidth={2.5} />
                          <span>تمت الإضافة</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" strokeWidth={2.4} />
                          <span>أضف للسلة</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
