import { ShoppingCart, Search, Menu, X, Settings } from 'lucide-react'
import { useState } from 'react'

interface NavbarProps {
  cartCount: number
  onCartClick: () => void
  onAdminClick: () => void
  onHomeClick: () => void
  onSearch: (q: string) => void
  searchQuery: string
}

export default function Navbar({
  cartCount,
  onCartClick,
  onAdminClick,
  onHomeClick,
  onSearch,
  searchQuery,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo */}
          <button
            onClick={onHomeClick}
            className="flex items-center gap-2 flex-shrink-0 group"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 70% 65%))',
                transform: 'rotate(45deg)',
              }}
            >
              <span
                className="text-xs font-black"
                style={{ color: 'hsl(240 20% 7%)', transform: 'rotate(-45deg)' }}
              >
                WB
              </span>
            </div>
            <span className="font-black text-xl hidden sm:block gold-text">ستايل شوب</span>
          </button>

          {/* Search bar - desktop */}
          <div className="flex-1 max-w-lg hidden md:block">
            <div className="relative">
              <Search
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              />
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                value={searchQuery}
                onChange={e => onSearch(e.target.value)}
                className="w-full bg-secondary/60 border border-border/60 rounded-xl pr-10 pl-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Mobile search toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-secondary/60 transition-colors"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="بحث"
            >
              <Search className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Cart button */}
            <button
              onClick={onCartClick}
              className="relative p-2.5 rounded-xl transition-all hover:scale-105 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 65% 63%))',
                boxShadow: cartCount > 0 ? '0 0 16px hsl(43 57% 54% / 0.5)' : 'none',
              }}
              aria-label="السلة"
            >
              <ShoppingCart className="w-5 h-5" style={{ color: 'hsl(240 20% 7%)' }} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center animate-scale-in"
                  style={{ background: 'hsl(0 80% 50%)', color: 'white' }}
                >
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>

            {/* Admin */}
            <button
              onClick={onAdminClick}
              className="p-2 rounded-xl hover:bg-secondary/60 transition-colors hidden sm:block"
              aria-label="لوحة الإدارة"
              title="لوحة الإدارة"
            >
              <Settings className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </button>

            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-secondary/60 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="القائمة"
            >
              {menuOpen ? (
                <X className="w-5 h-5 text-foreground" />
              ) : (
                <Menu className="w-5 h-5 text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {searchOpen && (
          <div className="md:hidden pb-3 animate-slide-up">
            <div className="relative">
              <Search
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              />
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                value={searchQuery}
                onChange={e => onSearch(e.target.value)}
                className="w-full bg-secondary/60 border border-border/60 rounded-xl pr-10 pl-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-all"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-3 border-t border-border/40 pt-3 animate-slide-up">
            <button
              onClick={() => { onAdminClick(); setMenuOpen(false) }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-secondary/60 text-sm font-medium text-foreground transition-colors"
            >
              <Settings className="w-4 h-4 text-primary" />
              لوحة الإدارة
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
