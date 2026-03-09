import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react'
import { useCart } from '../hooks/useCart'

interface CartPageProps {
  cartHook: ReturnType<typeof useCart>
  onCheckout: () => void
  onContinueShopping: () => void
}

export default function CartPage({ cartHook, onCheckout, onContinueShopping }: CartPageProps) {
  const { items, removeItem, updateQuantity, total } = cartHook

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center page-enter">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 mx-auto mb-6 text-muted-foreground opacity-50" />
          <h2 className="text-2xl font-black text-foreground mb-3">سلتك فارغة</h2>
          <p className="text-muted-foreground mb-8">أضف بعض المنتجات لتبدأ التسوق</p>
          <button
            onClick={onContinueShopping}
            className="px-8 py-3.5 rounded-xl font-bold text-base transition-all hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
              color: 'hsl(240 20% 7%)',
            }}
          >
            تصفح المنتجات
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={onContinueShopping}
            className="p-2 rounded-xl hover:bg-secondary/60 transition-colors"
          >
            <ArrowRight className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-2xl font-black text-foreground">سلة التسوق</h1>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{ background: 'hsl(43 57% 54% / 0.2)', color: 'hsl(var(--primary))' }}
          >
            {cartHook.count} منتج
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Items list */}
          <div className="md:col-span-2 space-y-4">
            {items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="glass-card rounded-2xl p-4 flex gap-4 animate-fade-in"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Image */}
                <div
                  className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0"
                  style={{ background: 'hsl(var(--secondary))' }}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.productNameAr} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">👗</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground text-sm line-clamp-2 mb-1">{item.productNameAr}</h3>
                  <div className="flex gap-2 mb-2">
                    {item.size && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--muted-foreground))' }}>
                        {item.size}
                      </span>
                    )}
                    {item.color && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--muted-foreground))' }}>
                        {item.color}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-black gold-text">{(item.price * item.quantity).toFixed(0)} ر.س</span>
                    <div className="flex items-center gap-2">
                      {/* Quantity controls */}
                      <div className="flex items-center gap-1 glass-card rounded-lg px-2 py-1">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-primary hover:bg-primary/10 rounded transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-primary hover:bg-primary/10 rounded transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item.productId, item.size, item.color)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-destructive/20"
                        style={{ color: 'hsl(var(--destructive))' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="md:col-span-1">
            <div className="glass-card rounded-2xl p-5 sticky top-20">
              <h3 className="font-black text-foreground text-lg mb-5">ملخص الطلب</h3>
              <div className="space-y-3 mb-5">
                {items.map(item => (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate ml-2 max-w-[70%]">
                      {item.productNameAr} ×{item.quantity}
                    </span>
                    <span className="font-medium text-foreground">{(item.price * item.quantity).toFixed(0)} ر.س</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 mb-5" style={{ borderColor: 'hsl(var(--border))' }}>
                <div className="flex justify-between">
                  <span className="font-black text-foreground text-lg">الإجمالي</span>
                  <span className="font-black text-xl gold-text">{total.toFixed(0)} ر.س</span>
                </div>
              </div>
              <button
                onClick={onCheckout}
                className="w-full py-4 rounded-xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
                  color: 'hsl(240 20% 7%)',
                  boxShadow: '0 0 30px hsl(43 57% 54% / 0.4)',
                }}
              >
                متابعة الطلب
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
