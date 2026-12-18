import { useEffect, useRef, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BRAND_CROWN_FOIL } from '../data/products';
import { ProductCategory } from '../types/store';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  activeNav: string;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  userDisplayName: string | null;
  onSearchChange: (q: string) => void;
  onNavigateCategory: (cat: ProductCategory | 'all' | 'new' | 'sale', sectionId: string) => void;
  onOpenCart: () => void;
  onOpenAccount: (tab?: 'profile' | 'orders' | 'wishlist' | 'admin') => void;
  onLogoClick: () => void;
}

export function Header({
  activeNav,
  cartCount,
  wishlistCount,
  searchQuery,
  userDisplayName,
  onSearchChange,
  onNavigateCategory,
  onOpenCart,
  onOpenAccount,
  onLogoClick,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  const navItems: Array<{
    key: string;
    label: string;
    cat: ProductCategory | 'all' | 'new' | 'sale';
    sectionId: string;
    accent?: boolean;
  }> = [
    { key: 'new', label: 'New In', cat: 'new', sectionId: 'shop' },
    { key: 'all', label: 'Shop', cat: 'all', sectionId: 'shop' },
    { key: 'sets', label: 'Gift Sets', cat: 'sets', sectionId: 'shop' },
    { key: 'sale', label: 'Offers', cat: 'sale', sectionId: 'shop', accent: true },
    { key: 'about', label: 'Maison', cat: 'all', sectionId: 'maison' },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    setMobileMenuOpen(false);
    if (item.key === 'about') {
      document.getElementById('maison')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigateCategory(item.cat, item.sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E8E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand lockup */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onLogoClick();
          }}
          className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
          aria-label="Tonia Luxe Prestige Home"
        >
          <SafeImage
            src={BRAND_CROWN_FOIL}
            alt=""
            className="h-6 sm:h-7 w-auto object-contain shrink-0 -mt-0.5"
            loading="eager"
          />
          <span className="font-serif text-xl sm:text-[23px] font-semibold tracking-tight text-[#0A0A0A] whitespace-nowrap shrink-0">
            Tonia Luxe Prestige
          </span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`relative text-[13px] font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D] ${
                  item.accent
                    ? 'text-[#A8201A] hover:text-[#7D1510]'
                    : isActive
                      ? 'text-[#0A0A0A]'
                      : 'text-[#625F58] hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#0A0A0A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
            aria-label={searchOpen ? 'Close search' : 'Search fragrances'}
          >
            {searchOpen ? <X className="w-[19px] h-[19px]" strokeWidth={1.6} /> : <Search className="w-[19px] h-[19px]" strokeWidth={1.6} />}
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount('wishlist')}
            className="relative hidden sm:flex w-10 h-10 items-center justify-center text-[#141413] hover:text-[#9A7416] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
            aria-label={`Saved wishlist (${wishlistCount})`}
          >
            <Heart className="w-[19px] h-[19px]" strokeWidth={1.6} />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1 min-w-[16px] h-4 px-1 bg-[#C69C2D] text-[#0A0A0A] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount('orders')}
            className="w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
            aria-label={userDisplayName ? `Account: ${userDisplayName}` : 'Sign in or view orders'}
            title={userDisplayName ? userDisplayName : 'Account & Orders'}
          >
            <User className="w-[19px] h-[19px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
            aria-label={`Shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.6} />
            <span className="absolute top-1.5 right-1 min-w-[16px] h-4 px-1 bg-[#0A0A0A] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-[#141413] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" strokeWidth={1.6} /> : <Menu className="w-5 h-5" strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {/* Expandable search bar */}
      {searchOpen && (
        <div className="border-t border-[#E8E5DF] bg-white px-4 sm:px-6 lg:px-10 py-3">
          <div className="max-w-2xl mx-auto flex items-center gap-3 border-b border-[#0A0A0A] pb-2">
            <Search className="w-4 h-4 text-[#625F58] shrink-0" strokeWidth={1.6} />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (e.target.value.trim()) {
                  const el = document.getElementById('shop');
                  if (el && window.scrollY < 200) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }
              }}
              placeholder="Search by fragrance name, oud, neroli, vanilla, gift set..."
              className="w-full text-sm text-[#141413] placeholder:text-[#8E8A82] bg-transparent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs text-[#625F58] hover:text-[#0A0A0A] whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E5DF] bg-white px-5 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavClick(item)}
              className={`w-full text-left py-3 text-sm font-medium tracking-[0.06em] uppercase border-b border-[#F2EFEA] last:border-b-0 cursor-pointer ${
                item.accent ? 'text-[#A8201A]' : 'text-[#141413]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAccount('wishlist');
            }}
            className="w-full text-left py-3 text-sm font-medium tracking-[0.06em] uppercase text-[#625F58] flex items-center justify-between cursor-pointer"
          >
            <span>Saved Wishlist</span>
            <span className="tabular-nums text-xs">{wishlistCount}</span>
          </button>
        </div>
      )}
    </header>
  );
}
