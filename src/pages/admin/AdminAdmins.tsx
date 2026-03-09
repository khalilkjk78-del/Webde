import { useState } from 'react'
import { Plus, Trash2, Shield, Edit2, X, Check, Eye, EyeOff } from 'lucide-react'
import { EDGE_URL } from '../../App'
import type { AdminUser } from '../../types'
import { ALL_PERMISSIONS, hasPermission } from '../../types'
import toast from 'react-hot-toast'

const toastStyle = { fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const, background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)', border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px' }

const inp: React.CSSProperties = {
  background: 'hsl(225 22% 11%)', border: '1.5px solid hsl(var(--border))',
  borderRadius: 12, color: 'hsl(var(--foreground))', padding: '0.7rem 0.9rem',
  fontFamily: 'Tajawal, sans-serif', fontSize: '0.9rem', outline: 'none',
  width: '100%', direction: 'rtl', transition: 'border-color 0.2s',
}

interface AddForm {
  username: string
  password: string
  isSuperAdmin: boolean
  permissions: string[]
}

export default function AdminAdmins({ admins, currentAdmin, onRefresh }: {
  admins: AdminUser[]; currentAdmin: AdminUser; onRefresh: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [form, setForm] = useState<AddForm>({ username: '', password: '', isSuperAdmin: false, permissions: [] })
  const [saving, setSaving] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const openAdd = () => {
    setEditing(null)
    setForm({ username: '', password: '', isSuperAdmin: false, permissions: [] })
    setShowForm(true)
  }

  const openEdit = (admin: AdminUser) => {
    let perms: string[] = []
    try { perms = JSON.parse(admin.permissions || '[]') } catch {}
    setEditing(admin)
    setForm({
      username: admin.username,
      password: '',
      isSuperAdmin: Number(admin.isSuperAdmin) > 0,
      permissions: perms,
    })
    setShowForm(true)
  }

  const togglePermission = (key: string) => {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(key)
        ? f.permissions.filter(p => p !== key)
        : [...f.permissions, key]
    }))
  }

  const handleSave = async () => {
    if (!form.username.trim()) {
      toast.error('يرجى إدخال اسم المستخدم', { style: toastStyle })
      return
    }
    if (!editing && !form.password) {
      toast.error('يرجى إدخال كلمة المرور', { style: toastStyle })
      return
    }
    setSaving(true)
    try {
      const data: any = {
        username: form.username.trim(),
        isSuperAdmin: form.isSuperAdmin ? '1' : '0',
        permissions: JSON.stringify(form.permissions),
      }
      if (form.password) data.password = form.password

      if (editing) {
        await fetch(EDGE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ table: 'admins', operation: 'update', id: editing.id, data })
        })
        toast.success('✅ تم تحديث المشرف', { style: toastStyle })
      } else {
        await fetch(EDGE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            table: 'admins', operation: 'create',
            data: { ...data, createdAt: new Date().toISOString() }
          })
        })
        toast.success('✅ تمت إضافة المشرف الجديد', { style: toastStyle })
      }
      setShowForm(false)
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (id === currentAdmin.id) {
      toast.error('لا يمكنك حذف حسابك الخاص', { style: toastStyle })
      return
    }
    if (!confirm('حذف هذا المشرف؟')) return
    try {
      await fetch(EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'admins', operation: 'delete', id })
      })
      toast.success('تم الحذف', { style: toastStyle })
      onRefresh()
    } catch {
      toast.error('حدث خطأ', { style: toastStyle })
    }
  }

  const focusBorder = {
    onFocus: (e: any) => (e.target.style.borderColor = 'hsl(43 65% 54% / 0.7)'),
    onBlur: (e: any) => (e.target.style.borderColor = 'hsl(var(--border))')
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.25rem' }}>إدارة المشرفين</h2>
          <p style={{ fontSize: '0.82rem', color: 'hsl(var(--muted-foreground))' }}>
            {admins.length} مشرف • إضافة وتعديل وتحديد الصلاحيات
          </p>
        </div>
        <button
          onClick={openAdd}
          className="btn-gold"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.7rem 1.25rem', borderRadius: 12, fontSize: '0.9rem' }}
        >
          <Plus size={18} /> إضافة مشرف
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-content" style={{ maxWidth: 620 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontWeight: 900, fontSize: '1.1rem' }}>
                {editing ? '✏️ تعديل المشرف' : '➕ إضافة مشرف جديد'}
              </h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>اسم المستخدم *</label>
                <input style={inp} placeholder="username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} {...focusBorder} />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>
                  كلمة المرور {editing && <span style={{ color: 'hsl(var(--muted-foreground))', fontWeight: 400 }}>(اتركها فارغة للإبقاء على الحالية)</span>}
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    style={{ ...inp, paddingLeft: '3rem' }}
                    type={showPass ? 'text' : 'password'}
                    placeholder={editing ? '(لم يتغير)' : '••••••••'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    {...focusBorder}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', padding: 0 }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Super admin toggle */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <div
                    className={`switch-track ${form.isSuperAdmin ? 'on' : ''}`}
                    onClick={() => setForm(f => ({ ...f, isSuperAdmin: !f.isSuperAdmin, permissions: !f.isSuperAdmin ? [] : f.permissions }))}
                  >
                    <div className="switch-thumb" />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>👑 مشرف عام (Super Admin)</span>
                    <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', margin: '2px 0 0' }}>
                      يمتلك صلاحيات كاملة على جميع الوظائف
                    </p>
                  </div>
                </label>
              </div>

              {/* Permissions */}
              {!form.isSuperAdmin && (
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Shield size={15} style={{ color: 'hsl(var(--primary))' }} />
                    الصلاحيات المحددة
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                    {ALL_PERMISSIONS.map(perm => {
                      const isChecked = form.permissions.includes(perm.key)
                      return (
                        <label
                          key={perm.key}
                          className={`perm-item ${isChecked ? 'active' : ''}`}
                          onClick={() => togglePermission(perm.key)}
                        >
                          <div style={{
                            width: 20, height: 20, borderRadius: 5, border: `2px solid ${isChecked ? 'hsl(43 65% 54%)' : 'hsl(var(--border))'}`,
                            background: isChecked ? 'hsl(43 65% 54%)' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.15s', flexShrink: 0,
                          }}>
                            {isChecked && <Check size={12} style={{ color: 'hsl(225 35% 4%)' }} />}
                          </div>
                          <span style={{ fontSize: '0.85rem' }}>
                            <span style={{ marginLeft: 4 }}>{perm.icon}</span>
                            {perm.label}
                          </span>
                        </label>
                      )
                    })}
                  </div>

                  {/* Quick select */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setForm(f => ({ ...f, permissions: ALL_PERMISSIONS.map(p => p.key) }))}
                      className="btn-ghost"
                      style={{ padding: '0.4rem 0.8rem', borderRadius: 8, fontSize: '0.78rem' }}
                    >
                      تحديد الكل
                    </button>
                    <button
                      onClick={() => setForm(f => ({ ...f, permissions: [] }))}
                      className="btn-ghost"
                      style={{ padding: '0.4rem 0.8rem', borderRadius: 8, fontSize: '0.78rem' }}
                    >
                      إلغاء الكل
                    </button>
                    <button
                      onClick={() => setForm(f => ({ ...f, permissions: ['view_orders', 'manage_orders', 'view_products'] }))}
                      className="btn-ghost"
                      style={{ padding: '0.4rem 0.8rem', borderRadius: 8, fontSize: '0.78rem' }}
                    >
                      مشرف طلبات
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button onClick={handleSave} disabled={saving} className="btn-gold" style={{ flex: 1, padding: '0.85rem', borderRadius: 12, fontSize: '0.95rem' }}>
                  {saving ? '⏳ جارٍ...' : editing ? '💾 حفظ التعديلات' : '✅ إضافة المشرف'}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-ghost" style={{ padding: '0.85rem 1.25rem', borderRadius: 12, fontSize: '0.95rem' }}>
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admins list */}
      {admins.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'hsl(var(--muted-foreground))' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
          <p>لا يوجد مشرفون مُضافون</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {admins.map(admin => {
            const isSuperAdmin = Number(admin.isSuperAdmin) > 0
            let permissions: string[] = []
            try { permissions = JSON.parse(admin.permissions || '[]') } catch {}
            const isCurrentUser = admin.id === currentAdmin.id

            return (
              <div key={admin.id} className="glass-card" style={{ borderRadius: 16, padding: '1.1rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                {/* Avatar */}
                <div style={{
                  width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                  background: isSuperAdmin ? 'linear-gradient(135deg, hsl(43 55% 44%), hsl(43 80% 68%))' : 'hsl(var(--secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem',
                  boxShadow: isSuperAdmin ? '0 0 15px hsl(43 65% 54% / 0.3)' : 'none',
                }}>
                  {isSuperAdmin ? '👑' : '🔧'}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800 }}>{admin.username}</span>
                    {isCurrentUser && (
                      <span style={{ fontSize: '0.68rem', background: 'hsl(142 65% 40% / 0.15)', color: 'hsl(142 65% 55%)', border: '1px solid hsl(142 65% 40% / 0.3)', padding: '0.1rem 0.5rem', borderRadius: 6, fontWeight: 700 }}>
                        أنت
                      </span>
                    )}
                    <span style={{ fontSize: '0.72rem', background: isSuperAdmin ? 'hsl(43 65% 54% / 0.15)' : 'hsl(var(--secondary))', color: isSuperAdmin ? 'hsl(43 65% 64%)' : 'hsl(var(--muted-foreground))', border: `1px solid ${isSuperAdmin ? 'hsl(43 65% 54% / 0.3)' : 'hsl(var(--border))'}`, padding: '0.1rem 0.5rem', borderRadius: 6, fontWeight: 700 }}>
                      {isSuperAdmin ? 'مشرف عام' : 'مشرف عادي'}
                    </span>
                  </div>

                  {/* Permissions */}
                  {!isSuperAdmin && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {permissions.length > 0 ? permissions.map(perm => {
                        const permInfo = ALL_PERMISSIONS.find(p => p.key === perm)
                        return permInfo ? (
                          <span key={perm} style={{ fontSize: '0.7rem', background: 'hsl(43 65% 54% / 0.1)', color: 'hsl(43 65% 68%)', border: '1px solid hsl(43 65% 54% / 0.2)', padding: '0.1rem 0.45rem', borderRadius: 5 }}>
                            {permInfo.icon} {permInfo.label}
                          </span>
                        ) : null
                      }) : (
                        <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>لا توجد صلاحيات</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button onClick={() => openEdit(admin)} className="btn-ghost" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    <Edit2 size={15} />
                  </button>
                  {!isCurrentUser && (
                    <button onClick={() => handleDelete(admin.id)} className="btn-danger" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
