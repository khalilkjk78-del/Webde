import { useState } from 'react'
import {
  Package, ShoppingCart, Tag, Settings, Users, LogOut, Menu, X,
  BarChart3, TrendingUp, Star, ChevronLeft
} from 'lucide-react'
import type { Product, Order, DiscountCode, AdminUser, SiteSettings, Review } from '../../types'
import { hasPermission } from '../../types'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'
import AdminDiscounts from './AdminDiscounts'
import AdminSettings from './AdminSettings'
import AdminAdmins from './AdminAdmins'

const toastStyle = {
  fontFamily: 'Tajawal, sans-serif', direction: 'rtl' as const,
  background: 'hsl(225 28% 10%)', color: 'hsl(43 55% 90%)',
  border: '1px solid hsl(43 65% 54% / 0.25)', borderRadius: '12px',
}

type Tab = 'overview' | 'orders' | 'products' | 'discounts' | 'settings' | 'admins'

export default function AdminDashboard({
  admin, products, orders, discountCodes, admins, reviews, settings, onBack, onRefresh
}: {
  admin: AdminUser; products: Product[]; orders: Order[]; discountCodes: DiscountCode[];
  admins: AdminUser[]; reviews: Review[]; settings: SiteSettings | null;
  onBack: () => void; onRefresh: () => void
}) {
  const [tab, setTab] = useState<Tab>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const isSuperAdmin = Number(admin.isSuperAdmin) > 0 || admin.id === 'super'

  const navItems: { key: Tab; label: string; icon: React.ReactNode; perm?: string }[] = [
    { key: 'overview', label: 'نظرة عامة', icon: <BarChart3 size={18} /> },
    ...(hasPermission(admin, 'view_orders') ? [{ key: 'orders' as Tab, label: 'الطلبات', icon: <ShoppingCart size={18} />, perm: 'view_orders' }] : []),
    ...(hasPermission(admin, 'view_products') ? [{ key: 'products' as Tab, label: 'المنتجات', icon: <Package size={18} />, perm: 'view_products' }] : []),
    ...(hasPermission(admin, 'view_discounts') ? [{ key: 'discounts' as Tab, label: 'الخصومات', icon: <Tag size={18} />, perm: 'view_discounts' }] : []),
    ...(hasPermission(admin, 'view_settings') ? [{ key: 'settings' as Tab, label: 'الإعدادات', icon: <Settings size={18} />, perm: 'view_settings' }] : []),
    ...(isSuperAdmin ? [{ key: 'admins' as Tab, label: 'المشرفون', icon: <Users size={18} /> }] : []),
  ]

  const pendingOrders = orders.filter(o => o.status === 'pending').length
  const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + Number(o.finalPrice), 0)
  const activeProducts = products.filter(p => Number(p.isActive) > 0).length

  const stats = [
    { label: 'إجمالي الطلبات', value: orders.length, icon: '📋', color: 'hsl(210 80% 55%)', sub: `${pendingOrders} انتظار` },
    { label: 'المنتجات النشطة', value: activeProducts, icon: '📦', color: 'hsl(43 65% 54%)', sub: `${products.length} إجمالي` },
    { label: 'إيرادات مُسلَّمة', value: `${totalRevenue.toLocaleString()} دج`, icon: '💰', color: 'hsl(142 65% 50%)', sub: 'من الطلبات المكتملة' },
    { label: 'التقييمات', value: reviews.length, icon: '⭐', color: 'hsl(43 80% 60%)', sub: 'من العملاء' },
  ]

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)

  const statusColor: Record<string, string> = {
    pending: 'status-pending', confirmed: 'status-confirmed',
    shipped: 'status-shipped', delivered: 'status-delivered', cancelled: 'status-cancelled'
  }
  const statusLabel: Record<string, string> = {
    pending: 'انتظار', confirmed: 'مؤكد', shipped: 'مشحون', delivered: 'تم التسليم', cancelled: 'ملغي'
  }

  const Sidebar = () => (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div style={{ padding: '1.25rem 1.25rem 1rem', borderBottom: '1px solid hsl(43 65% 54% / 0.1)' }}>
        <div className="gold-text" style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: '0.25rem' }}>
          {settings?.storeNameAr || 'WB Style Shop'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{
            fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem',
            borderRadius: 999, background: isSuperAdmin ? 'hsl(43 65% 54% / 0.2)' : 'hsl(210 80% 50% / 0.2)',
            color: isSuperAdmin ? 'hsl(43 65% 64%)' : 'hsl(210 80% 68%)',
            border: `1px solid ${isSuperAdmin ? 'hsl(43 65% 54% / 0.3)' : 'hsl(210 80% 50% / 0.3)'}`,
          }}>
            {isSuperAdmin ? '👑 مشرف عام' : '🔧 مشرف'}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>{admin.username}</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0.75rem 0.75rem' }}>
        {navItems.map(item => (
          <button
            key={item.key}
            onClick={() => { setTab(item.key); setSidebarOpen(false) }}
            className={`admin-nav-item ${tab === item.key ? 'active' : ''}`}
            style={{ marginBottom: '0.25rem' }}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.key === 'orders' && pendingOrders > 0 && (
              <span style={{
                marginRight: 'auto', marginLeft: 0,
                background: 'hsl(0 80% 50%)', color: '#fff',
                borderRadius: 999, minWidth: 20, height: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', fontWeight: 800, padding: '0 6px',
              }}>{pendingOrders}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '1rem', borderTop: '1px solid hsl(43 65% 54% / 0.1)' }}>
        <button
          onClick={onBack}
          className="admin-nav-item"
          style={{ color: 'hsl(0 72% 60%)', width: '100%' }}
        >
          <LogOut size={18} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  )

  return (
    <div className="admin-layout" style={{ direction: 'rtl' }}>
      {/* Desktop sidebar */}
      <div style={{ position: 'sticky', top: 0, height: '100vh', flexShrink: 0, width: 260 }}>
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'hsl(225 35% 2% / 0.8)', zIndex: 799, backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div style={{ position: 'fixed', top: 0, right: sidebarOpen ? 0 : '-280px', height: '100%', zIndex: 800, transition: 'right 0.3s ease' }}>
        <Sidebar />
      </div>

      {/* Main content */}
      <div style={{ flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 100,
          background: 'hsl(225 35% 4% / 0.96)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid hsl(43 65% 54% / 0.1)',
          padding: '0 1.25rem',
          height: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="md:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))', borderRadius: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h1 style={{ fontWeight: 900, fontSize: '1.1rem', color: 'hsl(var(--foreground))' }}>
              {navItems.find(n => n.key === tab)?.label || 'لوحة التحكم'}
            </h1>
          </div>
          <button onClick={onRefresh} className="btn-ghost" style={{ padding: '0.45rem 0.9rem', borderRadius: 10, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            🔄 تحديث
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
          {tab === 'overview' && (
            <div className="page-enter">
              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {stats.map((s, i) => (
                  <div key={s.label} className="stat-card scale-in" style={{ animationDelay: `${i * 80}ms` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                      </div>
                      <div style={{ fontSize: '2rem' }}>{s.icon}</div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Recent orders */}
              {recentOrders.length > 0 && (
                <div className="glass-card-solid" style={{ borderRadius: 18, overflow: 'hidden' }}>
                  <div style={{ padding: '1.25rem', borderBottom: '1px solid hsl(var(--border))', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontWeight: 800, margin: 0 }}>آخر الطلبات</h3>
                    <button onClick={() => setTab('orders')} className="btn-ghost" style={{ padding: '0.4rem 0.8rem', borderRadius: 8, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      عرض الكل <ChevronLeft size={14} />
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>العميل</th>
                          <th>المنتج</th>
                          <th>المبلغ</th>
                          <th>الحالة</th>
                          <th>التاريخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map(o => (
                          <tr key={o.id}>
                            <td>
                              <div style={{ fontWeight: 700 }}>{o.fullName}</div>
                              <div style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>{o.phone}</div>
                            </td>
                            <td style={{ maxWidth: 160 }}>
                              <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.productName}</div>
                              <div style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>× {o.quantity}</div>
                            </td>
                            <td style={{ color: 'hsl(var(--primary))', fontWeight: 800 }}>{Number(o.finalPrice).toLocaleString()} دج</td>
                            <td>
                              <span className={`badge-status ${statusColor[o.status] || 'status-pending'}`}>
                                {statusLabel[o.status] || o.status}
                              </span>
                            </td>
                            <td style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                              {new Date(o.createdAt).toLocaleDateString('ar-DZ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {recentOrders.length === 0 && (
                <div className="glass-card" style={{ borderRadius: 18, padding: '3rem', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
                  <p>لا توجد طلبات بعد. ستظهر هنا بمجرد بدء الطلبات.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && hasPermission(admin, 'view_orders') && (
            <AdminOrders
              orders={orders}
              canManage={hasPermission(admin, 'manage_orders')}
              settings={settings}
              onRefresh={onRefresh}
            />
          )}

          {tab === 'products' && hasPermission(admin, 'view_products') && (
            <AdminProducts
              products={products}
              canManage={hasPermission(admin, 'manage_products')}
              onRefresh={onRefresh}
            />
          )}

          {tab === 'discounts' && hasPermission(admin, 'view_discounts') && (
            <AdminDiscounts
              discountCodes={discountCodes}
              canManage={hasPermission(admin, 'manage_discounts')}
              onRefresh={onRefresh}
            />
          )}

          {tab === 'settings' && hasPermission(admin, 'view_settings') && (
            <AdminSettings
              settings={settings}
              canManage={hasPermission(admin, 'manage_settings')}
              onRefresh={onRefresh}
            />
          )}

          {tab === 'admins' && isSuperAdmin && (
            <AdminAdmins
              admins={admins}
              currentAdmin={admin}
              onRefresh={onRefresh}
            />
          )}

          {/* Permission denied */}
          {tab !== 'overview' && !navItems.find(n => n.key === tab) && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'hsl(var(--muted-foreground))' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
              <p>ليس لديك صلاحية للوصول لهذه الصفحة</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
