import { useState } from 'react'
import { Lock, Eye, EyeOff, Shield } from 'lucide-react'
import { AdminSession, AdminUser } from '../../types'
import { EDGE_URL } from '../../App'
import toast from 'react-hot-toast'

interface Props {
  onLogin: (admin: AdminUser) => void
  onBack: () => void
}

export default function AdminLogin({ onLogin, onBack }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email.trim() || !password) return
    setLoading(true)
    try {
      await blink.auth.signInWithEmail(email.trim(), password)
      // Look up admin record
      const admins = await blink.db.admins.list({ where: { email: email.trim() } })
      if (admins.length === 0) {
        await blink.auth.signOut()
        toast.error('ليس لديك صلاحية الوصول للوحة الإدارة', {
          style: { fontFamily: 'Tajawal', direction: 'rtl', background: 'hsl(228 28% 8%)', color: 'hsl(43 60% 90%)' },
        })
        setLoading(false)
        return
      }
      const admin = admins[0] as unknown as {
        id: string; username: string; email: string; password: string
        isSuperAdmin: string | number; permissions: string; createdAt: string
      }
      const perms: string[] = admin.permissions ? JSON.parse(admin.permissions) : []
      onLogin({
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          password: '',
          isSuperAdmin: admin.isSuperAdmin,
          permissions: admin.permissions,
          createdAt: admin.createdAt,
        },
        isSuper: Number(admin.isSuperAdmin) > 0,
        permissions: perms,
      })
    } catch (err) {
      const msg = err instanceof BlinkAuthError
        ? 'بريد إلكتروني أو كلمة مرور غير صحيحة'
        : 'حدث خطأ، يرجى المحاولة لاحقاً'
      toast.error(msg, {
        style: { fontFamily: 'Tajawal', direction: 'rtl', background: 'hsl(228 28% 8%)', color: 'hsl(43 60% 90%)' },
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" dir="rtl">
      {/* Background */}
      <div className="fixed inset-0 hero-bg" />
      <div className="fixed inset-0 hero-grid-pattern opacity-30" />

      <div className="relative w-full max-w-sm animate-scale-in">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-glow-pulse"
            style={{ background: 'linear-gradient(135deg, hsl(43 55% 46%), hsl(43 78% 68%))', transform: 'rotate(45deg)' }}
          >
            <Lock className="w-7 h-7" style={{ color: 'hsl(228 30% 4%)', transform: 'rotate(-45deg)' }} />
          </div>
          <h1 className="text-2xl font-black gold-text mb-1">لوحة الإدارة</h1>
          <p className="text-sm text-muted-foreground">تسجيل دخول المشرف</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-sm font-bold text-foreground block mb-1.5">البريد الإلكتروني</label>
            <input
              type="email"
              className="form-input"
              placeholder="admin@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              dir="ltr"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-foreground block mb-1.5">كلمة المرور</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                className="form-input pl-10"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                dir="ltr"
              />
              <button
                type="button"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading || !email.trim() || !password}
            className="btn-gold w-full py-3.5 rounded-xl text-base flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <><div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />جارٍ الدخول...</>
            ) : (
              <><Shield className="w-5 h-5" />دخول لوحة التحكم</>
            )}
          </button>

          <button
            onClick={onBack}
            className="w-full py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            ← العودة للمتجر
          </button>
        </div>

        {/* Security note */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          هذه الصفحة للمشرفين المعتمدين فقط
        </p>
      </div>
    </div>
  )
}
