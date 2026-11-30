import { useEffect, useState } from 'react'
import { LogOut, MessageCircleQuestion, PanelTop, Search } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState('')

  useEffect(() => {
    setSearch('')
    window.dispatchEvent(new CustomEvent('chatterspace-search', { detail: '' }))
  }, [location.pathname])

  const updateSearch = (value: string) => {
    setSearch(value)
    window.dispatchEvent(new CustomEvent('chatterspace-search', { detail: value }))
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navItems = [
    { to: '/faq', label: 'Questions', fullLabel: 'Questions fréquentes', icon: MessageCircleQuestion },
    { to: '/stages', label: 'Étapes', fullLabel: 'Conversation par étapes', icon: PanelTop },
  ]

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <NavLink to="/faq" className="flex items-center gap-2 font-semibold text-ink">
          <span className="border-b-2 border-primary pb-0.5">EXG</span>
        </NavLink>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ to, fullLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
                isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-canvas hover:text-ink'
              }`
            }
          >
            <Icon size={19} />
            {fullLabel}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
            {user?.username.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{user?.username}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-danger" aria-label="Se déconnecter">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-white lg:block">
        {sidebar}
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/80 bg-white/90 px-4 backdrop-blur-xl lg:px-8">
          <div className="font-semibold tracking-tight text-ink sm:hidden">
            <span className="border-b-2 border-primary pb-0.5">EXG</span>
          </div>
          <div className="hidden text-sm font-semibold text-ink sm:block">Espace de travail</div>
          <label className="relative ml-auto min-w-0 w-full max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Rechercher..."
              aria-label="Recherche rapide"
              className="h-10 w-full rounded-xl border border-border/80 bg-slate-50/80 pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <button
            onClick={() => void handleLogout()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-slate-100 hover:text-danger lg:hidden"
            aria-label="Se déconnecter"
            title={`Déconnexion — ${user?.username ?? ''}`}
          >
            <LogOut size={18} />
          </button>
        </header>
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-28 sm:pt-6 lg:p-8">
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-border/80 bg-white/95 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl lg:hidden"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition ${
                isActive ? 'text-primary' : 'text-muted hover:bg-slate-50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -top-2 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-primary" />}
                <Icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
