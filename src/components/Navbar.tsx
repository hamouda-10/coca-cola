import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

interface NavbarProps {
  navInk: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  navInk,
  cartCount,
  onOpenCart,
  onOpenSearch,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const prevCountRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Animate cart badge pop (scale 0 -> 1.35 -> 1 on first add, or 1 -> 1.35 -> 1 thereafter)
  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = cartCount;
    const el = badgeRef.current;
    if (!el || cartCount <= 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof el.animate !== 'function') return;

    const startScale = prev === 0 ? 0 : 1;
    el.animate(
      [
        { transform: `scale(${startScale})` },
        { transform: 'scale(1.35)', offset: 0.45 },
        { transform: 'scale(1)' },
      ],
      {
        duration: 420,
        easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
        fill: 'forwards',
      },
    );
  }, [cartCount]);

  const effectiveInk = scrolled ? '#f3e9de' : navInk;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-450 ${
        scrolled
          ? 'bg-[#04070e]/92 backdrop-blur-md border-b border-white/8'
          : 'bg-transparent'
      }`}
      style={{ color: effectiveInk }}
    >
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark in Ruq'ah */}
        <a
          href="#top"
          className="font-ruqaa text-[30px] md:text-[34px] font-bold leading-none whitespace-nowrap shrink-0 tracking-normal transition-opacity hover:opacity-80"
        >
          نوكتورن
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-10 text-[14px] font-normal"
          aria-label="التنقل الرئيسي"
        >
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 opacity-95 hover:opacity-70 transition-opacity"
          >
            الرئيسية
          </a>
          <a
            href="#shop"
            className="whitespace-nowrap shrink-0 opacity-95 hover:opacity-70 transition-opacity"
          >
            المتجر
          </a>
          <a
            href="#packs"
            className="whitespace-nowrap shrink-0 opacity-95 hover:opacity-70 transition-opacity"
          >
            صناديق التوفير
          </a>
          <a
            href="#story"
            className="whitespace-nowrap shrink-0 opacity-95 hover:opacity-70 transition-opacity"
          >
            قصتنا
          </a>
          <a
            href="#contact"
            className="whitespace-nowrap shrink-0 opacity-95 hover:opacity-70 transition-opacity"
          >
            تواصل معنا
          </a>
        </nav>

        {/* Zone 3: Search icon + Primary Cart Pill */}
        <div className="flex items-center gap-4 md:gap-5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="البحث في المنتجات"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full opacity-90 hover:opacity-65 transition-opacity cursor-pointer"
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={2.2} />
          </button>

          <button
            id="cart-pill"
            type="button"
            onClick={onOpenCart}
            aria-label={
              cartCount > 0 ? `السلة، ${cartCount} منتجات` : 'السلة'
            }
            className="relative inline-flex items-center justify-center h-[35px] min-w-[74px] px-4 rounded-full bg-[#cd9f6e] text-[#16100a] text-[14px] font-semibold whitespace-nowrap shrink-0 overflow-visible cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>السلة</span>
            {cartCount > 0 && (
              <span ref={badgeRef} className="cart-badge">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
