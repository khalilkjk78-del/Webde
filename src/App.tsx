import { useState, useEffect, useCallback } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import type { Product, Order, DiscountCode, AdminUser, SiteSettings } from './types'
import StoreFront from './pages/StoreFront'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'

// ─── Edge Function URL ────────────────────────────────────────────────────────
export const EDGE_URL = 'https://6asmxwpx--public-data.functions.blink.new'

// ─── Parse JSON array helper ──────────────────────────────────────────────────
export function parseArr(val: string | string[] | undefined): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  try { return JSON.parse(val) } catch { return [] }
}

// ─── Intro Splash ─────────────────────────────────────────────────────────────
function IntroSplash({ onDone, storeName }: { onDone: () => void; storeName: string }) {
  const [phase, setPhase] = useState<'show' | 'exit'>('show')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('exit'), 2400)
    const t2 = setTimeout(() => onDone(), 3200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onDone])

  return (
    <div
      className="intro-overlay"
      style={{ animation: phase === 'exit' ? 'introExit 0.8s ease-out forwards' : undefined }}
    >
      {/* Ambient */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 50%, hsl(43 65% 54% / 0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div className="hero-grid" />

      {/* Particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 4 + (i % 6),
          height: 4 + (i % 6),
          borderRadius: '50%',
          background: `hsl(${32 + (i % 15)} 80% 62%)`,
          left: `${(i * 5) % 95}%`,
          bottom: 0,
          animation: `particleRise ${2 + (i % 3) * 0.7}s ease-in-out ${(i % 5) * 0.3}s infinite`,
          boxShadow: `0 0 ${8 + i % 8}px hsl(43 80% 62% / 0.5)`,
        }} />
      ))}

      {/* Rings */}
      {[180, 260, 340].map((size, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: size, height: size,
          borderRadius: '50%',
          border: `1px ${i % 2 === 0 ? 'solid' : 'dashed'} hsl(43 65% 54% / ${0.16 - i * 0.04})`,
          animation: `spin ${10 + i * 5}s linear infinite ${i % 2 !== 0 ? 'reverse' : ''}`,
        }} />
      ))}

      {/* Logo */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10, animation: 'logoReveal 1.2s cubic-bezier(0.34,1.56,0.64,1) both' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '20px',
          margin: '0 auto 1.25rem',
          background: 'linear-gradient(135deg, hsl(43 55% 44%), hsl(43 80% 70%))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.2rem',
          boxShadow: '0 0 40px hsl(43 65% 54% / 0.5)',
          animation: 'scaleIn 0.8s 0.3s cubic-bezier(0.34,1.56,0.64,1) both',
        }}>👑</div>

        <div className="intro-logo-text" style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', letterSpacing: '-0.02em', lineHeight: 1 }}>
          {storeName}
        </div>

        <div className="gold-divider" style={{ margin: '1rem auto', width: 100, animation: 'fadeIn 0.6s 0.9s both' }} />

        <div style={{ color: 'hsl(43 55% 70%)', fontSize: '1rem', letterSpacing: '0.06em', animation: 'fadeIn 0.8s 1s both' }}>
          ✦ أفضل الأزياء بأفضل الأسعار ✦
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: 8, justifyContent: 'center', animation: 'fadeIn 0.6s 1.4s both' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: `hsl(43 ${55 + i * 15}% ${54 + i * 6}%)`,
              animation: `pulse ${1.2 + i * 0.2}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
            }} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [view, setView] = useState<'store' | 'admin-login' | 'admin'>('store')
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)

  // Store data
  const [products, setProducts] = useState<Product[]>([])
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>([])
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [loadingPublic, setLoadingPublic] = useState(true)

  // Admin data
  const [orders, setOrders] = useState<Order[]>([])
  const [admins, setAdmins] = useState<AdminUser[]>([])

  const toastStyle = {
    fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const,
    background: 'hsl(225 28% 9%)', color: 'hsl(43 55% 90%)',
    border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px',
  }

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch(`${EDGE_URL}?action=load`)
      if (res.ok) {
        const data = await res.json()
        setProducts(data.products || [])
        setDiscountCodes(data.discountCodes || [])
        setReviews(data.reviews || [])
        setSettings(data.settings || null)
      }
    } catch (e) {
      console.error('Load public data error:', e)
    } finally {
      setLoadingPublic(false)
    }
  }, [])

  const loadAdminData = useCallback(async () => {
    try {
      const res = await fetch(`${EDGE_URL}?action=admin-load`)
      if (res.ok) {
        const data = await res.json()
        setProducts(data.products || [])
        setOrders(data.orders || [])
        setDiscountCodes(data.discountCodes || [])
        setAdmins(data.admins || [])
        setReviews(data.reviews || [])
        setSettings(data.settings || null)
      }
    } catch (e) {
      console.error('Load admin data error:', e)
    }
  }, [])

  useEffect(() => {
    loadPublicData()
  }, [loadPublicData])

  const handleAdminLogin = (admin: AdminUser) => {
    setAdminUser(admin)
    setView('admin')
    loadAdminData()
  }

  const handleAdminLogout = () => {
    setAdminUser(null)
    setView('store')
    loadPublicData()
  }

  const storeName = settings?.storeNameAr || settings?.storeName || 'WB Style Shop'

  return (
    <>
      {/* Ambient background decorations */}
      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
        <div className="grid-overlay" />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {showIntro && (
          <IntroSplash
            storeName={storeName}
            onDone={() => setShowIntro(false)}
          />
        )}

        {!showIntro && (
          <>
            {view === 'store' && (
              <StoreFront
                products={products}
                discountCodes={discountCodes}
                reviews={reviews}
                settings={settings}
                loading={loadingPublic}
                onGoAdmin={() => setView('admin-login')}
                onRefresh={loadPublicData}
              />
            )}

            {view === 'admin-login' && (
              <AdminLogin
                onLogin={handleAdminLogin}
                onBack={() => setView('store')}
              />
            )}

            {view === 'admin' && adminUser && (
              <AdminDashboard
                admin={adminUser}
                products={products}
                orders={orders}
                discountCodes={discountCodes}
                admins={admins}
                reviews={reviews}
                settings={settings}
                onBack={handleAdminLogout}
                onRefresh={loadAdminData}
              />
            )}
          </>
        )}
      </div>

      <Toaster
        position="top-center"
        toastOptions={{
          style: toastStyle,
          duration: 3500,
        }}
      />
    </>
  )
}
