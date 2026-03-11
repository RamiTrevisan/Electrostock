import { useState } from 'react'
import Layout from '../components/Layout'
import { categories, getEffectivePct, calcVenta, fmt, stockStatus } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Productos() {
  const { products, setProducts, cats, brands } = useStore()
  const [search, setSearch]       = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ id: '', nombre: '', marca: '', catId: '', costo: '', stock: '', stockMin: '' })

  const filtered = products.filter(p => {
    const matchSearch = p.nombre.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase())
    const matchCat    = catFilter ? p.catId === catFilter : true
    return matchSearch && matchCat
  })

  const getCatNombre = id => categories.find(c => c.id === id)?.nombre ?? '—'

  const handleFormChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  const handleAdd = e => {
    e.preventDefault()
    const newProd = {
      id:        form.id.toUpperCase(),
      nombre:    form.nombre,
      marca:     form.marca || null,
      catId:     form.catId,
      costo:     Number(form.costo),
      stock:     Number(form.stock),
      stockMin:  Number(form.stockMin),
      pctPropio: null,
      ultimaAct: 'ahora',
      unidad:    'unidad',
    }
    setProducts(prev => [newProd, ...prev])
    setShowModal(false)
    setForm({ id: '', nombre: '', marca: '', catId: '', costo: '', stock: '', stockMin: '' })
  }

  return (
    <Layout>
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex gap-3 flex-1 min-w-0">
            <input
              type="text"
              placeholder="Buscar por código o descripción..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 min-w-0 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none"
              onFocus={e => (e.target.style.borderColor = '#2563eb')}
              onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
            />
            <select
              value={catFilter}
              onChange={e => setCatFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none bg-white cursor-pointer"
            >
              <option value="">Todas las categorías</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-opacity hover:opacity-90 cursor-pointer shrink-0"
            style={{ backgroundColor: '#2563eb' }}
          >
            <span className="text-lg leading-none">+</span> Agregar producto
          </button>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <Th>Código</Th>
                <Th>Descripción</Th>
                <Th>Marca</Th>
                <Th>Categoría</Th>
                <Th right>P. Costo</Th>
                <Th right>P. Venta</Th>
                <Th center>% Efectivo</Th>
                <Th center>Stock</Th>
                <Th center>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-5 py-8 text-center text-gray-400 text-sm">Sin resultados</td></tr>
              )}
              {filtered.map((p, i) => {
                const { pct, origen } = getEffectivePct(p, cats, brands)
                const venta  = calcVenta(p.costo, pct)
                const status = stockStatus(p)
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${i < filtered.length - 1 ? 'border-b border-gray-50' : ''}`}>
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-400 whitespace-nowrap">{p.id}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800 max-w-xs">{p.nombre}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{p.marca || '—'}</td>
                    <td className="px-5 py-3.5 text-gray-600">{getCatNombre(p.catId)}</td>
                    <td className="px-5 py-3.5 text-right text-gray-600">{fmt(p.costo)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-800">{fmt(venta)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <PctBadge pct={pct} origen={origen} />
                    </td>
                    <td className="px-5 py-3.5 text-center font-semibold" style={{ color: status === 'ok' ? '#374151' : status === 'bajo' ? '#d97706' : '#dc2626' }}>
                      {p.stock}
                    </td>
                    <td className="px-5 py-3.5 text-center"><StockBadge status={status} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400">{filtered.length} producto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Modal Agregar */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">
            <h3 className="text-lg font-bold mb-6" style={{ color: '#1e3a5f' }}>Agregar producto</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Código" name="id"       value={form.id}    onChange={handleFormChange} placeholder="EL-012" required />
                <Field label="Costo ($)" name="costo" value={form.costo} onChange={handleFormChange} placeholder="1500"  type="number" required />
              </div>
              <Field label="Descripción" name="nombre" value={form.nombre} onChange={handleFormChange} placeholder="Nombre del producto" required />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Marca</label>
                  <select name="marca" value={form.marca} onChange={handleFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none">
                    <option value="">Sin marca</option>
                    {brands.map(b => <option key={b.id} value={b.nombre}>{b.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Categoría</label>
                  <select name="catId" value={form.catId} onChange={handleFormChange} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none">
                    <option value="">Seleccionar</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Stock inicial"  name="stock"    value={form.stock}    onChange={handleFormChange} type="number" required />
                <Field label="Stock mínimo"   name="stockMin" value={form.stockMin} onChange={handleFormChange} type="number" required />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 cursor-pointer">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg text-white font-semibold hover:opacity-90 cursor-pointer" style={{ backgroundColor: '#2563eb' }}>Agregar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

/* ── Helpers ── */
function Field({ label, name, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type} name={name} value={value} onChange={onChange}
        placeholder={placeholder} required={required}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
        onFocus={e => (e.target.style.borderColor = '#2563eb')}
        onBlur={e  => (e.target.style.borderColor = '#d1d5db')}
      />
    </div>
  )
}
function Th({ children, center, right }) {
  return (
    <th className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap ${center ? 'text-center' : right ? 'text-right' : ''}`}>
      {children}
    </th>
  )
}
function PctBadge({ pct, origen }) {
  if (origen === 'propio')  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#2563eb', backgroundColor: '#eff6ff' }}>{pct}%</span>
  if (origen === 'marca')   return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#d97706', backgroundColor: '#fffbeb' }}>{pct}%</span>
  return                           <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#6b7280', backgroundColor: '#f9fafb' }}>{pct}%</span>
}
function StockBadge({ status }) {
  if (status === 'ok')   return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#16a34a', backgroundColor: '#f0fdf4' }}>OK</span>
  if (status === 'bajo') return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#d97706', backgroundColor: '#fffbeb' }}>Stock bajo</span>
  return                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ color: '#dc2626', backgroundColor: '#fef2f2' }}>Sin stock</span>
}
