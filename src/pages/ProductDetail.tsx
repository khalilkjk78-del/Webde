import { useState, useEffect, useCallback, useMemo } from 'react'
import { ArrowRight, Star, ShoppingBag, CheckCircle, Minus, Plus, Package, Truck, Shield, Sparkles } from 'lucide-react'
import { Product, SiteSettings, parseArr } from '../types'
import toast from 'react-hot-toast'

const API = 'https://6asmxwpx--public-data.functions.blink.new'
const TS = { fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const, background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)', border: '1px solid hsl(43 57% 54% / 0.3)' }

interface Props {
  product: Product
  settings: SiteSettings | null
  onBack: () => void
}

interface Review {
  id: string
  productId: string
  reviewerName?: string
  rating: number
  comment?: string
  createdAt: string
}

interface OrderForm {
  fullName: string
  phone: string
  state: string
  city: string
  message: string
  discountCode: string
  size: string
  color: string
  quantity: number
}

const ALGERIA_STATES = [
  'أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة',
  'تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة',
  'سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر',
  'ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت',
  'الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تيموشنت',
  'غرداية','غليزان'
]

// Memoized Stars component
const Stars = React.memo(({ value, onChange, size = 22, interactive = false }: {
  value: number; onChange?: (v: number) => void; size?: number; interactive?: boolean
}) => {
  const [hover, setHover] = useState(0)
  return (
    <div style={{ display: 'flex', gap: 3, direction: 'ltr' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s}
          style={{
            fontSize: size,
            cursor: interactive ? 'pointer' : 'default',
            transition: 'transform 0.15s',
            transform: s <= (hover || value) ? 'scale(1.15)' : 'scale(1)',
            color: s <= (hover || value) ? 'hsl(43 80% 58%)' : 'hsl(var(--border))',
          }}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onChange?.(s)}
        >★</span>
      ))}
    </div>
  )
})
Stars.displayName = 'Stars'

