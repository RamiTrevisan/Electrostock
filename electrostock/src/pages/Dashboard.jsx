import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { getEffectivePct, calcVenta, fmt, stockStatus, categories } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Dashboard() {
  const navigate = useNavigate()
  const { products, cajaMovs } = useStore()

  const totalProductos = products.length
  const stockBajo      = products.filter(p => stockStatus(p) === 'bajo').length
  const sinStock       = products.filter(p => stockStatus(p) === 'sin-stock').length
  const stockOk        = products.filter(p => stockStatus(p) === 'ok').length

  const totalIngresos = cajaMovs.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0)
  const totalEgresos  = cajaMovs.filter(m => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0)
  const balance       = totalIngresos - totalEgresos

  const alertas = products
    .filter(p => stockStatus(p) !== 'ok')
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5)

  const movRecientes = cajaMovs.slice(0, 4)

  const getCatNombre = id => categories.find(c => c.id === id)?.nombre ?? '—'

  return (
    <Layout>
      <div className="space-y-7">

        {/* Welcome banner */}
        <div className="rounded-2xl p-6 text-white flex items-center justify-between" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)' }}>
          <div>
            <h2 className="text-xl font-bold mb-1">Panel de control</h2>
            <p className="text-blue-200 text-sm">Resumen del estado actual del negocio · Lunes, 10 de marzo de 2026</p>
          </div>
          <div className="hidden sm:block opacity-20">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-16 h-16">
              <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.818a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .845-.143Z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total productos"
            value={totalProductos}
            sub="en catálogo"
            color="#2563eb" bg="#eff6ff"
            icon={<BoxIco color="#2563eb" />}
            onClick={() => navigate('/productos')}
          />
          <KpiCard
            label="Balance de caja"
            value={fmt(balance)}
            sub={`${cajaMovs.length} movimiento${cajaMovs.length !== 1 ? 's' : ''}`}
            color={balance >= 0 ? '#16a34a' : '#dc2626'}
            bg={balance >= 0 ? '#f0fdf4' : '#fef2f2'}
            icon={<CashIco color={balance >= 0 ? '#16a34a' : '#dc2626'} />}
            onClick={() => navigate('/caja')}
          />
          <KpiCard
            label="Stock bajo"
            value={stockBajo}
            sub="requieren reposición"
            color="#d97706" bg="#fffbeb"
            icon={<WarnIco color="#d97706" />}
            onClick={() => navigate('/stock')}
          />
          <KpiCard
            label="Sin stock"
            value={sinStock}
            sub={`${stockOk} productos OK`}
            color={sinStock > 0 ? '#dc2626' : '#16a34a'}
            bg={sinStock > 0 ? '#fef2f2' : '#f0fdf4'}
            icon={<XCircle color={sinStock > 0 ? '#dc2626' : '#16a34a'} />}
            onClick={() => navigate('/stock')}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Stock alerts */}
          <div className="xl:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold" style={{ color: '#1e3a5f' }}>Alertas de stock</h2>
              <button onClick={() => navigate('/stock')} className="text-xs font-medium cursor-pointer" style={{ color: '#2563eb' }}>
                Ver todo →
              </button>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              {alertas.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-2xl mb-1">✅</p>
                  <p className="text-sm font-medium text-gray-600">Todo el stock está en orden</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-left">
                      <Th>Producto</Th>
                      <Th>Categoría</Th>
                      <Th center>Stock</Th>
                      <Th center>Mínimo</Th>
                      <Th center>Estado</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {alertas.map((p, i) => {
                      const status = stockStatus(p)
                      return (
                        <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${i < alertas.length - 1 ? 'border-b border-gray-50' : ''}`}>
                          <td className="px-5 py-3">
                            <p className="font-medium text-gray-800 text-sm">{p.nombre}</p>
                            <p className="font-mono text-xs text-gray-400">{p.id}</p>
                          </td>
                          <td className="px-5 py-3 text-gray-500 text-xs">{getCatNombre(p.catId)}</td>
                          <td className="px-5 py-3 text-center">
                            <span className="font-bold text-sm" style={{ color: status === 'sin-stock' ? '#dc2626' : '#d97706' }}>
                              {p.stock}{p.unidad !== 'unidad' ? ' m' : ''}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center text-gray-400 text-xs">
                            {p.stockMin}{p.unidad !== 'unidad' ? ' m' : ''}
                          </td>
                          <td className="px-5 py-3 text-center">
                            <StatusBadge status={status} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">

            {/* Quick actions */}
            <div>
              <h2 className="text-base font-bold mb-3" style={{ color: '#1e3a5f' }}>Acciones rápidas</h2>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Nueva venta', icon: '🛒', path: '/ventas', color: '#16a34a' },
                  { label: 'Ver precios', icon: '💲', path: '/precios', color: '#2563eb' },
                  { label: 'Registrar mov.', icon: '📦', path: '/stock', color: '#d97706' },
                  { label: 'Ver caja', icon: '🏦', path: '/caja', color: '#7c3aed' },
                ].map(a => (
                  <button
                    key={a.path}
                    onClick={() => navigate(a.path)}
                    className="bg-white rounded-xl border border-gray-200 p-4 text-left hover:shadow-md transition-all cursor-pointer"
                  >
                    <span className="text-2xl block mb-2">{a.icon}</span>
                    <span className="text-xs font-semibold" style={{ color: a.color }}>{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent caja */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold" style={{ color: '#1e3a5f' }}>Últimos movimientos</h2>
                <button onClick={() => navigate('/caja')} className="text-xs font-medium cursor-pointer" style={{ color: '#2563eb' }}>
                  Ver todo →
                </button>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm divide-y divide-gray-50">
                {movRecientes.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-gray-400 text-center">Sin movimientos</p>
                ) : movRecientes.map(m => (
                  <div key={m.id} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{m.tipo === 'ingreso' ? '↑' : '↓'}</span>
                      <div>
                        <p className="text-xs font-medium text-gray-700 truncate max-w-[140px]">{m.descripcion}</p>
                        <p className="text-xs text-gray-400">{m.fecha}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold shrink-0" style={{ color: m.tipo === 'ingreso' ? '#16a34a' : '#dc2626' }}>
                      {m.tipo === 'ingreso' ? '+' : '−'}{fmt(m.monto)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

function KpiCard({ label, value, sub, color, bg, icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-start gap-4 cursor-pointer hover:shadow-md transition-all"
    >
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: bg }}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 mb-0.5 whitespace-nowrap">{label}</p>
        <p className="text-xl font-bold leading-none truncate" style={{ color }}>{value}</p>
        <p className="text-xs text-gray-400 mt-1">{sub}</p>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  if (status === 'sin-stock')
    return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#dc2626', backgroundColor: '#fef2f2' }}>Sin stock</span>
  return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#d97706', backgroundColor: '#fffbeb' }}>Stock bajo</span>
}

function Th({ children, center }) {
  return (
    <th className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide ${center ? 'text-center' : ''}`}>
      {children}
    </th>
  )
}

function BoxIco({ color })  { return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-5 h-5"><path d="M2 3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H2Z"/><path fillRule="evenodd" d="M2 7.5h16l-.811 7.71a2 2 0 0 1-1.99 1.79H4.802a2 2 0 0 1-1.99-1.79L2 7.5ZM7 11a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2H8a1 1 0 0 1-1-1Z" clipRule="evenodd"/></svg> }
function WarnIco({ color }) { return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-5 h-5"><path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd"/></svg> }
function XCircle({ color }) { return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-5 h-5"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clipRule="evenodd"/></svg> }
function CashIco({ color }) { return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-5 h-5"><path d="M1 4.25a3.733 3.733 0 0 1 2.25-.75h13.5c.844 0 1.623.279 2.25.75A2.25 2.25 0 0 0 16.75 2H3.25A2.25 2.25 0 0 0 1 4.25ZM1 7.25a3.733 3.733 0 0 1 2.25-.75h13.5c.844 0 1.623.279 2.25.75A2.25 2.25 0 0 0 16.75 5H3.25A2.25 2.25 0 0 0 1 7.25ZM7 8a1 1 0 0 1 1 1 2 2 0 1 0 4 0 1 1 0 0 1 1-1h3.75A2.25 2.25 0 0 1 19 10.25v5.5A2.25 2.25 0 0 1 16.75 18H3.25A2.25 2.25 0 0 1 1 15.75v-5.5A2.25 2.25 0 0 1 3.25 8H7Z"/></svg> }
