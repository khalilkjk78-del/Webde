import { ShoppingCart, Star } from 'lucide-react'
import { Product } from '../types'

interface ProductCardProps {
  product: Product
  onView: (product: Product) => void
  onAddToCart: (product: Product) => void
  avgRating?: number
  reviewCount?: number
}

export default function ProductCard({ product, onView, onAddToCart, avgRating, reviewCount }: ProductCardProps) {
  const images: string[] = typeof product.images === 'string' ? JSON.parse(product.images) : product.images
  const mainImage = images[0]
  const hasDiscount = product.originalPrice && product.originalPrice > product.price
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0
  const isActive = Number(product.isActive) > 0 || product.isActive === true
  const isOutOfStock = product.stock === 0

  if (!isActive) return null

  return (
    <div
      className="product-card group"
      onClick={() => onView(product)}
    >
      {/* Image container */}
      <div className="relative overflow-hidden aspect-[4/5]">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.nameAr}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: 'hsl(240 15% 15%)' }}
          >
            <span className="text-4xl">👗</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="badge-discount">
              -{discountPct}%
            </span>
          )}
          {isOutOfStock && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'hsl(0 60% 30%)', color: 'hsl(0 80% 85%)' }}
            >
              نفذ المخزون
            </span>
          )}
          {Number(product.isFeatured) > 0 && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'var(--gradient-gold)', color: 'hsl(240 20% 7%)' }}
            >
              مميز
            </span>
          )}
        </div>

        {/* Quick add button overlay */}
        {!isOutOfStock && (
          <div
            className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
          >
            <button
              onClick={e => {
                e.stopPropagation()
                onAddToCart(product)
              }}
              className="w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
                color: 'hsl(240 20% 7%)',
                boxShadow: '0 4px 16px hsl(43 57% 54% / 0.4)',
              }}
            >
              <ShoppingCart className="w-4 h-4" />
              أضف للسلة
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs font-medium mb-1.5" style={{ color: 'hsl(var(--primary))' }}>
          {product.category}
        </p>

        {/* Name */}
        <h3 className="font-bold text-base leading-snug mb-1 line-clamp-2 text-foreground">
          {product.nameAr}
        </h3>

        {/* Rating */}
        {avgRating !== undefined && reviewCount !== undefined && reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <Star
                  key={s}
                  className="w-3 h-3"
                  fill={s <= Math.round(avgRating) ? 'hsl(43 80% 55%)' : 'none'}
                  stroke={s <= Math.round(avgRating) ? 'hsl(43 80% 55%)' : 'hsl(240 10% 40%)'}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">({reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-black text-lg gold-text">
            {product.price.toFixed(0)} ر.س
          </span>
          {hasDiscount && (
            <span className="text-sm line-through text-muted-foreground">
              {product.originalPrice!.toFixed(0)} ر.س
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
