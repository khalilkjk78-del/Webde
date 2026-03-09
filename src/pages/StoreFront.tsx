import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react'
import { parseArr, EDGE_URL } from '../App'
import type { Product, DiscountCode, SiteSettings } from '../types'
import {
  ShoppingBag, Search, Tag, MessageCircle,
  Instagram, Facebook, Settings, Plus, Minus, X, ChevronRight,
  Star, Sparkles, TrendingUp, Shield, Truck, Zap, Menu
} from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['الكل', 'فساتين', 'بلوزات', 'بناطيل', 'أحذية', 'حقائب', 'إكسسوارات', 'عبايات', 'أخرى']

const toastStyle = {
  fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const,
  background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)',
  border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px',
}

type Review = { id: string; productId: string; reviewerName: string; rating: number; comment: string; createdAt: string }

// ─── Optimized Telegram sender ──────────────────────────────────────────────────────────
async function sendTelegram(token: string, chatId: string, text: string) {
  if (!token || !chatId) return
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    })
  } catch {}
}

// ─── Optimized Stars Component ────────────────────────────────────────────────────────────
const Stars = memo(({ value, onChange, size = 22, interactive = false }: {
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

// ─── Optimized Ticker ───────────────────────────────────────────────────────────────────
const Ticker = memo(({ reviews, bannerText }: { reviews: Review[]; bannerText?: string }) => {
  const items = reviews.length > 0 ? [...reviews, ...reviews] : null
  const defaultText = bannerText || 'مرحباً بكم في متجرنا ✦ شحن سريع لجميع الولايات ✦ جودة مضمونة ✦ أسعار منافسة ✦'
  return (
    <div className="banner-wrap">
      <div className="banner-marquee">
        {items ? items.map((r, i) => (
          <span key={i} style={{ color: 'hsl(43 60% 70%)', fontSize: '0.83rem', margin: '0 2rem' }}>
            ⭐ {r.reviewerName || 'زبون'}: {r.comment || 'منتج رائع!'} {'★'.repeat(r.rating)}
            <span style={{ color: 'hsl(43 65% 54% / 0.5)', margin: '0 0.5rem' }}>✦</span>
          </span>
        )) : (
          <>{[defaultText, defaultText].map((t, i) => (
            <span key={i} style={{ color: 'hsl(43 60% 70%)', fontSize: '0.83rem', margin: '0 3rem' }}>{t}</span>
          ))}</>
        )}
      </div>
    </div>
  )
})
Ticker.displayName = 'Ticker'

// ─── Optimized Navbar ───────────────────────────────────────────────────────────────────
const Navbar = memo(({ storeName, onAdmin, onSearch, onMenuClick, logoUrl, cartCount }: {
  storeName: string; onAdmin: () => void; onSearch: (q: string) => void;
  onMenuClick: () => void; logoUrl?: string; cartCount: number
}) => {
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const handleSearch = useCallback((value: string) => {
    setQ(value)
    onSearch(value)
  }, [onSearch])

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1rem', height: 72, display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Mobile Menu */}
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl hover:bg-secondary/60" aria-label="القائمة">
          <Menu size={20} />
        </button>

        {/* Logo */}
        <button onClick={() => { onSearch(''); setQ(''); setSearchOpen(false) }} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, flex: '0 0 auto' }}>
          {logoUrl ? (
            <img src={logoUrl} alt="logo" style={{ height: 42, width: 42, objectFit: 'contain', borderRadius: 12, border: '2px solid hsl(43 65% 54% / 0.2)' }} />
          ) : (
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--gradient-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', boxShadow: 'var(--shadow-gold-sm)' }}>👑</div>
          )}
          <span className="gold-text-static hidden sm:block" style={{ fontWeight: 900, fontSize: 'clamp(1.1rem, 2.5vw, 1.45rem)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{storeName}</span>
        </button>

        <div style={{ flex: 1, minWidth: 0 }} />

        {/* Desktop Search */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="search-bar w-full">
            <Search className="search-icon" />
            <input
              placeholder="ابحث عن منتج..."
              value={q}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Mobile Search Toggle */}
          <button onClick={() => setSearchOpen(!searchOpen)} className="lg:hidden p-2.5 rounded-xl bg-secondary border" aria-label="بحث">
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>

          {/* Admin */}
          <button onClick={onAdmin} className="p-2.5 rounded-xl bg-secondary border hidden sm:flex items-center justify-center hover:border-primary/50 transition-colors" title="لوحة الإدارة">
            <Settings size={18} className="text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      {searchOpen && (
        <div className="lg:hidden px-4 pb-4 animate-slide-up">
          <div className="search-bar">
            <Search className="search-icon" />
            <input
              placeholder="ابحث عن منتج..."
              value={q}
              onChange={e => handleSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>
      )}
    </header>
  )
})
Navbar.displayName = 'Navbar'

// ─── Optimized Product Card ─────────────────────────────────────────────────────────────
const ProductCard = memo(({ product, reviews, onClick, index }: {
  product: Product; reviews: Review[]; onClick: () => void; index: number
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const imgs = parseArr(product.images as string)
  const [img, setImg] = useState(imgs[0] || '')
  const [isVisible, setIsVisible] = useState(false)

  // Optimized intersection observer
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setIsVisible(true); obs.disconnect() } },
      { threshold: 0.1, rootMargin: '50px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const prRev = reviews.filter(r => r.productId === product.id)
  const avgRat = prRev.length ? prRev.reduce((s, r) => s + r.rating, 0) / prRev.length : 0
  const disc = Number(product.discountPercent) || 0
  const finalPrice = disc > 0 ? Math.round(Number(product.price) * (1 - disc / 100)) : Number(product.price)
  const isFeat = Number(product.isFeatured) > 0

  if (!isVisible) {
    return (
      <div ref={ref} style={{ aspectRatio: '4/5', borderRadius: 20, background: 'hsl(225 22% 9%)' }} />
    )
  }

  return (
    <div
      ref={ref}
      className="product-card scroll-reveal group"
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={onClick}
      onMouseEnter={() => imgs[1] && setImg(imgs[1])}
      onMouseLeave={() => setImg(imgs[0] || '')}
    >
      <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: '4/5' }}>
        <img
          src={img || 'https://placehold.co/400x500/0f0f1a/C9A84C?text=منتج'}
          alt={product.nameAr || product.name}
          className="product-img"
          loading="lazy"
          style={{ willChange: 'transform' }}
        />
        <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 3 }}>
          {disc > 0 && <span className="badge-discount animate-pulse">-{disc}%</span>}
          {isFeat && <span className="badge-featured">⭐ مميز</span>}
        </div>
        {/* Quick Actions Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
          <button className="btn-gold w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
            <ShoppingBag className="w-4 h-4" /> تفاصيل المنتج
          </button>
        </div>
      </div>
      <div style={{ padding: '1rem', position: 'relative', zIndex: 2 }}>
        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--primary))', fontWeight: 700, marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{product.category}</div>
        <h3 style={{ fontWeight: 900, fontSize: '1rem', marginBottom: 8, color: 'hsl(var(--foreground))', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.nameAr || product.name}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span className="gold-text-static" style={{ fontWeight: 900, fontSize: '1.1rem' }}>{finalPrice.toLocaleString()} ر.س</span>
            {disc > 0 && <span style={{ color: 'hsl(var(--muted-foreground))', textDecoration: 'line-through', fontSize: '0.8rem' }}>{Number(product.price).toLocaleString()}</span>}
          </div>
          {avgRat > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'hsl(43 80% 58%)', fontWeight: 700 }}>
              <Star size={14} fill="currentColor" />
              <span>{avgRat.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})
ProductCard.displayName = 'ProductCard'

// ─── Optimized Product Detail ───────────────────────────────────────────────────────────
const ProductDetail = memo(({ product, reviews, discountCodes, settings, onBack }: {
  product: Product; reviews: Review[]; discountCodes: DiscountCode[];
  settings: SiteSettings | null; onBack: () => void
}) => {
  const imgs = parseArr(product.images as string)
  const sizes = parseArr(product.sizes as string)
  const colors = parseArr(product.colors as string)
  
  const [mainImg, setMainImg] = useState(imgs[0] || '')
  const [form, setForm] = useState({ fullName: '', phone: '', state: '', city: '', message: '', size: sizes[0] || '', color: colors[0] || '', quantity: 1, discountCode: '' })
  const [discountApplied, setDiscountApplied] = useState<DiscountCode | null>(null)
  const [tab, setTab] = useState<'order' | 'reviews'>('order')
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)

  const disc = Number(product.discountPercent) || 0
  const basePrice = disc > 0 ? Math.round(Number(product.price) * (1 - disc / 100)) : Number(product.price)
  const codeDisc = discountApplied ? Math.round(basePrice * form.quantity * Number(discountApplied.discountPercent) / 100) : 0
  const finalPrice = basePrice * form.quantity - codeDisc
  const productReviews = reviews.filter(r => r.productId === product.id)
  const avgRating = productReviews.length ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length : 0

  const applyDiscount = useCallback(() => {
    const code = discountCodes.find(c => c.code.toLowerCase() === form.discountCode.toLowerCase() && Number(c.isActive) > 0)
    if (code) { setDiscountApplied(code); toast.success(`✅ خصم ${code.discountPercent}%`, { style: toastStyle }) }
    else toast.error('كود غير صحيح', { style: toastStyle })
  }, [discountCodes, form.discountCode])

  const handleOrder = useCallback(async () => {
    if (!form.fullName.trim() || !form.phone.trim() || !form.state || !form.city.trim()) {
      toast.error('يرجى ملء جميع الحقول المطلوبة', { style: toastStyle }); return
    }
    setSubmitting(true)
    try {
      const res = await fetch(EDGE_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createOrder',
          data: {
            productId: product.id, productName: product.nameAr || product.name,
            fullName: form.fullName, phone: form.phone, state: form.state,
            city: form.city, message: form.message, size: form.size, color: form.color,
            quantity: form.quantity, discountCode: discountApplied?.code || '', finalPrice,
            status: 'pending', createdAt: new Date().toISOString(),
          }
        })
      })
      const data = await res.json()
      if (data.result) {
        if (settings?.telegramBotToken && settings?.telegramChatId) {
          await sendTelegram(settings.telegramBotToken, settings.telegramChatId,
            `🛒 <b>طلب جديد!</b>\n📦 ${product.nameAr || product.name}\n👤 ${form.fullName}\n📞 ${form.phone}\n🏛️ ${form.state} — ${form.city}\n💰 ${finalPrice.toLocaleString()} ر.س`)
        }
        toast.success('🎉 تم إرسال طلبك بنجاح!', { style: toastStyle, duration: 4000 })
        setForm(f => ({ ...f, fullName: '', phone: '', state: '', city: '', message: '', discountCode: '' }))
        setDiscountApplied(null)
      }
    } catch { toast.error('حدث خطأ، حاول مجدداً', { style: toastStyle }) }
    finally { setSubmitting(false) }
  }, [product, settings, form, discountApplied, finalPrice])

  const handleReview = useCallback(async () => {
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) { toast.error('أدخل اسمك وتعليقك', { style: toastStyle }); return }
    setSubmitting(true)
    try {
      await fetch(EDGE_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createReview',
          data: { productId: product.id, reviewerName: reviewForm.name, rating: reviewForm.rating, comment: reviewForm.comment, createdAt: new Date().toISOString() }
        })
      })
      toast.success('شكراً على تقييمك! 🌟', { style: toastStyle })
      setReviewForm({ name: '', rating: 5, comment: '' })
    } catch { toast.error('حدث خطأ', { style: toastStyle }) }
    finally { setSubmitting(false) }
  }, [product, reviewForm])

  const inp: React.CSSProperties = { background: 'hsl(225 22% 11%)', border: '1.5px solid hsl(var(--border))', borderRadius: 12, color: 'hsl(var(--foreground))', padding: '0.75rem 1rem', fontFamily: 'Tajawal, sans-serif', fontSize: '0.95rem', outline: 'none', width: '100%', direction: 'rtl', transition: 'border-color 0.2s' }
  const focusBorder = { onFocus: (e: any) => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)'), onBlur: (e: any) => (e.target.style.borderColor = 'hsl(var(--border))') }

  return (
    <div className="page-enter animate-fade-in" style={{ maxWidth: 900, margin: '0 auto', padding: '1.5rem 1rem 8rem' }}>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors font-bold">
        <ChevronRight size={20} /> العودة للمتجر
      </button>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="rounded-2xl overflow-hidden mb-3 aspect-[4/5]" style={{ background: 'hsl(225 22% 9%)', border: '1px solid hsl(var(--border))' }}>
            <img src={mainImg || 'https://placehold.co/720x480/0f0f1a/C9A84C?text=منتج'} alt={product.nameAr || product.name} className="w-full h-full object-cover" />
            {disc > 0 && <span className="badge-discount absolute top-4 right-4 z-10 text-base px-4 py-2">-{disc}%</span>}
          </div>
          {imgs.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {imgs.map((im, i) => (
                <button key={i} onClick={() => setMainImg(im)} className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 transition-all hover:scale-105" style={{ border: `2.5px solid ${mainImg === im ? 'hsl(43 65% 54%)' : 'hsl(var(--border))'}`, background: 'hsl(225 22% 9%)' }}>
                  <img src={im} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--primary))', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{product.category}</span>
            <h1 style={{ fontWeight: 900, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', margin: '0.5rem 0 0.75rem', lineHeight: 1.2 }}>{product.nameAr || product.name}</h1>
            {product.descriptionAr && <p style={{ color: 'hsl(var(--muted-foreground))', lineHeight: 1.8, fontSize: '1rem' }}>{product.descriptionAr}</p>}
          </div>

          {/* Price & Rating */}
          <div className="glass-card rounded-2xl p-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span className="gold-text-static" style={{ fontSize: '2rem', fontWeight: 900 }}>{basePrice.toLocaleString()} ر.س</span>
                {disc > 0 && <span style={{ textDecoration: 'line-through', color: 'hsl(var(--muted-foreground))', fontSize: '1.2rem' }}>{Number(product.price).toLocaleString()} ر.س</span>}
              </div>
              {avgRating > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Stars value={Math.round(avgRating)} size={20} />
                  <span style={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>{avgRating.toFixed(1)} ({productReviews.length})</span>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, padding: 4, background: 'hsl(225 22% 9%)', borderRadius: 16 }}>
            {(['order', 'reviews'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className="flex-1 py-3 rounded-xl font-bold text-sm transition-all" style={{ background: tab === t ? 'var(--gradient-gold-soft)' : 'transparent', color: tab === t ? 'hsl(225 35% 4%)' : 'hsl(var(--muted-foreground))' }}>
                {t === 'order' ? <>🛒 اطلب الآن</> : <>⭐ التقييمات ({productReviews.length})</>}
              </button>
            ))}
          </div>

          {tab === 'order' && (
            <div className="glass-premium rounded-2xl p-6 space-y-5">
              {/* Size */}
              {sizes.length > 0 && (
                <div>
                  <label className="text-sm font-bold text-foreground block mb-3">المقاس</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {sizes.map(s => (
                      <button key={s} onClick={() => setForm(f => ({ ...f, size: s }))} className="size-swatch" style={{ background: form.size === s ? 'var(--gradient-gold-soft)' : 'hsl(225 22% 9%)', color: form.size === s ? 'hsl(225 35% 4%)' : 'hsl(var(--foreground))', borderColor: form.size === s ? 'transparent' : 'hsl(var(--border))' }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color */}
              {colors.length > 0 && (
                <div>
                  <label className="text-sm font-bold text-foreground block mb-3">اللون</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {colors.map(c => (
                      <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))} className="size-swatch" style={{ background: form.color === c ? 'var(--gradient-gold-soft)' : 'hsl(225 22% 9%)', color: form.color === c ? 'hsl(225 35% 4%)' : 'hsl(var(--foreground))', borderColor: form.color === c ? 'transparent' : 'hsl(var(--border))' }}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div>
                <label className="text-sm font-bold text-foreground block mb-3">الكمية</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button onClick={() => setForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))} className="btn-ghost p-3"><Minus size={18} /></button>
                  <span style={{ fontSize: '1.25rem', fontWeight: 900, minWidth: 40, textAlign: 'center' }}>{form.quantity}</span>
                  <button onClick={() => setForm(f => ({ ...f, quantity: f.quantity + 1 }))} className="btn-ghost p-3"><Plus size={18} /></button>
                </div>
              </div>

              {/* Form */}
              <div className="grid md:grid-cols-2 gap-4">
                <input style={inp} placeholder="الاسم الكامل *" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} {...focusBorder} />
                <input style={inp} placeholder="رقم الهاتف *" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} {...focusBorder} />
                <select style={inp} value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}>
                  <option value="">اختر الولاية *</option>
                  {['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تيموشنت','غرداية','غليزان'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input style={inp} placeholder="المدينة / البلدية *" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} {...focusBorder} />
              </div>

              <textarea style={{ ...inp, resize: 'vertical' }} placeholder="ملاحظات إضافية (اختياري)" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={2} />

              {/* Discount */}
              <div className="flex gap-2">
                <input style={{ ...inp, flex: 1, textTransform: 'uppercase' }} placeholder="كود الخصم (اختياري)" value={form.discountCode} onChange={e => setForm(f => ({ ...f, discountCode: e.target.value.toUpperCase() }))} />
                <button onClick={applyDiscount} disabled={!!discountApplied} className="btn-outline-gold px-6">
                  <Tag size={18} className="inline-block ml-2" /> تطبيق
                </button>
              </div>
              {discountApplied && <p className="text-sm font-bold" style={{ color: 'hsl(142 70% 45%)' }}>✅ خصم {discountApplied.discountPercent}% مطبق</p>}

              {/* Total */}
              <div className="glass-card rounded-xl p-4" style={{ background: 'hsl(225 22% 10%)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', fontWeight: 900 }}>
                  <span>💰 المجموع</span>
                  <span className="gold-text-static">{finalPrice.toLocaleString()} ر.س</span>
                </div>
              </div>

              <button onClick={handleOrder} disabled={submitting} className="btn-gold w-full py-4 text-lg rounded-xl">
                {submitting ? '⏳ جارٍ الإرسال...' : <>🛒 تأكيد الطلب</>}
              </button>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-5">
              {/* Add Review */}
              <div className="glass-premium rounded-2xl p-6">
                <h3 className="text-lg font-black mb-4">أضف تقييمك</h3>
                <div className="space-y-4">
                  <input style={inp} placeholder="اسمك" value={reviewForm.name} onChange={e => setReviewForm(f => ({ ...f, name: e.target.value }))} {...focusBorder} />
                  <div>
                    <label className="text-sm text-muted-foreground block mb-2">تقييمك</label>
                    <Stars value={reviewForm.rating} onChange={r => setReviewForm(f => ({ ...f, rating: r }))} size={28} interactive />
                  </div>
                  <textarea style={{ ...inp, resize: 'vertical' }} placeholder="تعليقك..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} rows={3} />
                  <button onClick={handleReview} disabled={submitting} className="btn-gold w-full py-3 rounded-xl">
                    {submitting ? '...' : '⭐ إرسال التقييم'}
                  </button>
                </div>
              </div>

              {/* Reviews List */}
              {productReviews.length > 0 && (
                <div>
                  <h3 className="text-lg font-black mb-4">آراء العملاء ({productReviews.length})</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {productReviews.map(r => (
                      <div key={r.id} className="glass-card rounded-xl p-4">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <span className="font-bold">{r.reviewerName || 'مجهول'}</span>
                          <Stars value={r.rating} size={16} />
                        </div>
                        {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
})
ProductDetail.displayName = 'ProductDetail'

// ─── Optimized StoreFront ───────────────────────────────────────────────────────────────
export default function StoreFront({ products, discountCodes, reviews, settings, loading, onGoAdmin, onRefresh }: {
  products: Product[]; discountCodes: DiscountCode[]; reviews: Review[];
  settings: SiteSettings | null; loading: boolean;
  onGoAdmin: () => void; onRefresh: () => void
}) {
  const [category, setCategory] = useState('الكل')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Product | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const storeName = settings?.storeNameAr || settings?.storeName || 'WB Style Shop'
  const heroTitle = settings?.heroTitle || 'أسلوبك، هويتك'
  const heroSub = settings?.heroSubtitle || 'اكتشف أحدث صيحات الموضة بأسعار تناسبك'

  const activeProds = useMemo(() => products.filter(p => Number(p.isActive) > 0), [products])
  const featured = useMemo(() => activeProds.filter(p => Number(p.isFeatured) > 0).slice(0, 4), [activeProds])
  const filtered = useMemo(() => activeProds.filter(p => {
    if (category !== 'الكل' && p.category !== category) return false
    if (search && !(p.nameAr || p.name || '').includes(search) && !(p.category || '').includes(search)) return false
    return true
  }), [activeProds, category, search])

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div style={{ width: 60, height: 60, margin: '0 auto 1rem', borderRadius: '50%', background: 'var(--gradient-gold)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (selected) {
    return (
      <>
        <Ticker reviews={reviews} bannerText={settings?.bannerText} />
        <Navbar storeName={storeName} onAdmin={onGoAdmin} onSearch={() => {}} onMenuClick={() => {}} logoUrl={settings?.logoUrl} cartCount={0} />
        <ProductDetail product={selected} reviews={reviews} discountCodes={discountCodes} settings={settings} onBack={() => setSelected(null)} />
      </>
    )
  }

  return (
    <div style={{ minHeight: '100vh' }} ref={containerRef}>
      <Ticker reviews={reviews} bannerText={settings?.bannerText} />
      <Navbar
        storeName={storeName}
        onAdmin={onGoAdmin}
        onSearch={setSearch}
        onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        logoUrl={settings?.logoUrl}
        cartCount={0}
      />

      {/* Hero Section */}
      <section className="hero-section" style={{ padding: 'clamp(3rem, 8vw, 5rem) 1rem', textAlign: 'center' }}>
        <div className="hero-grid" />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto' }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ background: 'hsl(43 65% 54% / 0.1)', border: '1px solid hsl(43 65% 54% / 0.28)', color: 'hsl(43 65% 64%)', fontWeight: 700, fontSize: '0.9rem' }}>
            <Sparkles size={16} /> {activeProds.length} منتج متوفر الآن
          </div>
          <h1 className="gold-text" style={{ fontSize: 'clamp(2.5rem, 7vw, 4.5rem)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '1.5rem' }}>{heroTitle}</h1>
          <p style={{ fontSize: 'clamp(1rem, 2.5vw, 1.15rem)', color: 'hsl(var(--muted-foreground))', marginBottom: '2.5rem', lineHeight: 1.8 }}>{heroSub}</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-gold" style={{ padding: '1rem 2.5rem', borderRadius: 16, fontSize: '1.1rem' }} onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}>
              🛍️ تسوق الآن
            </button>
            {settings?.whatsappNumber && (
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ padding: '1rem 2.5rem', borderRadius: 16, fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: 8, border: '1px solid hsl(142 70% 45% / 0.3)', color: 'hsl(142 70% 45%)' }}>
                <MessageCircle size={20} /> واتساب
              </a>
            )}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '3rem', flexWrap: 'wrap' }}>
          {[
            { icon: <ShoppingBag size={20} />, val: `${activeProds.length}+`, label: 'منتج' },
            { icon: <Star size={20} />, val: `${reviews.length}+`, label: 'تقييم' },
            { icon: <Shield size={20} />, val: '100%', label: 'أصلي' },
            { icon: <Zap size={20} />, val: '24h', label: 'تواصل' },
          ].map(s => (
            <div key={s.label} className="glass-card rounded-xl p-4 flex items-center gap-3" style={{ minWidth: 100 }}>
              <div style={{ color: 'hsl(43 65% 54%)' }}>{s.icon}</div>
              <div>
                <div className="gold-text-static" style={{ fontSize: '1.25rem', fontWeight: 900 }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="gold-divider" style={{ margin: '3rem 0' }} />

      {/* Featured Products */}
      {featured.length > 0 && (
        <section style={{ padding: '2rem 1rem', maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '2rem' }}>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: 'hsl(43 65% 54% / 0.1)', border: '1px solid hsl(43 65% 54% / 0.2)' }}>
              <TrendingUp size={18} className="text-primary" />
              <span className="text-sm font-bold text-primary">مميز</span>
            </div>
            <h2 style={{ fontWeight: 900, fontSize: 'clamp(1.2rem, 3vw, 1.5rem)' }}>منتجات مميزة</h2>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, hsl(43 65% 54% / 0.3))' }} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} reviews={reviews} onClick={() => setSelected(p)} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section id="products-section" style={{ padding: '2rem 1rem 4rem', maxWidth: 1280, margin: '0 auto' }}>
        <h2 style={{ fontWeight: 900, fontSize: 'clamp(1.5rem, 4vw, 2rem)', marginBottom: '2rem', textAlign: 'center' }}>جميع المنتجات</h2>

        {/* Category Filter */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem', overflowX: 'auto', pb: 2 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`category-pill ${category === cat ? 'active' : ''}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Search Results Info */}
        {search && (
          <div className="text-center mb-6">
            <p className="text-muted-foreground">نتائج البحث عن <span className="font-bold text-foreground">"{search}"</span></p>
            <p className="text-sm text-muted-foreground">{filtered.length} منتج</p>
          </div>
        )}

        {/* Products */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} reviews={reviews} onClick={() => setSelected(p)} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag size={64} className="mx-auto mb-4 text-muted-foreground/30" />
            <p className="text-lg font-bold text-muted-foreground mb-2">لا توجد منتجات</p>
            <p className="text-sm text-muted-foreground">جرب تغيير الفئة أو البحث</p>
          </div>
        )}
      </section>

      {/* Features */}
      <section style={{ padding: '3rem 1rem', background: 'hsl(225 22% 6%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontWeight: 900, fontSize: 'clamp(1.5rem, 4vw, 2rem)', marginBottom: '3rem' }} className="gold-text">لماذا تختارنا؟</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Shield size={32} />, title: 'جودة مضمونة', desc: 'منتجات أصلية 100% من أفضل العلامات التجارية' },
              { icon: <Truck size={32} />, title: 'شحن سريع', desc: 'توصيل لجميع الولايات الجزائرية في أسرع وقت' },
              { icon: <Sparkles size={32} />, title: 'خدمة مميزة', desc: 'دعم فني متواجد للإجابة على جميع استفساراتكم' },
            ].map((f, i) => (
              <div key={i} className="glass-card rounded-2xl p-6 text-center">
                <div style={{ color: 'hsl(43 65% 54%)', marginBottom: '1rem' }}>{f.icon}</div>
                <h3 style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '3rem 1rem', background: 'hsl(225 35% 3%)', borderTop: '1px solid hsl(var(--border))' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', textAlign: 'center' }}>
          <h3 className="gold-text-static" style={{ fontWeight: 900, fontSize: '1.5rem', marginBottom: '1rem' }}>{storeName}</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>أفضل الأزياء والموضة بأفضل الأسعار</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: '1.5rem' }}>
            {settings?.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost p-3"><Instagram size={20} /></a>}
            {settings?.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost p-3"><Facebook size={20} /></a>}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))' }}>© {new Date().getFullYear()} {storeName}. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  )
}


