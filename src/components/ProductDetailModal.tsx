import { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { formatNaira } from '../data/products';
import { Product, ProductSizeOption } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: ProductSizeOption, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailModalProps) {
  const [sizeIndex, setSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSizeIndex(product.defaultSizeIndex ?? 0);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const selectedSize = product.sizes[sizeIndex] ?? product.sizes[0];
  const hasDiscount =
    selectedSize.compareAtPrice !== undefined && selectedSize.compareAtPrice > selectedSize.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-4xl overflow-y-auto grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 hover:bg-[#0A0A0A] hover:text-white text-[#141413] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.6} />
        </button>

        {/* Left: Studio fragrance photo */}
        <div className="bg-[#F7F6F3] aspect-[4/4] md:aspect-auto md:min-h-[540px] relative overflow-hidden">
          <SafeImage
            src={product.image}
            alt={`${product.name} studio bottle`}
            fallbackTitle={product.name}
            className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'}`}
            style={product.imageFilter ? { filter: product.imageFilter } : undefined}
            loading="eager"
          />
        </div>

        {/* Right: Contiguous purchase module */}
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col">
          <div className="flex items-center gap-2 text-xs text-[#625F58] mb-2">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.concentration}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.sku}</span>
          </div>

          <h2 id="pdp-title" className="font-serif text-3xl sm:text-4xl text-[#0A0A0A] leading-tight">
            {product.name}
          </h2>

          <div className="flex items-baseline gap-3 mt-3 tabular-nums">
            <span className={`text-2xl font-semibold ${hasDiscount ? 'text-[#A8201A]' : 'text-[#141413]'}`}>
              {formatNaira(selectedSize.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-[#8E8A82] line-through">
                {formatNaira(selectedSize.compareAtPrice!)}
              </span>
            )}
            <span className="ml-auto text-xs text-[#2D6A4F] font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" strokeWidth={2} />
              In stock ({product.stock})
            </span>
          </div>

          <p className="text-sm text-[#52504C] leading-relaxed mt-5">{product.description}</p>

          {/* Size selector */}
          <div className="mt-6">
            <span className="block text-xs font-medium tracking-[0.06em] uppercase text-[#625F58] mb-2.5">
              Select Volume
            </span>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size, idx) => (
                <button
                  key={size.label}
                  type="button"
                  onClick={() => setSizeIndex(idx)}
                  className={`px-4 py-2.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    idx === sizeIndex
                      ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                      : 'border-[#E8E5DF] bg-white text-[#141413] hover:border-[#0A0A0A]'
                  }`}
                >
                  {size.label} — {formatNaira(size.price)}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="mt-6 flex items-stretch gap-3">
            <div className="flex items-center border border-[#E8E5DF] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-12 flex items-center justify-center text-[#141413] hover:bg-[#F7F6F3] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-12 flex items-center justify-center text-[#141413] hover:bg-[#F7F6F3] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedSize, quantity);
                onClose();
              }}
              className="flex-1 h-12 bg-[#0A0A0A] hover:bg-[#232220] text-white text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap px-4"
            >
              Add to Bag · {formatNaira(selectedSize.price * quantity)}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="w-12 h-12 border border-[#E8E5DF] hover:border-[#0A0A0A] flex items-center justify-center text-[#141413] transition-colors cursor-pointer shrink-0"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-[#A8201A] text-[#A8201A]' : ''}`}
                strokeWidth={1.6}
              />
            </button>
          </div>

          {/* Olfactory pyramid */}
          <div className="mt-7 pt-6 border-t border-[#E8E5DF] space-y-3 text-xs">
            <h3 className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#141413]">
              Olfactory Pyramid
            </h3>
            <div className="grid grid-cols-[72px_1fr] gap-y-2.5 text-[#52504C]">
              <span className="font-medium text-[#141413]">Top</span>
              <span>{product.notes.top.join(' · ')}</span>
              <span className="font-medium text-[#141413]">Heart</span>
              <span>{product.notes.heart.join(' · ')}</span>
              <span className="font-medium text-[#141413]">Base</span>
              <span>{product.notes.base.join(' · ')}</span>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#F2EFEA]">
              <div>
                <span className="block text-[11px] text-[#8E8A82]">Longevity</span>
                <span className="font-medium text-[#141413]">{product.longevity}</span>
              </div>
              <div>
                <span className="block text-[11px] text-[#8E8A82]">Projection</span>
                <span className="font-medium text-[#141413]">{product.projection}</span>
              </div>
              <div>
                <span className="block text-[11px] text-[#8E8A82]">Wear</span>
                <span className="font-medium text-[#141413]">{product.season}</span>
              </div>
            </div>
          </div>

          {/* Authenticity & dispatch */}
          <div className="mt-6 pt-4 border-t border-[#F2EFEA] flex flex-col gap-2 text-xs text-[#625F58]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#9A7416] shrink-0" strokeWidth={1.6} />
              <span>Sealed batch-verified authentic fragrance</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#9A7416] shrink-0" strokeWidth={1.6} />
              <span>Same-day Lagos dispatch &amp; insured nationwide delivery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
