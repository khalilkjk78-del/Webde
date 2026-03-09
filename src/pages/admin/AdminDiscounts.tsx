import { useState } from 'react'
import { Plus, Trash2, ToggleLeft, ToggleRight, Tag, Copy } from 'lucide-react'
import { EDGE_URL } from '../../App'
import type { DiscountCode } from '../../types'
import toast from 'react-hot-toast'

const toastStyle = { fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const, background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)', border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px' }

const inp: React.CSSProperties = {
  background: 'hsl(225 22% 11%)', border: '1.5px solid hsl(var(--border))',
  borderRadius: 12, color: 'hsl(var(--foreground))', padding: '0.7rem 0.9rem',
  fontFamily: 'Tajawal, sans-serif', fontSize: '0.9rem', outline: 'none',
  width: '100%', direction: 'rtl', transition: 'border-color 0.2s',
}

export default function AdminDiscounts({ discountCodes, canManage, onRefresh }: {
  discountCodes: DiscountCode[]; canManage: boolean; onRefresh: () => void
}) {
  const [form, setForm] = useState({ code: '', discountPercent: '', usesLeft: '-1' })
  const [saving, setSaving] = useState(false)

  const handleAdd = async () => {
    if (!form.code.trim() || !form.discountPercent) {
      toast.error('يرجى إدخال الكود ونسبة الخصم', { style: toastStyle })
      return
    }
    setSaving(true)
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'discountCodes', operation: 'create',
          data: {
            code: form.code.toUpperCase().trim(),
            discountPercent: parseFloat(form.discountPercent),
            isActive: '1',
            usesLeft: parseInt(form.usesLeft) || -1,
            createdAt: new Date().toISOString(),
          }
        })
      })
      toast.success('✅ تمت إضافة كود الخصم', { style: toastStyle })
      setForm({ code: '', discountPercent: '', usesLeft: '-1' })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (dc: DiscountCode) => {
    const newVal = Number(dc.isActive) > 0 ? '0' : '1'
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'discountCodes', operation: 'update', id: dc.id, data: { isActive: newVal } })
      })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    }
  }

  const deleteCode = async (id: string) => {
    if (!confirm('حذف كود الخصم هذا؟')) return
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'discountCodes', operation: 'delete', id })
      })
      toast.success('تم الحذف', { style: toastStyle })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    }
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast.success(`تم نسخ الكود: ${code}`, { style: toastStyle })
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.25rem' }}>كودات الخصم</h2>
        <p style={{ fontSize: '0.82rem', color: 'hsl(var(--muted-foreground))' }}>
          {discountCodes.length} كود • {discountCodes.filter(c => Number(c.isActive) > 0).length} نشط
        </p>
      </div>

      {/* Add form */}
      {canManage && (
        <div className="glass-card" style={{ borderRadius: 18, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag size={18} style={{ color: 'hsl(var(--primary))' }} />
            إضافة كود خصم جديد
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>الكود *</label>
              <input
                style={inp}
                placeholder="SAVE20"
                value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                onFocus={e => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)')}
                onBlur={e => (e.target.style.borderColor = 'hsl(var(--border))')}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>نسبة الخصم % *</label>
              <input
                style={inp}
                type="number"
                placeholder="20"
                min="1"
                max="100"
                value={form.discountPercent}
                onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))}
                onFocus={e => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)')}
                onBlur={e => (e.target.style.borderColor = 'hsl(var(--border))')}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>
                عدد الاستخدامات
              </label>
              <input
                style={inp}
                type="number"
                placeholder="-1 (لا نهاية)"
                value={form.usesLeft}
                onChange={e => setForm(f => ({ ...f, usesLeft: e.target.value }))}
                onFocus={e => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)')}
                onBlur={e => (e.target.style.borderColor = 'hsl(var(--border))')}
              />
              <p style={{ fontSize: '0.72rem', color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>-1 = استخدام غير محدود</p>
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={saving}
            className="btn-gold"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.75rem 1.5rem', borderRadius: 12, fontSize: '0.9rem' }}
          >
            {saving ? '⏳ جارٍ...' : <><Plus size={18} /> إضافة الكود</>}
          </button>
        </div>
      )}

      {/* Codes list */}
      {discountCodes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'hsl(var(--muted-foreground))' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏷️</div>
          <p>لا توجد كودات خصم بعد</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {discountCodes.map(dc => {
            const isActive = Number(dc.isActive) > 0
            return (
              <div key={dc.id} className="glass-card" style={{ borderRadius: 16, padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '1rem', opacity: isActive ? 1 : 0.6 }}>
                {/* Code badge */}
                <div style={{
                  background: isActive ? 'hsl(43 65% 54% / 0.15)' : 'hsl(var(--secondary))',
                  border: `1.5px solid ${isActive ? 'hsl(43 65% 54% / 0.4)' : 'hsl(var(--border))'}`,
                  borderRadius: 10,
                  padding: '0.5rem 0.9rem',
                  fontFamily: 'monospace',
                  fontWeight: 900,
                  fontSize: '1rem',
                  color: isActive ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
                  letterSpacing: '0.1em',
                  flexShrink: 0,
                }}>
                  {dc.code}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      background: 'hsl(0 80% 48% / 0.15)', color: 'hsl(0 80% 62%)',
                      border: '1px solid hsl(0 80% 48% / 0.3)',
                      borderRadius: 8, padding: '0.15rem 0.5rem',
                      fontSize: '0.9rem', fontWeight: 800,
                    }}>
                      خصم {dc.discountPercent}%
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>
                      {Number(dc.usesLeft) === -1 ? '∞ استخدام غير محدود' : `${dc.usesLeft} استخدام متبقي`}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'hsl(var(--muted-foreground))' }}>
                      {new Date(dc.createdAt).toLocaleDateString('ar-DZ')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {canManage && (
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button onClick={() => copyCode(dc.code)} className="btn-ghost" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }} title="نسخ الكود">
                      <Copy size={15} />
                    </button>
                    <button onClick={() => toggleActive(dc)} className="btn-ghost" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }} title={isActive ? 'تعطيل' : 'تفعيل'}>
                      {isActive ? <ToggleRight size={20} style={{ color: 'hsl(142 65% 55%)' }} /> : <ToggleLeft size={20} style={{ color: 'hsl(var(--muted-foreground))' }} />}
                    </button>
                    <button onClick={() => deleteCode(dc.id)} className="btn-danger" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
