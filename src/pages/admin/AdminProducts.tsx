import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Search, Eye, EyeOff, Star, X, Image, Check } from 'lucide-react'
import { blink } from '../../blink/client'
import { Product, parseArr } from '../../types'
import toast from 'react-hot-toast'

const CATEGORIES = ['فساتين', 'بلوزات', 'بناطيل', 'أحذية', 'حقائب', 'إكسسوارات', 'عبايات', 'أخرى']
const TS = {
  fontFamily: 'Tajawal, sans-serif',
  direction: 'rtl' as const,
  background: 'hsl(228 28% 8%)',
  color: 'hsl(43 60% 90%)',
  border: '1px solid hsl(43 65% 54% / 0.2)',
}

interface FormData {
  nameAr: string
  name: string
  descriptionAr: string
  category: string
  price: string
  originalPrice: string
  images: string
  sizes: string
  colors: string
  stock: string
  isActive: boolean
  isFeatured: boolean
}

const DEFAULT: FormData = {
  nameAr: '', name: '', descriptionAr: '', category: 'فساتين',
  price: '', originalPrice: '', images: '', sizes: '', colors: '',
  stock: '', isActive: true, isFeatured: false,
}

export default function AdminProducts({ userId }: { userId: string }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<FormData>(DEFAULT)
  const [saving, setSaving] = useState(false)
  const [previewImgs, setPreviewImgs] = useState<string[]>([])

  useEffect(() => { load() }, [])

  useEffect(() => {
    const imgs = form.images.split('\n').map(s => s.trim()).filter(Boolean)
    setPreviewImgs(imgs.slice(0, 4))
  }, [form.images])

  const load = async () => {
    setLoading(true)
    try {
      const p = await blink.db.products.list({ orderBy: { createdAt: 'desc' } })
      setProducts(p as unknown as Product[])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const openModal = (product?: Product) => {
    if (product) {
      const imgs = parseArr(product.images as string)
      const szs = parseArr(product.sizes as string)
      const clrs = parseArr(product.colors as string)
      setForm({
        nameAr: product.nameAr || product.name,
        name: product.name,
        descriptionAr: product.descriptionAr || product.description || '',
        category: product.category,
        price: String(product.price),
        originalPrice: product.originalPrice ? String(product.originalPrice) : '',
        images: imgs.join('\n'),
        sizes: szs.join(', '),
        colors: clrs.join(', '),
        stock: String(product.stock),
        isActive: Number(product.isActive) > 0,
        isFeatured: Number(product.isFeatured) > 0,
      })
      setEditing(product)
    } else {
      setForm(DEFAULT)
      setEditing(null)
    }
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.nameAr.trim()) {
      toast.error('أدخل اسم المنتج', { style: TS })
      return
    }
    if (!form.price || isNaN(Number(form.price))) {
      toast.error('أدخل سعراً صحيحاً', { style: TS })
      return
    }
    setSaving(true)
    try {
      const imgs = form.images.split('\n').map(s => s.trim()).filter(Boolean)
      const szs = form.sizes.split(',').map(s => s.trim()).filter(Boolean)
      const clrs = form.colors.split(',').map(s => s.trim()).filter(Boolean)
      const price = parseFloat(form.price) || 0
      const originalPrice = form.originalPrice ? parseFloat(form.originalPrice) : undefined
      const discountPercent = originalPrice && originalPrice > price
        ? Math.round((1 - price / originalPrice) * 100)
        : 0

      const data = {
        userId,
        nameAr: form.nameAr.trim(),
        name: form.name.trim() || form.nameAr.trim(),
        descriptionAr: form.descriptionAr.trim(),
        description: form.descriptionAr.trim(),
        category: form.category,
        price,
        originalPrice: originalPrice || 0,
        discountPercent,
        images: JSON.stringify(imgs),
        sizes: JSON.stringify(szs),
        colors: JSON.stringify(clrs),
        stock: parseInt(form.stock) || 0,
        isActive: form.isActive ? '1' : '0',
        isFeatured: form.isFeatured ? '1' : '0',
      }

      if (editing) {
        await blink.db.products.update(editing.id, data)
        toast.success('✅ تم تحديث المنتج', { style: TS })
      } else {
        await blink.db.products.create({ ...data, createdAt: new Date().toISOString() })
        toast.success('✅ تم إضافة المنتج بنجاح!', { style: TS })
      }
      setShowModal(false)
      load()
    } catch (e) {
      console.error(e)
      toast.error('حدث خطأ، حاول مجدداً', { style: TS })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return
    try {
      await blink.db.products.delete(id)
      setProducts(p => p.filter(x => x.id !== id))
      toast.success('تم الحذف', { style: TS })
    } catch { toast.error('حدث خطأ', { style: TS }) }
  }

  const toggleActive = async (product: Product) => {
    const newVal = Number(product.isActive) > 0 ? '0' : '1'
    await blink.db.products.update(product.id, { isActive: newVal })
    setProducts(p => p.map(x => x.id === product.id ? { ...x, isActive: newVal } : x))
  }

  const toggleFeatured = async (product: Product) => {
    const newVal = Number(product.isFeatured) > 0 ? '0' : '1'
    await blink.db.products.update(product.id, { isFeatured: newVal })
    setProducts(p => p.map(x => x.id === product.id ? { ...x, isFeatured: newVal } : x))
  }

  const filtered = products.filter(p =>
    !search || (p.nameAr || p.name || '').includes(search) || (p.category || '').includes(search)
  )

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-black text-foreground">المنتجات</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{products.length} منتج إجمالاً</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-gold flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm"
        >
          <Plus className="w-4 h-4" /> إضافة منتج
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          className="form-input pr-10 text-sm"
          placeholder="ابحث عن منتج بالاسم أو التصنيف..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl animate-pulse" style={{ background: 'hsl(var(--secondary))' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">📦</div>
          <p className="text-muted-foreground font-medium">لا توجد منتجات</p>
          <button onClick={() => openModal()} className="btn-gold mt-4 px-5 py-2 rounded-xl text-sm">
            أضف أول منتج
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(p => {
            const imgs = parseArr(p.images as string)
            const isActive = Number(p.isActive) > 0
            const isFeatured = Number(p.isFeatured) > 0
            return (
              <div
                key={p.id}
                className="glass-card rounded-xl p-3 md:p-4 flex items-center gap-3 md:gap-4 transition-all hover:border-primary/25"
              >
                {/* Image */}
                <div
                  className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 relative"
                  style={{ background: 'hsl(var(--muted))' }}
                >
                  {imgs[0] ? (
                    <img
                      src={imgs[0]}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">👗</div>
                  )}
                  {!isActive && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-xs text-white/80">مخفي</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-foreground text-sm truncate max-w-[180px]">
                      {p.nameAr || p.name}
                    </p>
                    {isFeatured && <Star className="w-3.5 h-3.5 text-primary fill-primary flex-shrink-0" />}
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-md font-semibold flex-shrink-0"
                      style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-foreground))' }}
                    >
                      {p.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs font-bold gold-text-static">{p.price} دج</span>
                    {p.originalPrice && Number(p.originalPrice) > p.price && (
                      <span className="text-xs text-muted-foreground line-through">{p.originalPrice} دج</span>
                    )}
                    <span className="text-xs text-muted-foreground">مخزون: {p.stock}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => toggleFeatured(p)}
                    className="p-2 rounded-lg transition-colors hover:bg-secondary/80"
                    title={isFeatured ? 'إلغاء التمييز' : 'تمييز'}
                    style={{ color: isFeatured ? 'hsl(43 65% 54%)' : 'hsl(var(--muted-foreground))' }}
                  >
                    <Star className="w-4 h-4" fill={isFeatured ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => toggleActive(p)}
                    className="p-2 rounded-lg transition-colors hover:bg-secondary/80"
                    title={isActive ? 'إخفاء' : 'إظهار'}
                  >
                    {isActive
                      ? <Eye className="w-4 h-4 text-primary" />
                      : <EyeOff className="w-4 h-4 text-muted-foreground" />
                    }
                  </button>
                  <button
                    onClick={() => openModal(p)}
                    className="p-2 rounded-lg transition-colors hover:bg-secondary/80"
                  >
                    <Edit2 className="w-4 h-4 text-foreground" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="p-2 rounded-lg transition-colors hover:bg-destructive/15"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="modal-box">
            {/* Modal Header */}
            <div
              className="flex items-center justify-between p-5 border-b"
              style={{ borderColor: 'hsl(43 65% 54% / 0.15)' }}
            >
              <h3 className="text-lg font-black text-foreground">
                {editing ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-secondary"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name AR */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    اسم المنتج (عربي) <span className="text-destructive">*</span>
                  </label>
                  <input
                    className="form-input text-sm"
                    placeholder="مثال: فستان سهرة أنيق"
                    value={form.nameAr}
                    onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))}
                  />
                </div>

                {/* Name EN */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    الاسم (انجليزي)
                  </label>
                  <input
                    className="form-input text-sm"
                    placeholder="Evening Dress"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    التصنيف <span className="text-destructive">*</span>
                  </label>
                  <select
                    className="form-input text-sm"
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    السعر (دج) <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="number" min="0"
                    className="form-input text-sm"
                    placeholder="2500"
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                  />
                </div>

                {/* Original price */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    السعر الأصلي (دج)
                    <span className="text-xs font-normal text-muted-foreground mr-1">(للخصم)</span>
                  </label>
                  <input
                    type="number" min="0"
                    className="form-input text-sm"
                    placeholder="3500"
                    value={form.originalPrice}
                    onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))}
                  />
                  {form.price && form.originalPrice && Number(form.originalPrice) > Number(form.price) && (
                    <p className="text-xs mt-1" style={{ color: 'hsl(145 60% 45%)' }}>
                      خصم: {Math.round((1 - Number(form.price) / Number(form.originalPrice)) * 100)}%
                    </p>
                  )}
                </div>

                {/* Stock */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">المخزون</label>
                  <input
                    type="number" min="0"
                    className="form-input text-sm"
                    placeholder="10"
                    value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-foreground block mb-1.5">وصف المنتج</label>
                  <textarea
                    className="form-input text-sm resize-none"
                    rows={3}
                    placeholder="أدخل وصفاً تفصيلياً للمنتج..."
                    value={form.descriptionAr}
                    onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))}
                  />
                </div>

                {/* Images */}
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-foreground block mb-1.5 flex items-center gap-1.5">
                    <Image className="w-3.5 h-3.5" />
                    روابط الصور (سطر لكل رابط)
                  </label>
                  <textarea
                    className="form-input text-sm resize-none"
                    rows={4}
                    placeholder={`https://example.com/image1.jpg\nhttps://example.com/image2.jpg`}
                    value={form.images}
                    onChange={e => setForm(f => ({ ...f, images: e.target.value }))}
                    dir="ltr"
                  />
                  {/* Image previews */}
                  {previewImgs.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {previewImgs.map((src, i) => (
                        <img
                          key={i}
                          src={src}
                          alt=""
                          className="w-14 h-14 rounded-lg object-cover border"
                          style={{ borderColor: i === 0 ? 'hsl(43 65% 54%)' : 'hsl(var(--border))' }}
                          onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Sizes */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    المقاسات (افصل بفاصلة)
                  </label>
                  <input
                    className="form-input text-sm"
                    placeholder="S, M, L, XL, XXL"
                    value={form.sizes}
                    onChange={e => setForm(f => ({ ...f, sizes: e.target.value }))}
                  />
                </div>

                {/* Colors */}
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1.5">
                    الألوان (افصل بفاصلة)
                  </label>
                  <input
                    className="form-input text-sm"
                    placeholder="أحمر, أسود, أبيض, بيج"
                    value={form.colors}
                    onChange={e => setForm(f => ({ ...f, colors: e.target.value }))}
                  />
                </div>

                {/* Toggles */}
                <div className="md:col-span-2 flex items-center gap-6 flex-wrap">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                      className={`custom-switch ${form.isActive ? 'on' : ''}`}
                    />
                    <span className="text-sm font-bold text-foreground">منتج نشط (مرئي في المتجر)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => setForm(f => ({ ...f, isFeatured: !f.isFeatured }))}
                      className={`custom-switch ${form.isFeatured ? 'on' : ''}`}
                    />
                    <span className="text-sm font-bold text-foreground">منتج مميز (يظهر في الأعلى)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-5 border-t" style={{ borderColor: 'hsl(43 65% 54% / 0.1)' }}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-gold flex items-center gap-2 px-6 py-3 rounded-xl text-sm flex-1"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                    جارٍ الحفظ...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {editing ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </>
                )}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="btn-ghost px-5 py-3 rounded-xl text-sm font-bold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
