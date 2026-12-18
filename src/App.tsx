import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ArrowRight, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { AccountDrawer, AccountTab } from './components/AccountDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SafeImage } from './components/SafeImage';
import {
  BRAND_CROWN_GOLD,
  BRAND_LOGO,
  CAMPAIGN_IMAGES,
  CATEGORY_TILES,
  HERO_SLIDES,
  PRODUCTS,
} from './data/products';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  addWishlistItem,
  buildCartItemKey,
  clearCartRemote,
  getCartItems,
  getUserOrders,
  getUserProfile,
  getWishlistIds,
  removeCartItemRemote,
  removeWishlistItem,
  upsertCartItem,
  upsertUserProfile,
} from './lib/storeService';
import {
  CartItem,
  OrderRecord,
  Product,
  ProductCategory,
  ProductSizeOption,
  UserProfile,
} from './types/store';

type FilterKey = ProductCategory | 'all' | 'new' | 'sale';
type SortKey = 'featured' | 'price_asc' | 'price_desc';

const LOCAL_CART_KEY = 'tlp_guest_cart_v1';
const LOCAL_WISHLIST_KEY = 'tlp_guest_wishlist_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => readLocalJson<CartItem[]>(LOCAL_CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readLocalJson<string[]>(LOCAL_WISHLIST_KEY, [])
  );
  const [promoCode, setPromoCode] = useState('');

  const [heroIndex, setHeroIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Subtle hero auto-rotation (stops on hover / reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  // Sync guest bag & wishlist to localStorage
  useEffect(() => {
    if (!user) {
      window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    if (!user) {
      window.localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, user]);

  // Load authenticated user data from Firestore
  const loadUserData = useCallback(async (currentUser: User) => {
    try {
      const [remoteProfile, remoteWishlist, remoteCart, remoteOrders] = await Promise.all([
        getUserProfile(currentUser.uid),
        getWishlistIds(currentUser.uid),
        getCartItems(currentUser.uid),
        getUserOrders(currentUser.uid),
      ]);

      if (!remoteProfile) {
        await upsertUserProfile(currentUser.uid, {
          displayName: currentUser.displayName || 'Tonia Luxe Client',
          email: currentUser.email || '',
        });
        setProfile({
          uid: currentUser.uid,
          displayName: currentUser.displayName || 'Tonia Luxe Client',
          email: currentUser.email || '',
        });
      } else {
        setProfile(remoteProfile);
      }

      // Merge any guest wishlist items into Firestore
      const guestWishlist = readLocalJson<string[]>(LOCAL_WISHLIST_KEY, []);
      const mergedWishlist = Array.from(new Set([...remoteWishlist, ...guestWishlist]));
      for (const pid of guestWishlist) {
        if (!remoteWishlist.includes(pid)) {
          await addWishlistItem(currentUser.uid, pid).catch(() => {});
        }
      }
      setWishlistIds(mergedWishlist);
      window.localStorage.removeItem(LOCAL_WISHLIST_KEY);

      // Merge any guest cart items into Firestore
      const guestCart = readLocalJson<CartItem[]>(LOCAL_CART_KEY, []);
      const mergedCartMap = new Map<string, CartItem>();
      remoteCart.forEach((item) => mergedCartMap.set(item.itemKey, item));
      for (const item of guestCart) {
        if (mergedCartMap.has(item.itemKey)) {
          const existing = mergedCartMap.get(item.itemKey)!;
          const updated = { ...existing, quantity: Math.min(20, existing.quantity + item.quantity) };
          mergedCartMap.set(item.itemKey, updated);
          await upsertCartItem(currentUser.uid, updated).catch(() => {});
        } else {
          mergedCartMap.set(item.itemKey, item);
          await upsertCartItem(currentUser.uid, item).catch(() => {});
        }
      }
      setCart(Array.from(mergedCartMap.values()));
      window.localStorage.removeItem(LOCAL_CART_KEY);

      setOrders(remoteOrders);
    } catch (err) {
      console.error('Error hydrating customer account:', err);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        await loadUserData(nextUser);
      } else {
        setProfile(null);
        setOrders([]);
      }
    });
    return unsub;
  }, [loadUserData]);

  const handleSignIn = useCallback(async () => {
    const result = await signInWithGoogle();
    if (result.user) {
      showToast(`Welcome back, ${result.user.displayName?.split(' ')[0] || 'Guest'}`);
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setCart([]);
    setWishlistIds([]);
    setProfile(null);
    setOrders([]);
    setIsAccountOpen(false);
    showToast('Signed out safely');
  }, [showToast]);

  const handleAddToCart = useCallback(
    async (product: Product, size: ProductSizeOption, quantity = 1) => {
      const itemKey = buildCartItemKey(product.id, size.label);
      const existing = cart.find((i) => i.itemKey === itemKey);
      const nextItem: CartItem = {
        itemKey,
        productId: product.id,
        title: product.name,
        size: size.label,
        unitPrice: size.price,
        quantity: Math.min(20, (existing?.quantity ?? 0) + quantity),
        image: product.image,
      };
      setCart((prev) =>
        existing
          ? prev.map((i) => (i.itemKey === itemKey ? nextItem : i))
          : [...prev, nextItem]
      );
      if (user) {
        upsertCartItem(user.uid, nextItem).catch(() => {});
      }
      showToast(`Added ${product.name} (${size.label}) to bag`);
    },
    [cart, user, showToast]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      const size = product.sizes[product.defaultSizeIndex] ?? product.sizes[0];
      handleAddToCart(product, size, 1);
    },
    [handleAddToCart]
  );

  const handleUpdateCartQuantity = useCallback(
    (itemKey: string, nextQty: number) => {
      if (nextQty <= 0) {
        setCart((prev) => prev.filter((i) => i.itemKey !== itemKey));
        if (user) removeCartItemRemote(user.uid, itemKey).catch(() => {});
        return;
      }
      const clamped = Math.min(20, nextQty);
      let target: CartItem | undefined;
      setCart((prev) =>
        prev.map((i) => {
          if (i.itemKey === itemKey) {
            target = { ...i, quantity: clamped };
            return target;
          }
          return i;
        })
      );
      if (user && target) {
        upsertCartItem(user.uid, target).catch(() => {});
      }
    },
    [user]
  );

  const handleRemoveCartItem = useCallback(
    (itemKey: string) => {
      setCart((prev) => prev.filter((i) => i.itemKey !== itemKey));
      if (user) removeCartItemRemote(user.uid, itemKey).catch(() => {});
    },
    [user]
  );

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      if (user) {
        if (exists) {
          removeWishlistItem(user.uid, productId).catch(() => {});
        } else {
          addWishlistItem(user.uid, productId).catch(() => {});
        }
      }
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
    },
    [wishlistIds, user, showToast]
  );

  const handleOrderComplete = useCallback(
    async (order: OrderRecord) => {
      const keys = cart.map((i) => i.itemKey);
      setCart([]);
      setPromoCode('');
      setOrders((prev) => [order, ...prev]);
      if (user && keys.length > 0) {
        clearCartRemote(user.uid, keys).catch(() => {});
      }
    },
    [cart, user]
  );

  const handleNavigateCategory = useCallback((filter: FilterKey, sectionId: string) => {
    setActiveFilter(filter);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (activeFilter === 'new' && !p.isNew) return false;
      if (activeFilter === 'sale' && !p.onSale) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'new' &&
        activeFilter !== 'sale' &&
        p.category !== activeFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.categoryLabel} ${p.concentration} ${p.notes.top.join(' ')} ${p.notes.heart.join(' ')} ${p.notes.base.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) =>
          (a.sizes[a.defaultSizeIndex]?.price ?? 0) - (b.sizes[b.defaultSizeIndex]?.price ?? 0)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) =>
          (b.sizes[b.defaultSizeIndex]?.price ?? 0) - (a.sizes[a.defaultSizeIndex]?.price ?? 0)
      );
    }
    return list;
  }, [activeFilter, searchQuery, sortBy]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const activeSlide = HERO_SLIDES[heroIndex] ?? HERO_SLIDES[0];

  const filterTabs: Array<{ key: FilterKey; label: string }> = [
    { key: 'all', label: 'All Scents' },
    { key: 'new', label: 'New In' },
    { key: 'extrait', label: 'Extrait' },
    { key: 'oud', label: 'Oud & Amber' },
    { key: 'floral', label: 'Floral' },
    { key: 'sets', label: 'Gift Sets' },
    { key: 'sale', label: 'Offers' },
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#141413]">
        <Header
          activeNav={activeFilter}
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          searchQuery={searchQuery}
          userDisplayName={authReady && user ? user.displayName || user.email : null}
          onSearchChange={setSearchQuery}
          onNavigateCategory={handleNavigateCategory}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenAccount={(tab = 'orders') => {
            setAccountTab(tab);
            setIsAccountOpen(true);
          }}
          onLogoClick={() => {
            setActiveFilter('all');
            setSearchQuery('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main className="flex-1">
          {/* 1. Full-Bleed Editorial Hero Slider (mirrors reference screen recording) */}
          <section className="relative w-full h-[74vh] min-h-[480px] max-h-[760px] overflow-hidden bg-[#141413]">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  idx === heroIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <SafeImage
                  src={slide.image}
                  alt={slide.headline}
                  className={`w-full h-full object-cover ${slide.objectPosition}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
              </div>
            ))}

            {/* Foreground hero copy */}
            <div className="relative z-20 h-full max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 flex flex-col justify-end pb-14 sm:pb-20">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#EBD699] mb-3">
                  {activeSlide.kicker}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-medium text-white leading-[1.06] tracking-tight">
                  {activeSlide.headline}
                </h1>
                <p className="text-sm sm:text-base text-white/88 mt-4 leading-relaxed max-w-md">
                  {activeSlide.subcopy}
                </p>
                <div className="mt-7 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleNavigateCategory(activeSlide.ctaCategory, 'shop')}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-[#0A0A0A] hover:bg-[#F6EED8] text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              {/* Minimal slide controls & dots */}
              <div className="absolute right-5 sm:right-6 lg:right-10 bottom-6 sm:bottom-8 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`View campaign slide ${idx + 1}`}
                      className={`h-1.5 transition-all cursor-pointer ${
                        idx === heroIndex ? 'w-8 bg-[#C69C2D]' : 'w-2 bg-white/55 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
                <div className="hidden sm:flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((idx) => (idx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                    }
                    aria-label="Previous slide"
                    className="w-8 h-8 border border-white/40 hover:border-white text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((idx) => (idx + 1) % HERO_SLIDES.length)}
                    aria-label="Next slide"
                    className="w-8 h-8 border border-white/40 hover:border-white text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Black Divider Bar ("SHOP BY CATEGORY" matching reference) */}
          <div className="bg-[#0A0A0A] text-white py-3.5 text-center">
            <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
              Shop by Category
            </span>
          </div>

          {/* 3. Edge-to-Edge 2x2 Category Photography Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2" aria-label="Shop by Category">
            {CATEGORY_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleNavigateCategory(tile.id, 'shop')}
                className="group relative aspect-[16/10] sm:aspect-[16/10] overflow-hidden bg-[#161513] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69C2D]"
              >
                <SafeImage
                  src={tile.image}
                  alt={tile.title}
                  className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${tile.objectPosition}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/5" />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 flex items-end justify-between">
                  <div>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-white font-medium tracking-wide leading-none">
                      {tile.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/80 mt-2">{tile.subtitle}</p>
                  </div>
                  <ArrowRight
                    className="w-5 h-5 text-white/85 group-hover:translate-x-1 transition-transform shrink-0 mb-1"
                    strokeWidth={1.6}
                  />
                </div>
              </button>
            ))}
          </section>

          {/* 4. Signature Gold Divider Bar ("SHOP OUR COLLECTIONS" echoing reference accent strip) */}
          <div className="bg-[#C69C2D] text-[#0A0A0A] py-3.5 text-center">
            <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
              Shop Our Collections
            </span>
          </div>

          {/* 5. Exclusive Reserve Split Banner (Obsidian black + logo + campaign photography) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 bg-[#0A0A0A] text-white">
            <div className="px-8 sm:px-12 lg:px-16 py-14 lg:py-20 flex flex-col justify-center items-start">
              <SafeImage
                src={BRAND_LOGO}
                alt="Tonia Luxe Prestige — Where Lux Meets Fragrance"
                className="w-44 sm:w-56 h-auto object-contain mb-7 select-none"
              />
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white font-medium leading-tight max-w-md">
                Private Reserve Extraits
              </h2>
              <p className="text-sm text-white/75 leading-relaxed mt-4 max-w-md">
                Small-batch compositions macerated for six weeks and bottled at 30% pure perfume oil
                for remarkable warmth, depth, and lasting skin sillage.
              </p>
              <button
                type="button"
                onClick={() => handleNavigateCategory('oud', 'shop')}
                className="mt-7 px-7 py-3.5 bg-[#C69C2D] hover:bg-[#D8B045] text-[#0A0A0A] text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
              >
                Explore Private Reserve
              </button>
            </div>
            <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[460px] overflow-hidden">
              <SafeImage
                src={CAMPAIGN_IMAGES.editorialVelvetOud}
                alt="Tonia Luxe Prestige Private Reserve flacons on dark marble"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </section>

          {/* 6. Featured Collection & Interactive Shop Grid */}
          <section
            id="shop"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20 scroll-mt-20"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E8E5DF]">
              <div>
                <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#9A7416] mb-1.5">
                  The Fragrance Wardrobe
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#0A0A0A]">
                  {activeFilter === 'all'
                    ? 'Signature Collection'
                    : filterTabs.find((t) => t.key === activeFilter)?.label}
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  {filterTabs.map((tab) => {
                    const active = activeFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveFilter(tab.key)}
                        className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0A0A0A] text-white'
                            : 'text-[#625F58] hover:text-[#0A0A0A] hover:bg-[#F7F6F3]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <select
                  value={sortBy}
                  aria-label="Sort fragrances"
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="h-9 px-3 text-xs border border-[#E8E5DF] bg-white text-[#141413] focus:outline-none focus:border-[#0A0A0A] shrink-0"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {searchQuery.trim() && (
              <div className="pt-5 flex items-center justify-between text-xs text-[#625F58]">
                <span>
                  Showing <strong className="text-[#141413] tabular-nums">{filteredProducts.length}</strong>{' '}
                  result{filteredProducts.length === 1 ? '' : 's'} for &ldquo;{searchQuery}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="underline hover:text-[#0A0A0A] cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center">
                <h3 className="font-serif text-3xl text-[#141413] mb-2">
                  No fragrances match your filter
                </h3>
                <p className="text-sm text-[#625F58] mb-6">
                  Clear your search or view the complete Tonia Luxe Prestige collection.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
                >
                  Show All Scents
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10 lg:gap-y-14">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onSelect={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            )}
          </section>

          {/* 7. Full-Bleed Closing Campaign Banner ("WHERE LUX MEETS FRAGRANCE") */}
          <section
            id="maison"
            className="relative w-full h-[52vh] min-h-[380px] max-h-[540px] overflow-hidden bg-[#0A0A0A]"
          >
            <SafeImage
              src={CAMPAIGN_IMAGES.heroCampaign}
              alt="Where Lux Meets Fragrance — Tonia Luxe Prestige"
              className="w-full h-full object-cover object-[50%_20%]"
            />
            <div className="absolute inset-0 bg-black/58" />
            <div className="relative z-10 h-full max-w-3xl mx-auto px-6 flex flex-col items-center justify-center text-center">
              <SafeImage
                src={BRAND_CROWN_GOLD}
                alt=""
                className="w-12 sm:w-14 h-auto object-contain mb-4 opacity-95"
              />
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] text-white font-medium tracking-tight leading-tight">
                Where Lux Meets Fragrance
              </h2>
              <p className="text-sm text-white/82 mt-4 max-w-lg leading-relaxed">
                Authentic batch-verified scents with complimentary gift wrapping, same-day Lagos
                dispatch, and insured delivery nationwide.
              </p>
              <button
                type="button"
                onClick={() => handleNavigateCategory('all', 'shop')}
                className="mt-8 px-8 py-3.5 bg-white text-[#0A0A0A] hover:bg-[#F6EED8] text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                Shop Now
              </button>
            </div>
          </section>
        </main>

        <Footer
          user={user}
          onOpenInfo={setInfoModal}
          onOpenAccount={() => {
            setAccountTab('orders');
            setIsAccountOpen(true);
          }}
        />

        {/* Drawers & Modals */}
        <ProductDetailModal
          product={selectedProduct}
          isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
          onClose={() => setSelectedProduct(null)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          promoCode={promoCode}
          onApplyPromo={setPromoCode}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
        />

        <CheckoutModal
          isOpen={isCheckoutOpen}
          user={user}
          profile={profile}
          items={cart}
          promoCode={promoCode}
          onClose={() => setIsCheckoutOpen(false)}
          onSignIn={handleSignIn}
          onOrderComplete={handleOrderComplete}
          onViewOrders={() => {
            setAccountTab('orders');
            setIsAccountOpen(true);
          }}
        />

        <AccountDrawer
          isOpen={isAccountOpen}
          initialTab={accountTab}
          user={user}
          profile={profile}
          orders={orders}
          wishlistIds={wishlistIds}
          onClose={() => setIsAccountOpen(false)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onRefreshOrders={async () => {
            if (user) {
              const refreshed = await getUserOrders(user.uid);
              setOrders(refreshed);
            }
          }}
          onRefreshProfile={async () => {
            if (user) {
              const refreshed = await getUserProfile(user.uid);
              setProfile(refreshed);
            }
          }}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={setSelectedProduct}
        />

        <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />

        {/* Discreet Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-[#0A0A0A] text-white px-5 py-3 text-xs font-medium tracking-wide flex items-center gap-2 shadow-xl"
          >
            <Check className="w-3.5 h-3.5 text-[#C69C2D] shrink-0" strokeWidth={2.2} />
            <span className="whitespace-nowrap">{toast}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
