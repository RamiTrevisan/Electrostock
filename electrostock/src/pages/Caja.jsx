import { useState } from 'react'
import Layout from '../components/Layout'
import { fmt } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Caja() {
  const { cajaMovs, setCajaMovs } = useStore()
  const [tab, setTab] = useState('movimientos')
  const [nuevoForm, setNuevoForm] = useState({ tipo: 'ingreso', descripcion: '', monto: '', metodo: 'efectivo' })

  const totalIngresos = cajaMovs.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0)
  const totalEgresos  = cajaMovs.filter(m => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0)
  const balance       = totalIngresos - totalEgresos

  const handleNuevo = e => {
    e.preventDefault()
    setCajaMovs(prev => [{
      id: Date.now(),
      tipo:        nuevoForm.tipo,
      descripcion: nuevoForm.descripcion,
      monto:       Number(nuevoForm.monto),
      metodo:      nuevoForm.metodo,
      fecha:       'ahora',
    }, ...prev])
    setNuevoForm({ tipo: 'ingreso', descripcion: '', monto: '', metodo: 'efectivo' })
    setTab('movimientos')
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold" style={{ color: '#1e3a5f' }}>Caja</h2>
          <p className="text-xs text-gray-400 mt-0.5">Registro de ingresos y egresos en ARS</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Balance</p>
            <p className="text-2xl font-bold" style={{ color: balance >= 0 ? '#16a34a' : '#dc2626' }}>
              {fmt(balance)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Total Ingresos</p>
            <p className="text-2xl font-bold" style={{ color: '#16a34a' }}>{fmt(totalIngresos)}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Total Egresos</p>
            <p className="text-2xl font-bold" style={{ color: '#dc2626' }}>{fmt(totalEgresos)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          {[['movimientos', 'Movimientos'], ['nuevo', 'Nuevo movimiento']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setTab(val)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                tab === val ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Movimientos ── */}
        {tab === 'movimientos' && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left">
                  <Th>Fecha</Th>
                  <Th>Tipo</Th>
                  <Th>Descripción</Th>
                  <Th>Método</Th>
                  <Th right>Monto</Th>
                </tr>
              </thead>
              <tbody>
                {cajaMovs.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400">Sin movimientos registrados</td></tr>
                )}
                {cajaMovs.map((m, i) => (
                  <tr key={m.id} className={`hover:bg-gray-50 transition-colors ${i < cajaMovs.length - 1 ? 'border-b border-gray-50' : ''}`}>
                    <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">{m.fecha}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize"
                        style={m.tipo === 'ingreso'
                          ? { color: '#16a34a', backgroundColor: '#f0fdf4' }
                          : { color: '#dc2626', backgroundColor: '#fef2f2' }}
                      >
                        {m.tipo === 'ingreso' ? '↑ ' : '↓ '}{m.tipo}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-700 max-w-xs truncate">{m.descripcion}</td>
                    <td className="px-5 py-3.5 text-gray-500 capitalize text-xs">{m.metodo}</td>
                    <td
                      className="px-5 py-3.5 text-right font-semibold"
                      style={{ color: m.tipo === 'ingreso' ? '#16a34a' : '#dc2626' }}
                    >
                      {m.tipo === 'egreso' ? '−' : '+'}{fmt(m.monto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Nuevo movimiento ── */}
        {tab === 'nuevo' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-md">
            <form onSubmit={handleNuevo} className="space-y-4">

              {/* Tipo */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Tipo de movimiento</label>
                <div className="flex gap-3">
                  {['ingreso', 'egreso'].map(t => (
                    <label key={t} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio" name="tipo" value={t}
                        checked={nuevoForm.tipo === t}
                        onChange={e => setNuevoForm(f => ({ ...f, tipo: e.target.value }))}
                        className="accent-blue-600"
                      />
                      <span
                        className={`text-sm font-medium capitalize px-3 py-1 rounded-lg border transition-colors ${
                          nuevoForm.tipo === t ? 'text-white border-transparent' : 'text-gray-600 border-gray-200'
                        }`}
                        style={nuevoForm.tipo === t ? { backgroundColor: t === 'ingreso' ? '#16a34a' : '#dc2626' } : {}}
                      >
                        {t === 'ingreso' ? '↑ Ingreso' : '↓ Egreso'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
                <input
                  type="text" required
                  value={nuevoForm.descripcion}
                  onChange={e => setNuevoForm(f => ({ ...f, descripcion: e.target.value }))}
                  placeholder="Motivo del movimiento"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
                />
              </div>

              {/* Monto */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Monto ($)</label>
                <input
                  type="number" min="1" required
                  value={nuevoForm.monto}
                  onChange={e => setNuevoForm(f => ({ ...f, monto: e.target.value }))}
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
                />
              </div>

              {/* Método */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Método de pago</label>
                <div className="flex gap-2">
                  {[['efectivo', 'Efectivo'], ['transferencia', 'Transferencia'], ['tarjeta', 'Tarjeta']].map(([val, label]) => (
                    <button
                      key={val} type="button"
                      onClick={() => setNuevoForm(f => ({ ...f, metodo: val }))}
                      className="flex-1 text-xs font-medium py-1.5 rounded-lg border transition-colors cursor-pointer"
                      style={nuevoForm.metodo === val
                        ? { backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }
                        : { color: '#6b7280', borderColor: '#e5e7eb' }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTab('movimientos')}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: nuevoForm.tipo === 'ingreso' ? '#16a34a' : '#dc2626' }}
                >
                  Registrar {nuevoForm.tipo}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  )
}

function Th({ children, right }) {
  return (
    <th className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap ${right ? 'text-right' : ''}`}>
      {children}
    </th>
  )
}
