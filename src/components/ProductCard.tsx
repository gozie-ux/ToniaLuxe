import { Heart, Plus } from 'lucide-react';
import { formatNaira } from '../data/products';
import { Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const defaultSize = product.sizes[product.defaultSizeIndex] ?? product.sizes[0];
  const hasDiscount =
    defaultSize.compareAtPrice !== undefined && defaultSize.compareAtPrice > defaultSize.price;
  const discountPct = hasDiscount
    ? Math.round(((defaultSize.compareAtPrice! - defaultSize.price) / defaultSize.compareAtPrice!) * 100)
    : 0;

  return (
    <article className="group flex flex-col bg-white">
      {/* Studio backdrop image container */}
      <div className="relative aspect-[3/4] w-full bg-[#F7F6F3] overflow-hidden mb-3.5">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69C2D]"
          aria-label={`View details for ${product.name}`}
        >
          <SafeImage
            src={product.image}
            alt={`${product.name} — ${product.concentration}`}
            fallbackTitle={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
              product.imagePosition ?? 'object-center'
            }`}
            style={product.imageFilter ? { filter: product.imageFilter } : undefined}
          />
        </button>

        {/* Wishlist button top-right matching reference */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-9 h-9 bg-white/85 backdrop-blur-[2px] flex items-center justify-center text-[#141413] hover:text-[#A8201A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C2D]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-[#A8201A] text-[#A8201A]' : ''}`}
            strokeWidth={1.6}
          />
        </button>

        {/* Quick add strip revealed gently on hover (always accessible via button below on touch) */}
        <div className="hidden sm:block absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="w-full py-2.5 px-4 bg-[#0A0A0A]/92 hover:bg-[#0A0A0A] text-white text-xs font-medium tracking-[0.06em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Add {defaultSize.label}</span>
          </button>
        </div>
      </div>

      {/* Zero-pill quiet metadata */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-[11px] text-[#625F58] mb-1 truncate">
          <span>{product.concentration}</span>
          <span aria-hidden="true">·</span>
          <span>{defaultSize.label}</span>
          {hasDiscount && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#A8201A] font-medium">Save {discountPct}%</span>
            </>
          )}
          {!hasDiscount && product.isLimited && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A7416] font-medium">Limited</span>
            </>
          )}
          {!hasDiscount && !product.isLimited && product.isNew && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#141413] font-medium">New</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-medium text-[15px] text-[#141413] hover:text-[#9A7416] transition-colors leading-snug cursor-pointer"
        >
          {product.name}
        </button>

        <p className="text-xs text-[#625F58] mt-0.5 line-clamp-1">{product.subtitle}</p>

        {/* Price baseline aligned across rows */}
        <div className="mt-auto pt-2.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span
              className={`text-[15px] font-semibold ${
                hasDiscount ? 'text-[#A8201A]' : 'text-[#141413]'
              }`}
            >
              {formatNaira(defaultSize.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#8E8A82] line-through">
                {formatNaira(defaultSize.compareAtPrice!)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="sm:hidden text-xs font-medium text-[#141413] underline underline-offset-4 py-1 cursor-pointer"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
