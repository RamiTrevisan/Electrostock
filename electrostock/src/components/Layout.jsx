import { useNavigate, useLocation } from 'react-router-dom'

const NAV = [
  { label: 'Dashboard', path: '/dashboard', icon: HomeIcon,      roles: ['Administrador', 'Supervisor'] },
  { label: 'Productos', path: '/productos', icon: BoxIcon,       roles: ['Administrador', 'Supervisor'] },
  { label: 'Stock',     path: '/stock',     icon: WarehouseIcon, roles: ['Administrador', 'Supervisor'] },
  { label: 'Precios',   path: '/precios',   icon: TagIcon,       roles: ['Administrador', 'Supervisor', 'Vendedor'] },
  { label: 'Ventas',    path: '/ventas',    icon: CartIcon,      roles: ['Administrador', 'Supervisor', 'Vendedor'] },
  { label: 'Caja',      path: '/caja',      icon: CashIcon,      roles: ['Administrador', 'Supervisor', 'Vendedor'] },
  { label: 'Reportes',  path: '/reportes',  icon: ChartIcon,     roles: ['Administrador', 'Supervisor'] },
]

export default function Layout({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = (() => { try { return JSON.parse(sessionStorage.getItem('es_user') || '{}') } catch { return {} } })()
  const visibleNav = NAV.filter(item => !user.rol || item.roles.includes(user.rol))

  return (
    <div className="min-h-screen flex font-sans bg-gray-50">
      {/* Sidebar */}
      <aside
        className="w-60 flex flex-col py-8 px-4 text-white fixed inset-y-0 left-0 z-20"
        style={{ backgroundColor: '#1e3a5f' }}
      >
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#2563eb' }}>
            <BoltIcon />
          </div>
          <span className="text-lg font-bold tracking-wide">ElectroStock</span>
        </div>

        <nav className="flex-1 space-y-1">
          {visibleNav.map(({ label, path, icon: Icon }) => {
            const active = pathname === path || pathname.startsWith(path + '/')
            return (
              <button
                key={label}
                onClick={() => navigate(path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-blue-200 hover:bg-white/10 hover:text-white'
                }`}
                style={active ? { backgroundColor: '#2563eb' } : {}}
              >
                <Icon />
                {label}
              </button>
            )
          })}
        </nav>

        {/* Current user */}
        {user.nombre && (
          <div className="px-3 py-2 mb-1 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
            <p className="text-xs text-blue-300 font-medium">{user.nombre}</p>
            <p className="text-xs text-blue-400 truncate">{user.email}</p>
            {user.rol && <span className="text-xs font-semibold px-1.5 py-0.5 rounded mt-1 inline-block" style={{ backgroundColor: '#2563eb', color: 'white', fontSize: '10px' }}>{user.rol}</span>}
          </div>
        )}
        <button
          onClick={() => { sessionStorage.removeItem('es_user'); navigate('/login') }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogoutIcon />
          Cerrar sesión
        </button>
      </aside>

      {/* Page wrapper */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-bold" style={{ color: '#1e3a5f' }}>
              Bienvenido{user.nombre ? `, ${user.nombre}` : ''}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">Lunes, 10 de marzo de 2026</p>
          </div>
          {user.rol && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full text-white" style={{ backgroundColor: '#2563eb' }}>
              {user.rol}
            </span>
          )}
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  )
}

/* ── Icons ── */

function BoltIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
      <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.818a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .845-.143Z" clipRule="evenodd" />
    </svg>
  )
}
function HomeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
    </svg>
  )
}
function BoxIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path d="M2 3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H2Z" />
      <path fillRule="evenodd" d="M2 7.5h16l-.811 7.71a2 2 0 0 1-1.99 1.79H4.802a2 2 0 0 1-1.99-1.79L2 7.5ZM7 11a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2H8a1 1 0 0 1-1-1Z" clipRule="evenodd" />
    </svg>
  )
}
function WarehouseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path fillRule="evenodd" d="M.99 5.24A2.25 2.25 0 0 1 3.25 3h13.5A2.25 2.25 0 0 1 19.01 5.24l.683 7.523A3.75 3.75 0 0 1 16 16.5H4a3.75 3.75 0 0 1-3.692-3.737L.99 5.24Zm3.51-.99a.75.75 0 0 0-.75.75v3.99l2.25-.003V5a.75.75 0 0 0-.75-.75H4.5Zm5.25 0a.75.75 0 0 0-.75.75v3.987l2.25-.003V5a.75.75 0 0 0-.75-.75H9.75Zm4.5 0a.75.75 0 0 0-.75.75v3.984l2.25-.003V5a.75.75 0 0 0-.75-.75H14.25Z" clipRule="evenodd" />
    </svg>
  )
}
function TagIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path fillRule="evenodd" d="M5.5 3A2.5 2.5 0 0 0 3 5.5v2.879a2.5 2.5 0 0 0 .732 1.767l6.5 6.5a2.5 2.5 0 0 0 3.536 0l2.878-2.878a2.5 2.5 0 0 0 0-3.536l-6.5-6.5A2.5 2.5 0 0 0 8.38 3H5.5ZM6 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
    </svg>
  )
}
function CartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path d="M1 1.75A.75.75 0 0 1 1.75 1h1.628a1.75 1.75 0 0 1 1.734 1.51L5.18 3a65.25 65.25 0 0 1 13.36 1.412.75.75 0 0 1 .58.875 48.645 48.645 0 0 1-1.618 6.2.75.75 0 0 1-.712.513H6a2.503 2.503 0 0 0-2.292 1.5H17.25a.75.75 0 0 1 0 1.5H2.76a.75.75 0 0 1-.748-.807 4.002 4.002 0 0 1 2.716-3.486L3.626 2.716a.25.25 0 0 0-.248-.216H1.75A.75.75 0 0 1 1 1.75ZM6 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM15.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
    </svg>
  )
}
function CashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path d="M1 4.25a3.733 3.733 0 0 1 2.25-.75h13.5c.844 0 1.623.279 2.25.75A2.25 2.25 0 0 0 16.75 2H3.25A2.25 2.25 0 0 0 1 4.25ZM1 7.25a3.733 3.733 0 0 1 2.25-.75h13.5c.844 0 1.623.279 2.25.75A2.25 2.25 0 0 0 16.75 5H3.25A2.25 2.25 0 0 0 1 7.25ZM7 8a1 1 0 0 1 1 1 2 2 0 1 0 4 0 1 1 0 0 1 1-1h3.75A2.25 2.25 0 0 1 19 10.25v5.5A2.25 2.25 0 0 1 16.75 18H3.25A2.25 2.25 0 0 1 1 15.75v-5.5A2.25 2.25 0 0 1 3.25 8H7Z" />
    </svg>
  )
}
function ChartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path d="M15.5 2A1.5 1.5 0 0 0 14 3.5v13a1.5 1.5 0 0 0 3 0v-13A1.5 1.5 0 0 0 15.5 2ZM9.5 6A1.5 1.5 0 0 0 8 7.5v9a1.5 1.5 0 0 0 3 0v-9A1.5 1.5 0 0 0 9.5 6ZM3.5 10A1.5 1.5 0 0 0 2 11.5v5a1.5 1.5 0 0 0 3 0v-5A1.5 1.5 0 0 0 3.5 10Z" />
    </svg>
  )
}
function LogoutIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
      <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-1.08a.75.75 0 1 0-1.08-1.04l-2.25 2.25a.75.75 0 0 0 0 1.04l2.25 2.25a.75.75 0 1 0 1.08-1.04l-1.048-1.08H18.25A.75.75 0 0 0 19 10Z" clipRule="evenodd" />
    </svg>
  )
}
