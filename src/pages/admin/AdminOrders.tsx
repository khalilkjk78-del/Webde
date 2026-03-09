import { useState } from 'react'
import { Search, ChevronDown, Phone, MapPin, Package, MessageSquare, Trash2 } from 'lucide-react'
import { EDGE_URL } from '../../App'
import type { Order, SiteSettings } from '../../types'
import toast from 'react-hot-toast'

const toastStyle = { fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const, background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)', border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px' }

const STATUS_OPTIONS = [
  { key: 'pending', label: 'انتظار', emoji: '⏳', cls: 'status-pending' },
  { key: 'confirmed', label: 'مؤكد', emoji: '✅', cls: 'status-confirmed' },
  { key: 'shipped', label: 'مشحون', emoji: '🚚', cls: 'status-shipped' },
  { key: 'delivered', label: 'تم التسليم', emoji: '📦', cls: 'status-delivered' },
  { key: 'cancelled', label: 'ملغي', emoji: '❌', cls: 'status-cancelled' },
]

function getStatusInfo(status: string) {
  return STATUS_OPTIONS.find(s => s.key === status) || STATUS_OPTIONS[0]
}

export default function AdminOrders({ orders, canManage, settings, onRefresh }: {
  orders: Order[]; canManage: boolean; settings: SiteSettings | null; onRefresh: () => void
}) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  const filtered = orders.filter(o => {
    const matchSearch = !search || o.fullName.includes(search) || o.phone.includes(search) || o.productName.includes(search)
    const matchStatus = filterStatus === 'all' || o.status === filterStatus
    return matchSearch && matchStatus
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const stats = STATUS_OPTIONS.map(s => ({
    ...s,
    count: orders.filter(o => o.status === s.key).length
  }))

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'orders', operation: 'update', id, data: { status } })
      })
      toast.success(`✅ تم تحديث حالة الطلب إلى: ${getStatusInfo(status).label}`, { style: toastStyle })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    } finally {
      setUpdating(null)
    }
  }

  const deleteOrder = async (id: string) => {
    if (!confirm('حذف هذا الطلب نهائياً؟')) return
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'orders', operation: 'delete', id })
      })
      toast.success('تم حذف الطلب', { style: toastStyle })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    }
  }

  const inp: React.CSSProperties = {
    background: 'hsl(225 22% 11%)', border: '1.5px solid hsl(var(--border))',
    borderRadius: 12, color: 'hsl(var(--foreground))', padding: '0.65rem 0.9rem',
    fontFamily: 'Tajawal, sans-serif', fontSize: '0.9rem', outline: 'none',
    width: '100%', direction: 'rtl', transition: 'border-color 0.2s',
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.25rem' }}>الطلبات</h2>
          <p style={{ fontSize: '0.82rem', color: 'hsl(var(--muted-foreground))' }}>
            {orders.length} طلب إجمالي • {orders.filter(o => o.status === 'pending').length} في الانتظار
          </p>
        </div>
      </div>

      {/* Status stats */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
        <button
          onClick={() => setFilterStatus('all')}
          className={`category-pill ${filterStatus === 'all' ? 'active' : ''}`}
        >
          الكل ({orders.length})
        </button>
        {stats.map(s => (
          <button
            key={s.key}
            onClick={() => setFilterStatus(s.key)}
            className={`category-pill ${filterStatus === s.key ? 'active' : ''}`}
          >
            {s.emoji} {s.label} ({s.count})
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <Search style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))', width: 18, height: 18 }} />
        <input style={{ ...inp, paddingRight: '2.5rem' }} placeholder="ابحث بالاسم أو الهاتف أو المنتج..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'hsl(var(--muted-foreground))' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <p>لا توجد طلبات</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {filtered.map(o => {
            const statusInfo = getStatusInfo(o.status)
            const isExpanded = expandedId === o.id
            return (
              <div key={o.id} className="glass-card" style={{ borderRadius: 16, overflow: 'hidden', transition: 'all 0.2s' }}>
                {/* Header */}
                <div
                  style={{ padding: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                  onClick={() => setExpandedId(isExpanded ? null : o.id)}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800 }}>{o.fullName}</span>
                      <span className={`badge-status ${statusInfo.cls}`}>{statusInfo.emoji} {statusInfo.label}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
                      <span>📦 {o.productName}</span>
                      <span>× {o.quantity}</span>
                      <span className="gold-text-static" style={{ fontWeight: 800 }}>💰 {Number(o.finalPrice).toLocaleString()} دج</span>
                    </div>
                  </div>
                  <ChevronDown size={18} style={{ flexShrink: 0, color: 'hsl(var(--muted-foreground))', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>

                {/* Expanded */}
                {isExpanded && (
                  <div style={{ padding: '0 1rem 1rem', borderTop: '1px solid hsl(var(--border))' }} className="animate-fade-in">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', paddingTop: '0.75rem', marginBottom: '1rem' }}>
                      <div className="glass-card" style={{ borderRadius: 12, padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: 4 }}>معلومات الاتصال</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <Phone size={14} style={{ color: 'hsl(var(--primary))' }} />
                          <a href={`tel:${o.phone}`} style={{ color: 'hsl(var(--foreground))', fontWeight: 700, textDecoration: 'none' }}>{o.phone}</a>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <MapPin size={14} style={{ color: 'hsl(var(--primary))' }} />
                          <span style={{ fontSize: '0.88rem' }}>{o.state} — {o.city}</span>
                        </div>
                      </div>

                      <div className="glass-card" style={{ borderRadius: 12, padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: 4 }}>تفاصيل الطلب</div>
                        <div style={{ fontSize: '0.88rem', display: 'grid', gap: 3 }}>
                          {o.size && <span>📏 المقاس: <b>{o.size}</b></span>}
                          {o.color && <span>🎨 اللون: <b>{o.color}</b></span>}
                          {o.discountCode && <span>🏷️ كود الخصم: <b>{o.discountCode}</b></span>}
                          <span>📅 {new Date(o.createdAt).toLocaleDateString('ar-DZ', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                      </div>

                      {o.message && (
                        <div className="glass-card" style={{ borderRadius: 12, padding: '0.75rem' }}>
                          <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MessageSquare size={13} /> ملاحظات العميل
                          </div>
                          <p style={{ fontSize: '0.88rem', margin: 0 }}>{o.message}</p>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    {canManage && (
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'hsl(var(--muted-foreground))', marginBottom: 8 }}>تغيير الحالة</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {STATUS_OPTIONS.map(s => (
                            <button
                              key={s.key}
                              onClick={() => updateStatus(o.id, s.key)}
                              disabled={updating === o.id || o.status === s.key}
                              style={{
                                padding: '0.4rem 0.85rem', borderRadius: 8, border: 'none',
                                cursor: o.status === s.key ? 'default' : 'pointer',
                                fontFamily: 'Tajawal', fontWeight: 700, fontSize: '0.82rem',
                                transition: 'all 0.15s',
                                opacity: o.status === s.key ? 1 : 0.7,
                              }}
                              className={o.status === s.key ? s.cls + ' badge-status' : 'btn-ghost'}
                            >
                              {updating === o.id ? '...' : `${s.emoji} ${s.label}`}
                            </button>
                          ))}
                          <button
                            onClick={() => deleteOrder(o.id)}
                            className="btn-danger"
                            style={{ padding: '0.4rem 0.85rem', borderRadius: 8, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Trash2 size={14} /> حذف
                          </button>
                        </div>
                      </div>
                    )}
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
