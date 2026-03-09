import { useState, useEffect } from 'react'
import {
  Save, Bot, Phone, Globe, Image, Palette, Type,
  Instagram, Facebook, Youtube, MessageCircle, ExternalLink
} from 'lucide-react'
import { EDGE_URL } from '../../App'
import type { SiteSettings } from '../../types'
import toast from 'react-hot-toast'

const toastStyle = { fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const, background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)', border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px' }

const inp: React.CSSProperties = {
  background: 'hsl(225 22% 11%)', border: '1.5px solid hsl(var(--border))',
  borderRadius: 12, color: 'hsl(var(--foreground))', padding: '0.7rem 0.9rem',
  fontFamily: 'Tajawal, sans-serif', fontSize: '0.9rem', outline: 'none',
  width: '100%', direction: 'rtl', transition: 'border-color 0.2s',
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="glass-card" style={{ borderRadius: 18, padding: '1.5rem', marginBottom: '1.25rem' }}>
      <h3 style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: 'hsl(var(--primary))' }}>{icon}</span>
        {title}
      </h3>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {children}
      </div>
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'hsl(var(--foreground))', display: 'block', marginBottom: 6 }}>{label}</label>
      {children}
      {hint && <p style={{ fontSize: '0.72rem', color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>{hint}</p>}
    </div>
  )
}

