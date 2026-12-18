import { useEffect, useState } from 'react';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, formatNaira, PROMO_CODES } from '../data/products';
import { CartItem } from '../types/store';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onClose: () => void;
  onUpdateQuantity: (itemKey: string, nextQty: number) => void;
  onRemoveItem: (itemKey: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  promoCode,
  onApplyPromo,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = activePromo ? Math.round(subtotal * activePromo.discountRate) : 0;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      onApplyPromo('');
      setPromoError('');
      return;
    }
    if (!PROMO_CODES[code]) {
      setPromoError('Invalid code. Try PRESTIGE10 for 10% off.');
      return;
    }
    onApplyPromo(code);
    setPromoError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8E5DF] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#0A0A0A]">Shopping Bag</h2>
            <p className="text-xs text-[#625F58] tabular-nums">
              {items.reduce((acc, i) => acc + i.quantity, 0)} item
              {items.reduce((acc, i) => acc + i.quantity, 0) === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F6F3] border-b border-[#E8E5DF]">
            <p className="text-xs text-[#141413] mb-2">
              {amountToFreeShipping === 0
                ? 'Your order qualifies for complimentary insured delivery.'
                : `Add ${formatNaira(amountToFreeShipping)} more for complimentary delivery.`}
            </p>
            <div className="h-1 bg-[#E8E5DF] overflow-hidden">
              <div
                className="h-full bg-[#C69C2D] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#C69C2D] mb-4" strokeWidth={1.3} />
              <h3 className="font-serif text-2xl text-[#141413] mb-2">Your bag is empty</h3>
              <p className="text-sm text-[#625F58] max-w-xs mb-6">
                Explore our signature Extrait de Parfum collection and curated gift coffrets.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#F2EFEA]">
              {items.map((item) => (
                <li key={item.itemKey} className="py-4 flex gap-4">
                  <div className="w-20 h-24 bg-[#F7F6F3] shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-[#141413] truncate">{item.title}</h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.itemKey)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#8E8A82] hover:text-[#A8201A] p-0.5 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <span className="text-xs text-[#625F58] mt-0.5">{item.size}</span>

                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-[#E8E5DF]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.itemKey, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F7F6F3] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.itemKey, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F7F6F3] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        {formatNaira(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals & checkout */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E8E5DF] bg-[#FAFAF8] space-y-4">
            <form onSubmit={handlePromoSubmit} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Privilege code (e.g. PRESTIGE10)"
                className="flex-1 h-10 px-3 text-xs border border-[#E8E5DF] bg-white focus:outline-none focus:border-[#0A0A0A]"
              />
              <button
                type="submit"
                className="px-4 h-10 border border-[#0A0A0A] text-xs font-medium text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Apply
              </button>
            </form>
            {promoError && <p className="text-xs text-[#A8201A]">{promoError}</p>}
            {activePromo && (
              <div className="flex items-center justify-between text-xs text-[#2D6A4F]">
                <span>{activePromo.label} ({promoCode})</span>
                <button
                  type="button"
                  onClick={() => {
                    onApplyPromo('');
                    setPromoInput('');
                  }}
                  className="underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#625F58]">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2D6A4F]">
                  <span>Discount</span>
                  <span>−{formatNaira(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-[#0A0A0A] text-base pt-2 border-t border-[#E8E5DF]">
                <span>Estimated Total</span>
                <span>{formatNaira(Math.max(0, subtotal - discount))}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full h-12 bg-[#0A0A0A] hover:bg-[#232220] text-white text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
            >
              Proceed to Secure Checkout
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#625F58]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9A7416]" strokeWidth={1.6} />
              <span>Encrypted checkout · Verified authenticity guarantee</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
