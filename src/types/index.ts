export interface Product {
  id: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  price: number
  originalPrice?: number
  discountPercent?: number
  category: string
  sizes: string | string[]
  colors: string | string[]
  images: string | string[]
  stock: number
  isActive: string | number | boolean
  isFeatured: string | number | boolean
  createdAt: string
}

export interface Order {
  id: string
  productId: string
  productName: string
  fullName: string
  phone: string
  state: string
  city: string
  message?: string
  size?: string
  color?: string
  quantity: number
  rating?: number
  discountCode?: string
  finalPrice: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
}

export interface Review {
  id: string
  productId: string
  orderId?: string
  reviewerName: string
  rating: number
  comment?: string
  createdAt: string
}

export interface DiscountCode {
  id: string
  code: string
  discountPercent: number
  isActive: string | number | boolean
  usesLeft: number
  createdAt: string
}

export interface SiteSettings {
  id: string
  userId: string
  telegramBotToken?: string
  telegramChatId?: string
  storeName: string
  storeNameAr: string
  whatsappNumber?: string
  bannerText?: string
  logoUrl?: string
  primaryColor?: string
  heroTitle?: string
  heroSubtitle?: string
  instagramUrl?: string
  facebookUrl?: string
  tiktokUrl?: string
  createdAt: string
}

export interface AdminUser {
  id: string
  username: string
  email?: string
  password: string
  isSuperAdmin: string | number | boolean
  permissions: string
  createdAt: string
}

export const ALL_PERMISSIONS = [
  { key: 'products',  label: 'إدارة المنتجات',  icon: '📦' },
  { key: 'orders',    label: 'إدارة الطلبات',   icon: '🛒' },
  { key: 'discounts', label: 'إدارة الخصومات',  icon: '🏷️' },
  { key: 'settings',  label: 'إعدادات الموقع',  icon: '⚙️' },
  { key: 'reviews',   label: 'إدارة التقييمات', icon: '⭐' },
  { key: 'admins',    label: 'إدارة الأدمنز',   icon: '👤' },
] as const

export type PermissionKey = typeof ALL_PERMISSIONS[number]['key']

export function parseArr(val: string | string[] | undefined | null): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  try { return JSON.parse(val) } catch { return [] }
}

export function isSuperAdmin(admin: AdminUser | null): boolean {
  if (!admin) return false
  return Number(admin.isSuperAdmin) === 1
}

export function hasPermission(admin: AdminUser | null, perm: PermissionKey): boolean {
  if (!admin) return false
  if (isSuperAdmin(admin)) return true
  try {
    const perms: string[] = JSON.parse(admin.permissions || '[]')
    return perms.includes(perm)
  } catch { return false }
}

export function getOrderStatusLabel(status: string) {
  const map: Record<string, { label: string; color: string }> = {
    pending:   { label: 'قيد الانتظار', color: '#F59E0B' },
    confirmed: { label: 'مؤكد',         color: '#3B82F6' },
    shipped:   { label: 'جارٍ الشحن',   color: '#8B5CF6' },
    delivered: { label: 'تم التسليم',   color: '#10B981' },
    cancelled: { label: 'ملغي',         color: '#EF4444' },
  }
  return map[status] || { label: status, color: '#6B7280' }
}

export const EDGE_URL = 'https://6asmxwpx--public-data.functions.blink.new'

export async function apiFetch(body: object): Promise<any> {
  const res = await fetch(EDGE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
