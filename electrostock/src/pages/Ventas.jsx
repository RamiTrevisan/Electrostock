import { useState, useMemo } from 'react'
import Layout from '../components/Layout'
import { categories, getEffectivePct, calcVenta, fmt, stockStatus } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Ventas() {
  const { products, setProducts, setCajaMovs, cats, brands } = useStore()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [brandFilter, setBrandFilter] = useState('')
  // cart item: { prodId, nombre, precioUnit, cantidad, unidad, metrosPorRollo }
  const [cart, setCart] = useState([])
  const [descuento, setDescuento] = useState('')
  const [metodo, setMetodo] = useState('efectivo')
  const [cobroModal, setCobroModal] = useState(false)
  const [toast, setToast] = useState(null)

  const filtered = useMemo(() => {
    return products.filter(p => {
      const q = search.toLowerCase()
      const matchSearch = !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.marca || '').toLowerCase().includes(q) ||
        (categories.find(c => c.id === p.catId)?.nombre || '').toLowerCase().includes(q)
      const matchCat   = !catFilter   || p.catId === catFilter
      const matchBrand = !brandFilter || p.marca === brandFilter
      return matchSearch && matchCat && matchBrand
    })
  }, [products, search, catFilter, brandFilter])

  const getCatNombre = id => categories.find(c => c.id === id)?.nombre ?? '—'

  const addToCart = p => {
    const { pct } = getEffectivePct(p, cats, brands)
    const precioUnit = calcVenta(p.costo, pct)
    setCart(prev => {
      const existing = prev.find(i => i.prodId === p.id)
      if (existing) {
        return prev.map(i => i.prodId === p.id ? { ...i, cantidad: i.cantidad + 1 } : i)
      }
      return [...prev, {
        prodId: p.id,
        nombre: p.nombre,
        precioUnit,
        cantidad: 1,
        unidad: p.unidad,
        metrosPorRollo: p.metrosPorRollo ?? 1,
      }]
    })
  }

  const updateQty = (prodId, val) => {
    const n = Number(val)
    if (n <= 0) return setCart(prev => prev.filter(i => i.prodId !== prodId))
    setCart(prev => prev.map(i => i.prodId === prodId ? { ...i, cantidad: n } : i))
  }

  const removeFromCart = prodId => setCart(prev => prev.filter(i => i.prodId !== prodId))

  const subtotal  = cart.reduce((s, i) => s + i.precioUnit * i.cantidad, 0)
  const descPct   = Number(descuento) || 0
  const descMonto = Math.round(subtotal * descPct / 100)
  const total     = subtotal - descMonto

  const qtyLabel = item => {
    if (item.unidad === 'metros') return `${item.cantidad} m`
    if (item.unidad === 'rollo')  return `${item.cantidad} rollo${item.cantidad !== 1 ? 's' : ''}`
    return `${item.cantidad}×`
  }

  // Stock delta in stored units (always meters for cables)
  const stockDelta = item => {
    if (item.unidad === 'rollo') return item.cantidad * item.metrosPorRollo
    return item.cantidad
  }

  const confirmarCobro = () => {
    setProducts(prev => prev.map(p => {
      const item = cart.find(i => i.prodId === p.id)
      if (!item) return p
      return { ...p, stock: Math.max(0, p.stock - stockDelta(item)), ultimaAct: 'ahora' }
    }))
    setCajaMovs(prev => [{
      id: Date.now(),
      tipo: 'ingreso',
      descripcion: `Venta (${cart.length} ítem${cart.length !== 1 ? 's' : ''}): ${cart.map(i => i.nombre).join(', ').slice(0, 80)}`,
      monto: total,
      metodo,
      fecha: 'ahora',
    }, ...prev])
    setCart([])
    setDescuento('')
    setMetodo('efectivo')
    setCobroModal(false)
    setToast(`Venta registrada — ${fmt(total)}`)
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <Layout>
      <div className="flex gap-5" style={{ minHeight: 'calc(100vh - 140px)' }}>

        {/* ── Left: Product search ── */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div>
            <h2 className="text-lg font-bold" style={{ color: '#1e3a5f' }}>Nueva Venta</h2>
            <p className="text-xs text-gray-400 mt-0.5">Buscá y agregá productos al carrito</p>
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Código, descripción, marca o categoría..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 min-w-52 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none"
              onFocus={e => (e.target.style.borderColor = '#2563eb')}
              onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
            />
            <select
              value={catFilter}
              onChange={e => setCatFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Todas las categorías</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <select
              value={brandFilter}
              onChange={e => setBrandFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Todas las marcas</option>
              {brands.map(b => <option key={b.id} value={b.nombre}>{b.nombre}</option>)}
            </select>
          </div>

          {/* Product table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left">
                  <Th>Código</Th>
                  <Th>Producto</Th>
                  <Th>Marca</Th>
                  <Th>Categoría</Th>
                  <Th right>Precio</Th>
                  <Th center>Stock</Th>
                  <Th center>Agregar</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">Sin resultados</td></tr>
                )}
                {filtered.map((p, i) => {
                  const { pct } = getEffectivePct(p, cats, brands)
                  const precio  = calcVenta(p.costo, pct)
                  const status  = stockStatus(p)
                  const sinStock = p.stock === 0
                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-gray-50 transition-colors ${i < filtered.length - 1 ? 'border-b border-gray-50' : ''} ${sinStock ? 'opacity-40' : ''}`}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">{p.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-800 max-w-[200px]">{p.nombre}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.marca || '—'}</td>
                      <td className="px-4 py-3 text-gray-500">{getCatNombre(p.catId)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">{fmt(precio)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs font-semibold" style={{ color: status === 'ok' ? '#16a34a' : status === 'bajo' ? '#d97706' : '#dc2626' }}>
                          {p.stock}{p.unidad !== 'unidad' ? ' m' : ''}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => !sinStock && addToCart(p)}
                          disabled={sinStock}
                          title={sinStock ? 'Sin stock' : 'Agregar al carrito'}
                          className="w-7 h-7 rounded-lg font-bold text-white flex items-center justify-center mx-auto transition-opacity hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-base"
                          style={{ backgroundColor: '#2563eb' }}
                        >
                          +
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Right: Cart ── */}
        <div className="w-72 shrink-0 flex flex-col gap-0">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col" style={{ maxHeight: 'calc(100vh - 140px)' }}>

            {/* Cart header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <CartIcon />
                <h3 className="font-bold text-gray-800">Carrito</h3>
                {cart.length > 0 && (
                  <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: '#2563eb' }}>
                    {cart.length}
                  </span>
                )}
              </div>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} className="text-xs text-gray-400 hover:text-red-500 cursor-pointer transition-colors">
                  Vaciar
                </button>
              )}
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <CartIcon color="#9ca3af" />
                  </div>
                  <p className="text-sm text-gray-400">El carrito está vacío</p>
                  <p className="text-xs text-gray-300 mt-1">Agregá productos desde la lista</p>
                </div>
              ) : (
                <div>
                  {cart.map((item, idx) => {
                    const lineTotal = item.precioUnit * item.cantidad
                    const unitSuffix = item.unidad === 'metros' ? ' m' : item.unidad === 'rollo' ? ' rol.' : ''
                    return (
                      <div
                        key={item.prodId}
                        className={`px-4 py-3 ${idx < cart.length - 1 ? 'border-b border-gray-100' : ''}`}
                      >
                        {/* Row 1: qty×nombre + remove */}
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="flex items-baseline gap-1.5 min-w-0">
                            <span
                              className="text-sm font-bold shrink-0 tabular-nums"
                              style={{ color: '#2563eb' }}
                            >
                              {item.cantidad}{unitSuffix}×
                            </span>
                            <span className="text-sm font-medium text-gray-800 leading-snug">{item.nombre}</span>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.prodId)}
                            className="text-gray-300 hover:text-red-400 cursor-pointer shrink-0 text-lg leading-none"
                            title="Quitar"
                          >
                            ×
                          </button>
                        </div>

                        {/* Row 2: price detail + qty controls */}
                        <div className="flex items-center justify-between gap-2">
                          {/* Left: unit price → total */}
                          <div className="flex items-center gap-1.5 text-xs text-gray-400">
                            <span>{fmt(item.precioUnit)} c/u</span>
                            {item.cantidad > 1 && (
                              <>
                                <span className="text-gray-200">·</span>
                                <span className="font-semibold text-gray-600">{fmt(lineTotal)}</span>
                              </>
                            )}
                          </div>

                          {/* Right: qty stepper */}
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              onClick={() => updateQty(item.prodId, item.cantidad - 1)}
                              className="w-6 h-6 rounded border border-gray-200 text-xs hover:bg-gray-50 cursor-pointer flex items-center justify-center font-bold text-gray-500"
                            >
                              −
                            </button>
                            <input
                              type="number" min="1"
                              value={item.cantidad}
                              onChange={e => updateQty(item.prodId, e.target.value)}
                              className="w-9 text-center border border-gray-200 rounded text-xs py-0.5 focus:outline-none text-gray-700 font-medium"
                            />
                            <button
                              onClick={() => updateQty(item.prodId, item.cantidad + 1)}
                              className="w-6 h-6 rounded border border-gray-200 text-xs hover:bg-gray-50 cursor-pointer flex items-center justify-center font-bold text-gray-500"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Row 3: line subtotal (always shown right-aligned when qty=1, already shown above when qty>1) */}
                        {item.cantidad === 1 && (
                          <div className="text-right mt-0.5">
                            <span className="text-sm font-semibold text-gray-700">{fmt(lineTotal)}</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Cart footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-200 px-4 py-4 space-y-3 shrink-0 bg-gray-50 rounded-b-xl">

                {/* Subtotal */}
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{cart.length} ítem{cart.length !== 1 ? 's' : ''}</span>
                  <span className="font-medium text-gray-700">{fmt(subtotal)}</span>
                </div>

                {/* Descuento */}
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-500 shrink-0">Descuento</label>
                  <div className="flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                    <input
                      type="number" min="0" max="100"
                      value={descuento}
                      onChange={e => setDescuento(e.target.value)}
                      placeholder="0"
                      className="w-12 text-center text-sm py-1.5 focus:outline-none bg-transparent"
                    />
                    <span className="pr-2 text-sm text-gray-400">%</span>
                  </div>
                  {descPct > 0 && (
                    <span className="text-xs font-semibold text-red-500 ml-auto">−{fmt(descMonto)}</span>
                  )}
                </div>

                {/* Total line */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="font-bold text-sm text-gray-600">TOTAL</span>
                  <span className="text-xl font-black" style={{ color: '#1e3a5f' }}>{fmt(total)}</span>
                </div>

                {/* Método de pago */}
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1.5">Método de pago</p>
                  <div className="flex gap-1.5">
                    {[['efectivo', 'Efectivo'], ['transferencia', 'Transfer.'], ['tarjeta', 'Tarjeta']].map(([val, label]) => (
                      <button
                        key={val}
                        onClick={() => setMetodo(val)}
                        className="flex-1 text-xs font-medium py-1.5 rounded-lg border transition-colors cursor-pointer"
                        style={metodo === val
                          ? { backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }
                          : { color: '#6b7280', borderColor: '#e5e7eb' }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setCobroModal(true)}
                  className="w-full py-2.5 rounded-xl text-white font-bold text-sm transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: '#16a34a' }}
                >
                  Cobrar {fmt(total)}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Cobro confirm modal ── */}
      {cobroModal && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={e => { if (e.target === e.currentTarget) setCobroModal(false) }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-bold text-lg" style={{ color: '#1e3a5f' }}>Confirmar cobro</h3>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2.5 max-h-56 overflow-y-auto">
              {cart.map(i => {
                const suffix = i.unidad === 'metros' ? ' m' : i.unidad === 'rollo' ? ' rol.' : ''
                return (
                  <div key={i.prodId} className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1 text-sm">
                        <span className="font-bold shrink-0" style={{ color: '#2563eb' }}>{i.cantidad}{suffix}×</span>
                        <span className="font-medium text-gray-800 truncate">{i.nombre}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{fmt(i.precioUnit)} c/u</div>
                    </div>
                    <span className="shrink-0 font-semibold text-gray-700 text-sm self-start">{fmt(i.precioUnit * i.cantidad)}</span>
                  </div>
                )
              })}
              {descPct > 0 && (
                <div className="flex justify-between text-sm text-red-500 pt-2 border-t border-gray-200">
                  <span>Descuento {descPct}%</span>
                  <span>−{fmt(descMonto)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-2 border-t border-gray-200 text-base" style={{ color: '#1e3a5f' }}>
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm bg-blue-50 px-3 py-2 rounded-lg">
              <span className="text-gray-500">Pago:</span>
              <span className="font-semibold capitalize text-blue-700">{metodo}</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setCobroModal(false)}
                className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarCobro}
                className="flex-1 px-4 py-2 text-sm rounded-lg text-white font-semibold hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: '#16a34a' }}
              >
                Confirmar cobro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2">
          <span className="font-bold">✓</span> {toast}
        </div>
      )}
    </Layout>
  )
}

function Th({ children, center, right }) {
  return (
    <th className={`px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap ${center ? 'text-center' : right ? 'text-right' : ''}`}>
      {children}
    </th>
  )
}

function CartIcon({ color = '#374151' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-4 h-4">
      <path d="M1 1.75A.75.75 0 0 1 1.75 1h1.628a1.75 1.75 0 0 1 1.734 1.51L5.18 3a65.25 65.25 0 0 1 13.36 1.412.75.75 0 0 1 .58.875 48.645 48.645 0 0 1-1.618 6.2.75.75 0 0 1-.712.513H6a2.503 2.503 0 0 0-2.292 1.5H17.25a.75.75 0 0 1 0 1.5H2.76a.75.75 0 0 1-.748-.807 4.002 4.002 0 0 1 2.716-3.486L3.626 2.716a.25.25 0 0 0-.248-.216H1.75A.75.75 0 0 1 1 1.75ZM6 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM15.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
    </svg>
  )
}
