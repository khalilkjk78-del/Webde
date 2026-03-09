import { useState } from 'react'
import { ArrowRight, CheckCircle, Tag, Send } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { DiscountCode } from '../types'
import toast from 'react-hot-toast'

const PUBLIC_DATA_URL = 'https://6asmxwpx--public-data.functions.blink.new'

interface CheckoutPageProps {
  cartHook: ReturnType<typeof useCart>
  onBack: () => void
  onOrderSuccess: () => void
}

interface FormData {
  name: string
  phone: string
  address: string
  city: string
  notes: string
}

export default function CheckoutPage({ cartHook, onBack, onOrderSuccess }: CheckoutPageProps) {
  const { items, total, clearCart } = cartHook
  const [form, setForm] = useState<FormData>({ name: '', phone: '', address: '', city: '', notes: '' })
  const [discountInput, setDiscountInput] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [checkingDiscount, setCheckingDiscount] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const finalTotal = Math.max(0, total - discountAmount)

  const handleApplyDiscount = async () => {
    if (!discountInput.trim()) return
    setCheckingDiscount(true)
    try {
      const res = await fetch(`${PUBLIC_DATA_URL}?type=validate-discount`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: discountInput.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!data.code) {
        toast.error('كود الخصم غير صحيح أو منتهي الصلاحية', {
          style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)', border: '1px solid hsl(0 80% 50% / 0.3)' },
        })
        return
      }
      const dc = data.code as DiscountCode
      if (dc.expiresAt && new Date(dc.expiresAt) < new Date()) {
        toast.error('انتهت صلاحية كود الخصم', {
          style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)' },
        })
        return
      }
      if (dc.maxUses > 0 && dc.currentUses >= dc.maxUses) {
        toast.error('تم استخدام هذا الكود عدد المرات المسموح بها', {
          style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)' },
        })
        return
      }
      if (total < dc.minOrder) {
        toast.error(`الحد الأدنى للطلب ${dc.minOrder} ر.س`, {
          style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)' },
        })
        return
      }
      const amt = dc.discountType === 'percentage' ? (total * dc.discountValue) / 100 : dc.discountValue
      setAppliedDiscount(dc)
      setDiscountAmount(Math.min(amt, total))
      toast.success(`تم تطبيق خصم ${dc.discountType === 'percentage' ? `${dc.discountValue}%` : `${dc.discountValue} ر.س`}!`, {
        icon: '🎉',
        style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)', border: '1px solid hsl(43 57% 54% / 0.3)' },
      })
    } catch (err) {
      toast.error('حدث خطأ، يرجى المحاولة لاحقاً')
    } finally {
      setCheckingDiscount(false)
    }
  }

  const sendTelegramMessage = async (orderId: string, settings: { telegramBotToken?: string; telegramChatId?: string }) => {
    if (!settings.telegramBotToken || !settings.telegramChatId) return
    const itemsText = items.map(i => `• ${i.productNameAr} ×${i.quantity}${i.size ? ` (${i.size})` : ''} = ${(i.price * i.quantity).toFixed(0)} ر.س`).join('\n')
    const message = `🛍️ طلب جديد - ستايل شوب\n\n` +
      `📋 رقم الطلب: ${orderId.slice(-8)}\n` +
      `👤 الاسم: ${form.name}\n` +
      `📱 الهاتف: ${form.phone}\n` +
      `🏙️ المدينة: ${form.city}\n` +
      `📍 العنوان: ${form.address}\n` +
      `${form.notes ? `📝 ملاحظات: ${form.notes}\n` : ''}` +
      `\n📦 المنتجات:\n${itemsText}\n\n` +
      `💰 المجموع: ${total.toFixed(0)} ر.س` +
      `${discountAmount > 0 ? `\n🏷️ الخصم: -${discountAmount.toFixed(0)} ر.س` : ''}` +
      `\n💳 الإجمالي: ${finalTotal.toFixed(0)} ر.س`

    try {
      await fetch(`https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: settings.telegramChatId, text: message, parse_mode: 'HTML' }),
      })
    } catch (err) {
      console.error('Telegram send failed:', err)
    }
  }

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      toast.error('يرجى ملء جميع الحقول المطلوبة', {
        style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)' },
      })
      return
    }
    setSubmitting(true)
    try {
      const orderId = `ORD-${Date.now()}`
      await fetch(`${PUBLIC_DATA_URL}?type=create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: orderId,
          userId: 'guest',
          customerName: form.name.trim(),
          customerPhone: form.phone.trim(),
          customerAddress: form.address.trim(),
          customerCity: form.city.trim(),
          items: JSON.stringify(items),
          total,
          discountAmount,
          discountCode: appliedDiscount?.code || '',
          status: 'pending',
          notes: form.notes.trim() || '',
          createdAt: new Date().toISOString(),
        }),
      })

      clearCart()
      toast.success('تم إرسال طلبك بنجاح! سنتواصل معك قريباً', {
        icon: '✅',
        duration: 5000,
        style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)', border: '1px solid hsl(43 57% 54% / 0.3)' },
      })
      onOrderSuccess()
    } catch (err) {
      console.error(err)
      toast.error('حدث خطأ في إرسال الطلب، يرجى المحاولة مرة أخرى', {
        style: { fontFamily: 'Tajawal, sans-serif', direction: 'rtl', background: 'hsl(240 18% 10%)', color: 'hsl(43 60% 90%)' },
      })
    } finally {
      setSubmitting(false)
    }
  }

  const field = (label: string, key: keyof FormData, placeholder: string, type = 'text', required = true) => (
    <div>
      <label className="text-sm font-bold text-foreground block mb-1.5">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      <input
        type={type}
        className="form-input"
        placeholder={placeholder}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  )

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={onBack} className="p-2 rounded-xl hover:bg-secondary/60 transition-colors">
            <ArrowRight className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-2xl font-black text-foreground">إتمام الطلب</h1>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Form */}
          <div className="md:col-span-2 space-y-6">
            {/* Shipping info */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-black text-foreground mb-5">بيانات الشحن</h2>
              <div className="space-y-4">
                {field('الاسم الكامل', 'name', 'أدخل اسمك الكامل')}
                {field('رقم الجوال', 'phone', '05XXXXXXXX', 'tel')}
                {field('المدينة', 'city', 'المدينة')}
                {field('العنوان التفصيلي', 'address', 'الحي، الشارع، رقم المنزل')}
                <div>
                  <label className="text-sm font-bold text-foreground block mb-1.5">ملاحظات (اختياري)</label>
                  <textarea
                    className="form-input resize-none"
                    rows={3}
                    placeholder="أي تعليمات خاصة للتوصيل..."
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Discount code */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-black text-foreground mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                كود الخصم
              </h2>
              {appliedDiscount ? (
                <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'hsl(43 57% 54% / 0.1)', border: '1px solid hsl(43 57% 54% / 0.3)' }}>
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-bold text-foreground text-sm">{appliedDiscount.code}</p>
                    <p className="text-xs text-primary">
                      خصم {appliedDiscount.discountType === 'percentage' ? `${appliedDiscount.discountValue}%` : `${appliedDiscount.discountValue} ر.س`}
                    </p>
                  </div>
                  <button
                    onClick={() => { setAppliedDiscount(null); setDiscountAmount(0); setDiscountInput('') }}
                    className="mr-auto text-xs text-destructive hover:underline"
                  >
                    إزالة
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="form-input flex-1 uppercase"
                    placeholder="أدخل كود الخصم"
                    value={discountInput}
                    onChange={e => setDiscountInput(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === 'Enter' && handleApplyDiscount()}
                  />
                  <button
                    onClick={handleApplyDiscount}
                    disabled={checkingDiscount || !discountInput.trim()}
                    className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
                      color: 'hsl(240 20% 7%)',
                    }}
                  >
                    {checkingDiscount ? '...' : 'تطبيق'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order summary */}
          <div className="md:col-span-1">
            <div className="glass-card rounded-2xl p-5 sticky top-20">
              <h3 className="font-black text-foreground text-lg mb-4">ملخص الطلب</h3>
              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {items.map(item => (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0" style={{ background: 'hsl(var(--secondary))' }}>
                      {item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground line-clamp-1">{item.productNameAr}</p>
                      <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold text-primary flex-shrink-0">{(item.price * item.quantity).toFixed(0)} ر.س</p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2 mb-5" style={{ borderColor: 'hsl(var(--border))' }}>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">المجموع الفرعي</span>
                  <span className="text-foreground">{total.toFixed(0)} ر.س</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'hsl(43 70% 65%)' }}>الخصم ({appliedDiscount?.code})</span>
                    <span style={{ color: 'hsl(43 70% 65%)' }}>-{discountAmount.toFixed(0)} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-base pt-2 border-t" style={{ borderColor: 'hsl(var(--border))' }}>
                  <span className="text-foreground">الإجمالي</span>
                  <span className="gold-text text-lg">{finalTotal.toFixed(0)} ر.س</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
                style={{
                  background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
                  color: 'hsl(240 20% 7%)',
                  boxShadow: '0 0 30px hsl(43 57% 54% / 0.4)',
                }}
              >
                <Send className="w-5 h-5" />
                {submitting ? 'جارٍ الإرسال...' : 'تأكيد الطلب'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