export default function ProductDetailPage({ product, settings, onBack }: Props) {
  const images = useMemo(() => parseArr(product.images as string), [product.images])
  const sizes = useMemo(() => parseArr(product.sizes as string), [product.sizes])
  const colors = useMemo(() => parseArr(product.colors as string), [product.colors])

  const [activeImage, setActiveImage] = useState(0)
  const [reviews, setReviews] = useState<Review[]>([])
  const [step, setStep] = useState<'detail' | 'order' | 'success'>('detail')
  const [orderForm, setOrderForm] = useState<OrderForm>({
    fullName: '', phone: '', state: '', city: '', message: '',
    discountCode: '', size: sizes[0] || '', color: colors[0] || '', quantity: 1,
  })
  const [submitting, setSubmitting] = useState(false)
  const [discountApplied, setDiscountApplied] = useState<{ code: string; pct: number } | null>(null)
  const [checkingCode, setCheckingCode] = useState(false)

  const hasDiscount = useMemo(() => product.originalPrice && Number(product.originalPrice) > Number(product.price), [product.originalPrice, product.price])
  const discountPct = useMemo(() => {
    if (!hasDiscount || !product.originalPrice) return 0
    return Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
  }, [hasDiscount, product.originalPrice, product.price])
  
  const basePrice = Number(product.price)
  const codeDiscount = useMemo(() => discountApplied ? basePrice * (discountApplied.pct / 100) : 0, [discountApplied, basePrice])
  const finalPrice = useMemo(() => Math.round((basePrice - codeDiscount) * orderForm.quantity), [basePrice, codeDiscount, orderForm.quantity])
  const avgRating = useMemo(() => reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0, [reviews])

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  // Load reviews
  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`${API}?action=load`)
      const data = await res.json()
      const allReviews = (data.reviews || []) as Review[]
      setReviews(allReviews.filter(r => r.productId === product.id))
    } catch {}
  }, [product.id])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  const applyCode = useCallback(async () => {
    if (!orderForm.discountCode.trim()) return
    setCheckingCode(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'validateCode', data: { code: orderForm.discountCode.trim().toUpperCase() } }),
      })
      const data = await res.json()
      if (data.valid) {
        setDiscountApplied({ code: orderForm.discountCode.trim().toUpperCase(), pct: data.discountPercent })
        toast.success(`تم تطبيق خصم ${data.discountPercent}% 🎉`, { style: TS })
      } else {
        const msgs: Record<string, string> = { invalid: 'الكود غير صحيح', inactive: 'الكود غير نشط', exhausted: 'انتهت مرات استخدام هذا الكود' }
        toast.error(msgs[data.error] || 'الكود غير صالح', { style: TS })
      }
    } catch {
      toast.error('حدث خطأ', { style: TS })
    } finally {
      setCheckingCode(false)
    }
  }, [orderForm.discountCode])

  const submitOrder = useCallback(async () => {
    if (!orderForm.fullName.trim() || !orderForm.phone.trim() || !orderForm.state || !orderForm.city.trim()) {
      toast.error('يرجى ملء جميع الحقول المطلوبة', { style: TS })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createOrder',
          data: {
            productId: product.id,
            productName: product.nameAr || product.name,
            fullName: orderForm.fullName.trim(),
            phone: orderForm.phone.trim(),
            state: orderForm.state,
            city: orderForm.city.trim(),
            message: orderForm.message.trim(),
            size: orderForm.size,
            color: orderForm.color,
            quantity: orderForm.quantity,
            discountCode: discountApplied?.code || '',
            finalPrice,
            status: 'pending',
          },
        }),
      })
      const data = await res.json()
      if (data.result) {
        setStep('success')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        throw new Error()
      }
    } catch {
      toast.error('حدث خطأ أثناء إرسال الطلب، يرجى المحاولة لاحقاً', { style: TS })
    } finally {
      setSubmitting(false)
    }
  }, [orderForm, product, discountApplied, finalPrice])

  // Success Screen
  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 page-enter animate-fade-in" style={{ background: 'var(--gradient-dark)' }}>
        <div className="w-full max-w-md text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce" style={{ background: 'hsl(142 70% 45% / 0.15)', border: '2px solid hsl(142 70% 45% / 0.3)' }}>
            <CheckCircle className="w-12 h-12" style={{ color: 'hsl(142 70% 45%)' }} />
          </div>
          <h1 className="text-3xl font-black text-foreground mb-3 gold-text-static">تم إرسال طلبك! 🎉</h1>
          <p className="text-muted-foreground mb-2 text-lg">شكراً لك</p>
          <p className="text-muted-foreground mb-4">سيتم التواصل معك قريباً عبر الهاتف لتأكيد الطلب</p>
          <p className="text-sm font-bold mb-8 p-4 rounded-xl" style={{ color: 'hsl(43 65% 54%)', background: 'hsl(43 65% 54% / 0.1)' }}>
            {product.nameAr} × {orderForm.quantity} — {finalPrice.toLocaleString()} ر.س
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={onBack} className="px-8 py-3.5 rounded-xl font-bold transition-all hover:scale-105" style={{ background: 'var(--gradient-gold-soft)', color: 'hsl(225 35% 4%)' }}>
              العودة للمتجر
            </button>
            {settings?.whatsappNumber && (
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/\+/g, '')}?text=مرحبا، أريد تأكيد طلبي: ${product.nameAr}`} target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-xl font-bold transition-all hover:scale-105" style={{ background: 'hsl(142 70% 45% / 0.15)', color: 'hsl(142 70% 45%)', border: '1px solid hsl(142 70% 45% / 0.3)' }}>
                واتساب
              </a>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Order Form
  if (step === 'order') {
    const inp = (label: string, key: keyof OrderForm, placeholder = '', type = 'text', required = false) => (
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-foreground block">{label} {required && <span className="text-destructive">*</span>}</label>
        <input type={type} className="form-input" placeholder={placeholder} value={orderForm[key] as string} onChange={e => setOrderForm(f => ({ ...f, [key]: e.target.value }))} />
      </div>
    )
    return (
      <div className="min-h-screen page-enter animate-slide-up" style={{ background: 'var(--gradient-dark)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: '1.5rem 1rem 4rem' }}>
          <button onClick={() => setStep('detail')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors font-bold">
            <ArrowRight className="w-4 h-4" /> رجوع
          </button>
          
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg" style={{ background: 'hsl(43 65% 54% / 0.1)' }}>
              <ShoppingBag className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-black text-foreground">تأكيد الطلب</h2>
          </div>

          {/* Summary */}
          <div className="glass-card rounded-2xl p-4 flex items-center gap-4 mb-6">
            {images[0] && <img src={images[0]} alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-foreground text-sm truncate">{product.nameAr}</p>
              <p className="text-xs text-muted-foreground truncate">{orderForm.size && `${orderForm.size} · `}{orderForm.color && `${orderForm.color} · `}كمية: {orderForm.quantity}</p>
            </div>
            <p className="font-black text-lg gold-text-static whitespace-nowrap">{finalPrice.toLocaleString()} ر.س</p>
          </div>

          <div className="glass-premium rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Sparkles size={16} className="text-primary" />
              بيانات التوصيل
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {inp('الاسم الكامل', 'fullName', 'الاسم الكامل', 'text', true)}
              {inp('رقم الهاتف', 'phone', '0555 xxx xxx', 'tel', true)}
            </div>
            <div>
              <label className="text-xs font-bold text-foreground block mb-1.5">الولاية <span className="text-destructive">*</span></label>
              <select className="form-input" value={orderForm.state} onChange={e => setOrderForm(f => ({ ...f, state: e.target.value }))}>
                <option value="">اختر الولاية</option>
                {ALGERIA_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {inp('المدينة / البلدية', 'city', 'اسم المدينة', 'text', true)}
            <div>
              <label className="text-xs font-bold text-foreground block mb-1.5">ملاحظة (اختياري)</label>
              <textarea className="form-input resize-none" rows={2} placeholder="أي تعليمات إضافية..." value={orderForm.message} onChange={e => setOrderForm(f => ({ ...f, message: e.target.value }))} />
            </div>
            
            {/* Discount code */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground block">كود الخصم (اختياري)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="form-input flex-1 uppercase"
                  placeholder="SUMMER20"
                  value={orderForm.discountCode}
                  onChange={e => setOrderForm(f => ({ ...f, discountCode: e.target.value.toUpperCase() }))}
                  disabled={!!discountApplied}
                />
                {!discountApplied ? (
                  <button onClick={applyCode} disabled={checkingCode || !orderForm.discountCode} className="btn-outline-gold px-5">
                    {checkingCode ? '...' : 'تطبيق'}
                  </button>
                ) : (
                  <button onClick={() => { setDiscountApplied(null); setOrderForm(f => ({ ...f, discountCode: '' })) }} className="btn-danger px-5">
                    إلغاء
                  </button>
                )}
              </div>
              {discountApplied && <p className="text-xs font-bold" style={{ color: 'hsl(142 70% 45%)' }}>✓ خصم {discountApplied.pct}% مطبق</p>}
            </div>
          </div>

          {/* Price summary */}
          <div className="glass-card rounded-2xl p-5 mt-5 space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">السعر الأصلي</span><span>{(basePrice * orderForm.quantity).toLocaleString()} ر.س</span></div>
            {codeDiscount > 0 && <div className="flex justify-between text-sm"><span className="text-muted-foreground">خصم الكود</span><span style={{ color: 'hsl(142 70% 45%)' }}>- {Math.round(codeDiscount * orderForm.quantity).toLocaleString()} ر.س</span></div>}
            <div className="gold-divider" />
            <div className="flex justify-between font-black text-xl"><span>المجموع</span><span className="gold-text-static">{finalPrice.toLocaleString()} ر.س</span></div>
          </div>

          <button
            onClick={submitOrder}
            disabled={submitting}
            className="w-full mt-6 py-4 rounded-2xl font-black text-lg transition-all hover:scale-[1.02] disabled:opacity-50"
            style={{ background: 'var(--gradient-gold-soft)', color: 'hsl(225 35% 4%)', boxShadow: '0 8px 30px hsl(43 65% 54% / 0.3)' }}
          >
            {submitting ? 'جارٍ الإرسال...' : 'تأكيد الطلب'}
          </button>
        </div>
      </div>
    )
  }

  // Product Detail
  return (
    <div className="min-h-screen page-enter animate-fade-in" style={{ background: 'var(--gradient-dark)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1.5rem 1rem 4rem' }}>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors font-bold">
          <ArrowRight className="w-4 h-4" /> العودة للمتجر
        </button>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="rounded-2xl overflow-hidden mb-4 aspect-[4/5]" style={{ background: 'hsl(225 22% 9%)', border: '1px solid hsl(var(--border))' }}>
              {images[activeImage] ? (
                <img src={images[activeImage]} alt={product.nameAr} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">👗</div>
              )}
              {discountPct > 0 && <span className="badge-discount absolute top-4 right-4 z-10 text-base px-4 py-2">-{discountPct}%</span>}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)} className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 transition-all hover:scale-105" style={{ border: `2.5px solid ${activeImage === i ? 'hsl(43 65% 54%)' : 'hsl(var(--border))'}`, background: 'hsl(225 22% 9%)' }}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            <div>
              <span className="text-sm font-bold text-primary mb-2 block tracking-wider uppercase">{product.category}</span>
              <h1 className="text-3xl font-black text-foreground mb-3 leading-tight">{product.nameAr || product.name}</h1>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-4xl font-black gold-text-static">{basePrice.toLocaleString()} ر.س</span>
                {hasDiscount && <span className="text-xl text-muted-foreground line-through">{Number(product.originalPrice).toLocaleString()} ر.س</span>}
                {discountPct > 0 && <span className="badge-discount">-{discountPct}%</span>}
              </div>
            </div>

            {avgRating > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-5 h-5" style={{ color: s <= Math.round(avgRating) ? 'hsl(43 80% 58%)' : 'hsl(var(--border))' }} fill={s <= Math.round(avgRating) ? 'hsl(43 80% 58%)' : 'none'} />)}
                </div>
                <span className="text-sm text-muted-foreground font-bold">{avgRating.toFixed(1)} ({reviews.length} تقييم)</span>
              </div>
            )}

            {product.descriptionAr && (
              <p className="text-sm text-muted-foreground leading-relaxed">{product.descriptionAr}</p>
            )}

            {/* Sizes */}
            {sizes.length > 0 && (
              <div>
                <p className="text-sm font-bold text-foreground mb-3">المقاس:</p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(s => (
                    <button key={s} onClick={() => setOrderForm(f => ({ ...f, size: s }))} className="size-swatch" style={{ background: orderForm.size === s ? 'var(--gradient-gold-soft)' : 'hsl(225 22% 9%)', color: orderForm.size === s ? 'hsl(225 35% 4%)' : 'hsl(var(--foreground))', border: orderForm.size === s ? 'none' : '1px solid hsl(var(--border))' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {colors.length > 0 && (
              <div>
                <p className="text-sm font-bold text-foreground mb-3">اللون:</p>
                <div className="flex flex-wrap gap-2">
                  {colors.map(c => (
                    <button key={c} onClick={() => setOrderForm(f => ({ ...f, color: c }))} className="size-swatch" style={{ background: orderForm.color === c ? 'var(--gradient-gold-soft)' : 'hsl(225 22% 9%)', color: orderForm.color === c ? 'hsl(225 35% 4%)' : 'hsl(var(--foreground))', border: orderForm.color === c ? 'none' : '1px solid hsl(var(--border))' }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="text-sm font-bold text-foreground mb-3">الكمية:</p>
              <div className="flex items-center gap-4">
                <button onClick={() => setOrderForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))} className="btn-ghost p-3 rounded-xl" style={{ background: 'hsl(225 22% 9%)', border: '1px solid hsl(var(--border))' }}>
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-14 text-center font-black text-2xl text-foreground">{orderForm.quantity}</span>
                <button onClick={() => setOrderForm(f => ({ ...f, quantity: Math.min(product.stock || 99, f.quantity + 1) }))} className="btn-ghost p-3 rounded-xl" style={{ background: 'hsl(225 22% 9%)', border: '1px solid hsl(var(--border))' }}>
                  <Plus className="w-4 h-4" />
                </button>
                <span className="text-xs text-muted-foreground font-bold">المخزون: {product.stock}</span>
              </div>
            </div>

            <button
              onClick={() => setStep('order')}
              disabled={product.stock === 0}
              className="w-full py-5 rounded-2xl font-black text-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              style={{ background: 'var(--gradient-gold-soft)', color: 'hsl(225 35% 4%)', boxShadow: '0 8px 30px hsl(43 65% 54% / 0.3)' }}
            >
              {product.stock === 0 ? 'نفذ من المخزون' : <span className="flex items-center justify-center gap-3"><ShoppingBag className="w-6 h-6" /> اطلب الآن</span>}
            </button>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mt-4">
              {[
                { icon: <Truck className="w-5 h-5" />, label: 'شحن سريع' },
                { icon: <Shield className="w-5 h-5" />, label: 'ضمان الجودة' },
                { icon: <Package className="w-5 h-5" />, label: 'تغليف آمن' },
              ].map((f, i) => (
                <div key={i} className="glass-card rounded-xl p-4 text-center hover:border-primary/30 transition-colors">
                  <div className="flex justify-center mb-2" style={{ color: 'hsl(43 65% 54%)' }}>{f.icon}</div>
                  <p className="text-xs font-bold text-foreground">{f.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mt-12">
            <h3 className="text-2xl font-black text-foreground mb-6 flex items-center gap-2">
              <Star className="w-6 h-6 text-primary" />
              التقييمات ({reviews.length})
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {reviews.slice(0, 6).map(r => (
                <div key={r.id} className="glass-card rounded-xl p-5 hover:border-primary/30 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-foreground text-lg">{r.reviewerName || 'عميل'}</p>
                    <div className="flex">
                      {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4" style={{ color: s <= r.rating ? 'hsl(43 80% 58%)' : 'hsl(var(--border))' }} fill={s <= r.rating ? 'hsl(43 80% 58%)' : 'none'} />)}
                    </div>
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Import React
import React from 'react'