export default function AdminSettings({ settings, canManage, onRefresh }: {
  settings: SiteSettings | null; canManage: boolean; onRefresh: () => void
}) {
  const [form, setForm] = useState({
    storeName: '', storeNameAr: '', logoUrl: '',
    heroTitle: '', heroSubtitle: '', bannerText: '',
    telegramBotToken: '', telegramChatId: '',
    whatsappNumber: '', instagramUrl: '', facebookUrl: '',
    tiktokUrl: '', youtubeUrl: '', snapchatUrl: '',
    primaryColor: '#C9A84C',
  })
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    if (settings) {
      setForm({
        storeName: settings.storeName || 'WB Style Shop',
        storeNameAr: settings.storeNameAr || 'متجر ستايل',
        logoUrl: settings.logoUrl || '',
        heroTitle: settings.heroTitle || '',
        heroSubtitle: settings.heroSubtitle || '',
        bannerText: settings.bannerText || '',
        telegramBotToken: settings.telegramBotToken || '',
        telegramChatId: settings.telegramChatId || '',
        whatsappNumber: settings.whatsappNumber || '',
        instagramUrl: settings.instagramUrl || '',
        facebookUrl: settings.facebookUrl || '',
        tiktokUrl: settings.tiktokUrl || '',
        youtubeUrl: settings.youtubeUrl || '',
        snapchatUrl: settings.snapchatUrl || '',
        primaryColor: settings.primaryColor || '#C9A84C',
      })
    }
  }, [settings])

  const setF = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = { ...form }
      const op = settings?.id ? 'update' : 'create'
      const body: any = {
        table: 'siteSettings',
        operation: op,
        data: op === 'create' ? { ...data, userId: 'admin', createdAt: new Date().toISOString() } : data,
      }
      if (op === 'update' && settings?.id) body.id = settings.id

      const res = await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (!res.ok) throw new Error('Failed')
      toast.success('✅ تم حفظ الإعدادات بنجاح', { style: toastStyle })
      onRefresh()
    } catch (e) {
      console.error(e)
      toast.error('حدث خطأ أثناء الحفظ', { style: toastStyle })
    } finally {
      setSaving(false)
    }
  }

  const testTelegram = async () => {
    if (!form.telegramBotToken || !form.telegramChatId) {
      toast.error('يرجى إدخال رمز البوت ومعرف المحادثة أولاً', { style: toastStyle })
      return
    }
    setTesting(true)
    try {
      const res = await fetch(`https://api.telegram.org/bot${form.telegramBotToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: form.telegramChatId,
          text: '✅ اختبار ناجح! تلقرام يعمل بشكل صحيح مع متجرك.',
          parse_mode: 'HTML',
        })
      })
      const data = await res.json()
      if (data.ok) {
        toast.success('✅ تم إرسال رسالة اختبار إلى تلقرام!', { style: toastStyle })
      } else {
        toast.error(`خطأ: ${data.description || 'فشل الإرسال'}`, { style: toastStyle })
      }
    } catch {
      toast.error('فشل الاتصال', { style: toastStyle })
    } finally {
      setTesting(false)
    }
  }

  const focusBorder = { onFocus: (e: any) => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)'), onBlur: (e: any) => (e.target.style.borderColor = 'hsl(var(--border))') }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.25rem' }}>إعدادات المتجر</h2>
        <p style={{ fontSize: '0.82rem', color: 'hsl(var(--muted-foreground))' }}>
          تخصيص جميع جوانب متجرك
        </p>
      </div>

      {/* Store Identity */}
      <Section title="هوية المتجر" icon={<Globe size={18} />}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Field label="اسم المتجر (عربي)">
            <input style={inp} value={form.storeNameAr} onChange={setF('storeNameAr')} placeholder="متجري" {...focusBorder} />
          </Field>
          <Field label="اسم المتجر (إنجليزي)">
            <input style={inp} value={form.storeName} onChange={setF('storeName')} placeholder="My Store" {...focusBorder} />
          </Field>
        </div>
        <Field label="رابط شعار المتجر" hint="رابط مباشر لصورة الشعار (PNG/SVG)">
          <input style={inp} value={form.logoUrl} onChange={setF('logoUrl')} placeholder="https://example.com/logo.png" {...focusBorder} />
          {form.logoUrl && (
            <div style={{ marginTop: 8 }}>
              <img src={form.logoUrl} alt="logo preview" style={{ height: 48, borderRadius: 8, objectFit: 'contain', background: 'hsl(var(--secondary))', padding: 4 }} onError={e => ((e.target as HTMLImageElement).style.display = 'none')} />
            </div>
          )}
        </Field>
        <Field label="نص الشريط المتحرك" hint="يظهر في أعلى الصفحة">
          <input style={inp} value={form.bannerText} onChange={setF('bannerText')} placeholder="مرحباً بكم ✦ شحن سريع ✦ جودة عالية" {...focusBorder} />
        </Field>
      </Section>

      {/* Hero Section */}
      <Section title="قسم الترحيب (Hero)" icon={<Type size={18} />}>
        <Field label="العنوان الرئيسي">
          <input style={inp} value={form.heroTitle} onChange={setF('heroTitle')} placeholder="أسلوبك، هويتك" {...focusBorder} />
        </Field>
        <Field label="العنوان الفرعي">
          <input style={inp} value={form.heroSubtitle} onChange={setF('heroSubtitle')} placeholder="اكتشف أحدث صيحات الموضة بأسعار تناسبك" {...focusBorder} />
        </Field>
      </Section>

      {/* Telegram */}
      <Section title="بوت التلقرام" icon={<Bot size={18} />}>
        <div style={{
          padding: '0.75rem 1rem',
          background: 'hsl(210 80% 50% / 0.1)',
          border: '1px solid hsl(210 80% 50% / 0.25)',
          borderRadius: 12,
          fontSize: '0.85rem',
          color: 'hsl(210 80% 72%)',
        }}>
          <strong>كيفية إنشاء بوت تلقرام:</strong>
          <ol style={{ margin: '0.5rem 0 0', paddingRight: '1.2rem', lineHeight: 1.8 }}>
            <li>ابحث عن <strong>@BotFather</strong> في تلقرام</li>
            <li>أرسل <code>/newbot</code> وأعطه اسماً</li>
            <li>انسخ الـ <strong>Token</strong> وضعه أدناه</li>
            <li>ابدأ محادثة مع بوتك ثم ابحث عن <strong>@userinfobot</strong> للحصول على Chat ID</li>
          </ol>
        </div>

        <Field label="رمز البوت (Bot Token)" hint="مثال: 1234567890:AAFxxxxxx">
          <input
            style={{ ...inp, fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' }}
            type="password"
            value={form.telegramBotToken}
            onChange={setF('telegramBotToken')}
            placeholder="1234567890:AAFxxxxxx-xxxxxx"
            {...focusBorder}
          />
        </Field>

        <Field label="معرف المحادثة (Chat ID)" hint="معرفك الشخصي أو معرف قناة/مجموعة">
          <input
            style={{ ...inp, fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' }}
            value={form.telegramChatId}
            onChange={setF('telegramChatId')}
            placeholder="123456789"
            {...focusBorder}
          />
        </Field>

        {canManage && (
          <button
            onClick={testTelegram}
            disabled={testing || !form.telegramBotToken || !form.telegramChatId}
            className="btn-outline-gold"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.7rem 1.25rem', borderRadius: 12, fontSize: '0.9rem', alignSelf: 'flex-start' }}
          >
            {testing ? '⏳ جارٍ الاختبار...' : <><Bot size={16} /> اختبار البوت</>}
          </button>
        )}
      </Section>

      {/* Contact & Social */}
      <Section title="التواصل والروابط الاجتماعية" icon={<Phone size={18} />}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <Field label="رقم واتساب" hint="مع رمز الدولة (213xxxxxxxxx)">
            <div style={{ position: 'relative' }}>
              <MessageCircle style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'hsl(142 65% 55%)', width: 18, height: 18 }} />
              <input style={{ ...inp, paddingRight: '2.5rem' }} value={form.whatsappNumber} onChange={setF('whatsappNumber')} placeholder="213xxxxxxxxx" {...focusBorder} />
            </div>
          </Field>
          <Field label="رابط إنستقرام">
            <div style={{ position: 'relative' }}>
              <Instagram style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'hsl(330 80% 60%)', width: 18, height: 18 }} />
              <input style={{ ...inp, paddingRight: '2.5rem', direction: 'ltr', textAlign: 'left' }} value={form.instagramUrl} onChange={setF('instagramUrl')} placeholder="https://instagram.com/..." {...focusBorder} />
            </div>
          </Field>
          <Field label="رابط فيسبوك">
            <div style={{ position: 'relative' }}>
              <Facebook style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'hsl(210 80% 60%)', width: 18, height: 18 }} />
              <input style={{ ...inp, paddingRight: '2.5rem', direction: 'ltr', textAlign: 'left' }} value={form.facebookUrl} onChange={setF('facebookUrl')} placeholder="https://facebook.com/..." {...focusBorder} />
            </div>
          </Field>
          <Field label="رابط تيك توك">
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>🎵</span>
              <input style={{ ...inp, paddingRight: '2.5rem', direction: 'ltr', textAlign: 'left' }} value={form.tiktokUrl} onChange={setF('tiktokUrl')} placeholder="https://tiktok.com/..." {...focusBorder} />
            </div>
          </Field>
          <Field label="رابط يوتيوب">
            <div style={{ position: 'relative' }}>
              <Youtube style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'hsl(0 80% 55%)', width: 18, height: 18 }} />
              <input style={{ ...inp, paddingRight: '2.5rem', direction: 'ltr', textAlign: 'left' }} value={form.youtubeUrl} onChange={setF('youtubeUrl')} placeholder="https://youtube.com/..." {...focusBorder} />
            </div>
          </Field>
          <Field label="رابط سناب شات">
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>👻</span>
              <input style={{ ...inp, paddingRight: '2.5rem', direction: 'ltr', textAlign: 'left' }} value={form.snapchatUrl} onChange={setF('snapchatUrl')} placeholder="https://snapchat.com/..." {...focusBorder} />
            </div>
          </Field>
        </div>
      </Section>

      {/* Save */}
      {canManage && (
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-gold"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.9rem 2rem', borderRadius: 14, fontSize: '1rem' }}
        >
          {saving ? '⏳ جارٍ الحفظ...' : <><Save size={18} /> حفظ جميع الإعدادات</>}
        </button>
      )}

      {!canManage && (
        <div style={{ padding: '1.25rem', background: 'hsl(43 65% 54% / 0.08)', border: '1px solid hsl(43 65% 54% / 0.2)', borderRadius: 14, color: 'hsl(var(--muted-foreground))', fontSize: '0.88rem' }}>
          🔒 أنت تشاهد الإعدادات فقط. لا تملك صلاحية التعديل.
        </div>
      )}
    </div>
  )
}
