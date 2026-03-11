import { useState } from 'react'
import Layout from '../components/Layout'
import { categories, stockStatus, fmt } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Stock() {
  const { products, setProducts } = useStore()
  const [modal, setModal] = useState(null)
  const [movForm, setMovForm] = useState({ tipo: 'entrada', cantidad: '', subUnidad: 'metros', nota: '' })

  const getCatNombre = id => categories.find(c => c.id === id)?.nombre ?? '—'

  const openModal = product => {
    setModal(product)
    const defaultSub = product.unidad === 'rollo' ? 'rollos' : 'metros'
    setMovForm({ tipo: 'entrada', cantidad: '', subUnidad: defaultSub, nota: '' })
  }

  // Para cables: stock siempre en metros.
  // Rollos: el usuario puede ingresar "rollos" (se multiplica por metrosPorRollo) o "metros" directo.
  // Metros: siempre en metros.
  const calcDelta = () => {
    const qty = Number(movForm.cantidad)
    if (!modal || !qty) return 0
    if (modal.unidad === 'rollo' && movForm.subUnidad === 'rollos') {
      return qty * (modal.metrosPorRollo ?? 1)
    }
    return qty
  }

  const handleRegistrar = e => {
    e.preventDefault()
    const delta = calcDelta()
    setProducts(prev => prev.map(p => {
      if (p.id !== modal.id) return p
      const change = movForm.tipo === 'entrada' ? delta : -delta
      return { ...p, stock: Math.max(0, p.stock + change), ultimaAct: 'ahora' }
    }))
    setModal(null)
  }

  // Muestra el stock con la unidad correcta
  const fmtStock = p => {
    if (p.unidad === 'metros' || p.unidad === 'rollo') {
      const metros = p.stock
      if (p.unidad === 'rollo' && p.metrosPorRollo) {
        const rollos = Math.floor(metros / p.metrosPorRollo)
        const resto  = metros % p.metrosPorRollo
        return { valor: metros, label: `${metros} m`, detalle: `${rollos} rollo${rollos !== 1 ? 's' : ''}${resto > 0 ? ` + ${resto} m` : ''}` }
      }
      return { valor: metros, label: `${metros} m`, detalle: null }
    }
    return { valor: p.stock, label: String(p.stock), detalle: null }
  }

  const fmtStockMin = p => {
    if (p.unidad === 'metros' || p.unidad === 'rollo') return `${p.stockMin} m`
    return String(p.stockMin)
  }

  const delta = calcDelta()
  const stockResultante = modal ? (movForm.tipo === 'entrada' ? modal.stock + delta : Math.max(0, modal.stock - delta)) : 0
  const excede = movForm.tipo === 'salida' && delta > (modal?.stock ?? 0)

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold" style={{ color: '#1e3a5f' }}>Control de Stock</h2>
            <p className="text-xs text-gray-400 mt-0.5">{products.length} productos registrados</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <Th>Código</Th>
                <Th>Producto</Th>
                <Th>Categoría</Th>
                <Th center>Stock actual</Th>
                <Th center>Stock mínimo</Th>
                <Th center>Estado</Th>
                <Th>Última actualización</Th>
                <Th center>Acciones</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const status = stockStatus(p)
                const { label, detalle } = fmtStock(p)
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${i < products.length - 1 ? 'border-b border-gray-50' : ''}`}>
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-400">{p.id}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800 max-w-xs">{p.nombre}</td>
                    <td className="px-5 py-3.5 text-gray-600">{getCatNombre(p.catId)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-base font-bold" style={{ color: status === 'ok' ? '#374151' : status === 'bajo' ? '#d97706' : '#dc2626' }}>
                        {label}
                      </span>
                      {detalle && <div className="text-xs text-gray-400 mt-0.5">{detalle}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-center text-gray-400">{fmtStockMin(p)}</td>
                    <td className="px-5 py-3.5 text-center"><StockBadge status={status} /></td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">{p.ultimaAct}</td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => openModal(p)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer hover:text-white"
                        style={{ color: '#2563eb', borderColor: '#2563eb' }}
                        onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#2563eb'; e.currentTarget.style.color = 'white' }}
                        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#2563eb' }}
                      >
                        Registrar movimiento
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
            <h3 className="text-lg font-bold mb-1" style={{ color: '#1e3a5f' }}>Registrar movimiento</h3>
            <p className="text-xs text-gray-400 mb-1">{modal.id} · {modal.nombre}</p>
            <p className="text-xs text-gray-500 mb-6">
              Stock actual:{' '}
              <strong className="text-gray-700">{fmtStock(modal).label}</strong>
              {fmtStock(modal).detalle && <span className="text-gray-400 ml-1">({fmtStock(modal).detalle})</span>}
            </p>

            <form onSubmit={handleRegistrar} className="space-y-5">
              {/* Tipo */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Tipo de movimiento</label>
                <div className="flex gap-3">
                  {['entrada', 'salida'].map(tipo => (
                    <label key={tipo} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="tipo" value={tipo}
                        checked={movForm.tipo === tipo}
                        onChange={e => setMovForm(f => ({ ...f, tipo: e.target.value }))}
                        className="accent-blue-600"
                      />
                      <span className={`text-sm font-medium capitalize px-3 py-1 rounded-lg border transition-colors ${movForm.tipo === tipo ? 'text-white border-transparent' : 'text-gray-600 border-gray-200'}`}
                        style={movForm.tipo === tipo ? { backgroundColor: tipo === 'entrada' ? '#16a34a' : '#dc2626' } : {}}>
                        {tipo === 'entrada' ? '↑ Entrada' : '↓ Salida'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Cantidad + subUnidad para cables */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Cantidad
                  {modal.unidad === 'metros' && <span className="text-gray-400 ml-1">(metros)</span>}
                </label>

                {/* Cables tipo rollo: elegir entre rollos o metros */}
                {modal.unidad === 'rollo' && (
                  <div className="flex gap-2 mb-2">
                    {['rollos', 'metros'].map(u => (
                      <label key={u} className="flex items-center gap-1.5 cursor-pointer">
                        <input type="radio" name="subUnidad" value={u}
                          checked={movForm.subUnidad === u}
                          onChange={e => setMovForm(f => ({ ...f, subUnidad: e.target.value, cantidad: '' }))}
                          className="accent-blue-600"
                        />
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors ${movForm.subUnidad === u ? 'text-white border-transparent' : 'text-gray-500 border-gray-200'}`}
                          style={movForm.subUnidad === u ? { backgroundColor: '#2563eb' } : {}}>
                          Por {u}
                          {u === 'rollos' && <span className="ml-1 opacity-75">({modal.metrosPorRollo} m c/u)</span>}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <input
                  type="number" min="1" required
                  value={movForm.cantidad}
                  onChange={e => setMovForm(f => ({ ...f, cantidad: e.target.value }))}
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
                />

                {/* Conversión en tiempo real para rollos */}
                {modal.unidad === 'rollo' && movForm.subUnidad === 'rollos' && movForm.cantidad && (
                  <p className="text-xs mt-1.5 font-medium" style={{ color: '#2563eb' }}>
                    = {Number(movForm.cantidad) * modal.metrosPorRollo} metros
                  </p>
                )}

                {excede && (
                  <p className="text-xs mt-1" style={{ color: '#dc2626' }}>
                    La cantidad supera el stock disponible ({fmtStock(modal).label})
                  </p>
                )}

                {/* Stock resultante */}
                {movForm.cantidad && !excede && (
                  <p className="text-xs mt-1.5 text-gray-400">
                    Stock resultante:{' '}
                    <strong className="text-gray-700">
                      {modal.unidad === 'metros' || modal.unidad === 'rollo'
                        ? `${stockResultante} m`
                        : stockResultante}
                    </strong>
                  </p>
                )}
              </div>

              {/* Nota */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nota <span className="text-gray-400">(opcional)</span></label>
                <textarea rows={2}
                  value={movForm.nota}
                  onChange={e => setMovForm(f => ({ ...f, nota: e.target.value }))}
                  placeholder="Motivo del movimiento..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
                />
              </div>

              <div className="flex gap-3 justify-end pt-1">
                <button type="button" onClick={() => setModal(null)}
                  className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 cursor-pointer">
                  Cancelar
                </button>
                <button type="submit" disabled={excede}
                  className="px-4 py-2 text-sm rounded-lg text-white font-semibold hover:opacity-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: movForm.tipo === 'entrada' ? '#16a34a' : '#dc2626' }}>
                  Confirmar {movForm.tipo}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

function Th({ children, center }) {
  return (
    <th className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap ${center ? 'text-center' : ''}`}>
      {children}
    </th>
  )
}

function StockBadge({ status }) {
  if (status === 'ok')   return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#16a34a', backgroundColor: '#f0fdf4' }}>OK</span>
  if (status === 'bajo') return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#d97706', backgroundColor: '#fffbeb' }}>Stock bajo</span>
  return                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#dc2626', backgroundColor: '#fef2f2' }}>Sin stock</span>
}
