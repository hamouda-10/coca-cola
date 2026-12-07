import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CartCheckoutDrawer,
  CartItem,
} from './components/CartCheckoutDrawer';
import { Navbar } from './components/Navbar';
import { NocturneHero } from './components/NocturneHero';
import { ProductModal } from './components/ProductModal';
import { SearchModal } from './components/SearchModal';
import { StoreSection } from './components/StoreSection';
import { StoryAndFooter } from './components/StoryAndFooter';
import { PackOption, Product, PRODUCTS } from './data/products';

const CART_STORAGE_KEY = 'nocturne_cart_eg_v1';

interface StoredCartEntry {
  productId: string;
  packId: PackOption['id'];
  quantity: number;
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredCartEntry[];
    if (!Array.isArray(parsed)) return [];
    const hydrated: CartItem[] = [];
    for (const entry of parsed) {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      if (!product) continue;
      const pack =
        product.packs.find((pk) => pk.id === entry.packId) || product.packs[0];
      const quantity = Math.max(1, Number(entry.quantity) || 1);
      hydrated.push({
        key: `${product.id}-${pack.id}`,
        product,
        pack,
        quantity,
      });
    }
    return hydrated;
  } catch {
    return [];
  }
}

export default function App() {
  const [navInk, setNavInk] = useState('#ffffff');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      const compact: StoredCartEntry[] = cartItems.map((it) => ({
        productId: it.product.id,
        packId: it.pack.id,
        quantity: it.quantity,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, it) => sum + it.quantity, 0),
    [cartItems],
  );

  const handleAddToCart = useCallback(
    (product: Product, pack: PackOption, quantity = 1) => {
      const key = `${product.id}-${pack.id}`;
      setCartItems((prev) => {
        const existing = prev.find((it) => it.key === key);
        if (existing) {
          return prev.map((it) =>
            it.key === key ? { ...it, quantity: it.quantity + quantity } : it,
          );
        }
        return [...prev, { key, product, pack, quantity }];
      });
    },
    [],
  );

  const handleAddHeroProduct = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      handleAddToCart(product, product.packs[0], 1);
    },
    [handleAddToCart],
  );

  const handleLearnMore = useCallback((productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product) setActiveProduct(product);
  }, []);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + delta } : it,
        )
        .filter((it) => it.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const isOverlayOpen = cartOpen || searchOpen || activeProduct !== null;

  return (
    <div className="min-h-screen bg-[#04070e] text-[#e2e8ef]">
      <Navbar
        navInk={navInk}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main>
        <NocturneHero
          onAddHeroProduct={handleAddHeroProduct}
          onLearnMore={handleLearnMore}
          onNavInkChange={setNavInk}
          isOverlayOpen={isOverlayOpen}
        />

        <StoreSection
          onAddToCart={handleAddToCart}
          onSelectProduct={(p) => setActiveProduct(p)}
        />

        <StoryAndFooter />
      </main>

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setActiveProduct(p)}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
