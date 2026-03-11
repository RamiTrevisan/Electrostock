import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { getEffectivePct, calcVenta, fmt } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Precios() {
  const { products: prods, setProducts: setProds, cats, setCats, brands, setBrands } = useStore()
  const [tab, setTab] = useState(0)

  // Inline edit state
  const [editCat,   setEditCat]   = useState(null) // { id, pct }
  const [editBrand, setEditBrand] = useState(null) // { id, pct }

  // Modals
  const [editModal,     setEditModal]     = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // Toast
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const showToast = (msg, type = 'success') => setToast({ msg, type })

  /* ── Edit modal ── */
  const openEdit = prod => setEditModal({
    prod,
    catId:     prod.catId,
    marca:     prod.marca || '',
    pctPropio: prod.pctPropio != null ? String(prod.pctPropio) : '',
    costo:     String(prod.costo),
  })

  const modalEffPct = () => {
    if (!editModal) return null
    const tmp = {
      ...editModal.prod,
      catId:     editModal.catId,
      marca:     editModal.marca,
      pctPropio: editModal.pctPropio.trim() === '' ? null : Number(editModal.pctPropio),
      costo:     Number(editModal.costo) || editModal.prod.costo,
    }
    return getEffectivePct(tmp, cats, brands)
  }

  const saveModal = () => {
    const newPct   = editModal.pctPropio.trim() === '' ? null : Number(editModal.pctPropio)
    const newCosto = Number(editModal.costo) || editModal.prod.costo
    setProds(prev => prev.map(p =>
      p.id === editModal.prod.id
        ? { ...p, catId: editModal.catId, marca: editModal.marca, pctPropio: newPct, costo: newCosto }
        : p
    ))
    setEditModal(null)
    showToast('Producto actualizado')
  }

  const confirmDelete = () => {
    setProds(prev => prev.filter(p => p.id !== deleteConfirm.id))
    setDeleteConfirm(null)
    showToast('Producto eliminado', 'delete')
  }

  const tabs = ['Lista de Precios', 'Ganancias']

  return (
    <Layout>
      <div className="space-y-5">

        {/* ── Tabs ── */}
        <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {tabs.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tab === i ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* ─── TAB 0: Lista de Precios ─── */}
        {tab === 0 && (
          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-5 py-3 text-sm text-amber-800 flex flex-wrap gap-x-6 gap-y-1 items-center">
              <span className="font-semibold">Jerarquía % ganancia:</span>
              <span><Dot color="#2563eb" /> % propio del producto <strong>(mayor prioridad)</strong></span>
              <span><Dot color="#f59e0b" /> % por marca</span>
              <span><Dot color="#6b7280" /> % por categoría</span>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left">
                    <Th>Código</Th>
                    <Th>Descripción</Th>
                    <Th>Marca</Th>
                    <Th>Categoría</Th>
                    <Th right>P. Costo</Th>
                    <Th center>% Ganancia</Th>
                    <Th right>P. Venta</Th>
                    <Th center>Acciones</Th>
                  </tr>
                </thead>
                <tbody>
                  {prods.map((p, i) => {
                    const cat = cats.find(c => c.id === p.catId)
                    const { pct, origen } = getEffectivePct(p, cats, brands)
                    const venta = calcVenta(p.costo, pct)
                    return (
                      <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${i < prods.length - 1 ? 'border-b border-gray-50' : ''}`}>
                        <td className="px-5 py-3.5 font-mono text-xs text-gray-400 whitespace-nowrap">{p.id}</td>
                        <td className="px-5 py-3.5 font-medium text-gray-800 max-w-[200px]">{p.nombre}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{p.marca || '—'}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{cat?.nombre || '—'}</td>
                        <td className="px-5 py-3.5 text-right text-gray-600">{fmt(p.costo)}</td>
                        <td className="px-5 py-3.5 text-center">
                          <PctBadge pct={pct} origen={origen} />
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold" style={{ color: '#1e3a5f' }}>{fmt(venta)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-3">
                            <button onClick={() => openEdit(p)} title="Editar"
                              className="text-gray-400 hover:text-blue-600 transition-colors cursor-pointer">
                              <PencilIcon />
                            </button>
                            <button onClick={() => setDeleteConfirm(p)} title="Eliminar"
                              className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400">{prods.length} producto{prods.length !== 1 ? 's' : ''}</p>
          </div>
        )}

        {/* ─── TAB 1: Ganancias ─── */}
        {tab === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Por Categoría */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
                <h3 className="text-sm font-bold text-gray-700">Ganancia por Categoría</h3>
                <p className="text-xs text-gray-400 mt-0.5">Se aplica cuando el producto no tiene % propio ni la marca tiene %</p>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left">
                    <Th>Categoría</Th>
                    <Th center>% Ganancia</Th>
                    <Th center>Productos</Th>
                    <Th center>Acción</Th>
                  </tr>
                </thead>
                <tbody>
                  {cats.map((cat, i) => {
                    const isEditing = editCat?.id === cat.id
                    const count = prods.filter(p => p.catId === cat.id).length
                    return (
                      <tr key={cat.id} className={`hover:bg-gray-50 transition-colors ${i < cats.length - 1 ? 'border-b border-gray-50' : ''}`}>
                        <td className="px-5 py-3.5 font-medium text-gray-800">{cat.nombre}</td>
                        <td className="px-5 py-3.5 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1">
                              <input type="number" min="0" max="500" value={editCat.pct}
                                onChange={e => setEditCat(p => ({ ...p, pct: e.target.value }))}
                                className="w-16 border border-blue-400 rounded px-2 py-1 text-sm text-center focus:outline-none"
                              />
                              <span className="text-gray-500 text-sm">%</span>
                            </div>
                          ) : (
                            <span className="font-semibold" style={{ color: '#6b7280' }}>{cat.pct}%</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center text-gray-400 text-xs">{count}</td>
                        <td className="px-5 py-3.5 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-2">
                              <SmBtn green onClick={() => {
                                setCats(prev => prev.map(c => c.id === cat.id ? { ...c, pct: Number(editCat.pct) } : c))
                                setEditCat(null)
                                showToast('Ganancia de categoría actualizada')
                              }}>Guardar</SmBtn>
                              <SmBtn gray onClick={() => setEditCat(null)}>Cancelar</SmBtn>
                            </div>
                          ) : (
                            <button onClick={() => setEditCat({ id: cat.id, pct: cat.pct })}
                              className="text-gray-400 hover:text-blue-600 transition-colors cursor-pointer">
                              <PencilIcon />
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Por Marca */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
                <h3 className="text-sm font-bold text-gray-700">Ganancia por Marca</h3>
                <p className="text-xs text-gray-400 mt-0.5">Tiene prioridad sobre la categoría si el producto no tiene % propio</p>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left">
                    <Th>Marca</Th>
                    <Th center>% Ganancia</Th>
                    <Th center>Productos</Th>
                    <Th center>Acción</Th>
                  </tr>
                </thead>
                <tbody>
                  {brands.map((brand, i) => {
                    const isEditing = editBrand?.id === brand.id
                    const count = prods.filter(p => p.marca === brand.nombre).length
                    return (
                      <tr key={brand.id} className={`hover:bg-gray-50 transition-colors ${i < brands.length - 1 ? 'border-b border-gray-50' : ''}`}>
                        <td className="px-5 py-3.5 font-medium text-gray-800">{brand.nombre}</td>
                        <td className="px-5 py-3.5 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1">
                              <input type="number" min="0" max="500"
                                value={editBrand.pct ?? ''}
                                onChange={e => setEditBrand(b => ({ ...b, pct: e.target.value === '' ? null : Number(e.target.value) }))}
                                placeholder="vacío = hereda cat."
                                className="w-24 border border-blue-400 rounded px-2 py-1 text-sm text-center focus:outline-none"
                              />
                              <span className="text-gray-500 text-sm">%</span>
                            </div>
                          ) : (
                            brand.pct != null
                              ? <span className="font-semibold" style={{ color: '#f59e0b' }}>{brand.pct}%</span>
                              : <span className="text-gray-300 text-xs italic">hereda cat.</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center text-gray-400 text-xs">{count}</td>
                        <td className="px-5 py-3.5 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-2">
                              <SmBtn green onClick={() => {
                                setBrands(prev => prev.map(b => b.id === brand.id ? { ...b, pct: editBrand.pct } : b))
                                setEditBrand(null)
                                showToast('Ganancia de marca actualizada')
                              }}>Guardar</SmBtn>
                              <SmBtn gray onClick={() => setEditBrand(null)}>Cancelar</SmBtn>
                            </div>
                          ) : (
                            <button onClick={() => setEditBrand({ id: brand.id, pct: brand.pct })}
                              className="text-gray-400 hover:text-blue-600 transition-colors cursor-pointer">
                              <PencilIcon />
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}
      </div>

      {/* ── Modal: Editar Producto ── */}
      {editModal && (() => {
        const eff = modalEffPct()
        const cat = cats.find(c => c.id === editModal.catId)
        return (
          <Overlay onClose={() => setEditModal(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5">

              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900">Editar producto</h2>
                <button onClick={() => setEditModal(null)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer text-2xl leading-none">×</button>
              </div>

              <div className="bg-gray-50 rounded-xl px-4 py-3">
                <p className="font-mono text-xs text-gray-400">{editModal.prod.id}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{editModal.prod.nombre}</p>
              </div>

              {/* Precio Proveedor */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Precio proveedor</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">$</span>
                  <input type="number" min="0"
                    value={editModal.costo}
                    onChange={e => setEditModal(m => ({ ...m, costo: e.target.value }))}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {/* Categoría */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Categoría</label>
                <select value={editModal.catId}
                  onChange={e => setEditModal(m => ({ ...m, catId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  {cats.map(c => <option key={c.id} value={c.id}>{c.nombre} ({c.pct}%)</option>)}
                </select>
              </div>

              {/* Marca */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Marca</label>
                <select value={editModal.marca}
                  onChange={e => setEditModal(m => ({ ...m, marca: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Sin marca</option>
                  {brands.map(b => (
                    <option key={b.id} value={b.nombre}>
                      {b.nombre}{b.pct != null ? ` (${b.pct}%)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* % Ganancia propio */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  % Ganancia propio{' '}
                  <span className="font-normal normal-case text-gray-400">(vacío = hereda de marca/categoría)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="500"
                    value={editModal.pctPropio}
                    onChange={e => setEditModal(m => ({ ...m, pctPropio: e.target.value }))}
                    placeholder="Dejar vacío para heredar"
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  />
                  <span className="text-sm text-gray-500">%</span>
                </div>
              </div>

              {/* Resumen % efectivo */}
              {eff && (
                <div className="bg-blue-50 rounded-xl px-4 py-3 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">% aplicado</p>
                  {eff.origen === 'propio' && (
                    <div className="flex items-center gap-2">
                      <Dot color="#2563eb" />
                      <span className="font-bold text-blue-600">{eff.pct}%</span>
                      <span className="text-xs text-gray-500">% propio del producto (mayor prioridad)</span>
                    </div>
                  )}
                  {eff.origen === 'marca' && (
                    <div className="flex items-center gap-2">
                      <Dot color="#f59e0b" />
                      <span className="font-bold text-amber-600">{eff.pct}%</span>
                      <span className="text-xs text-gray-500">hereda de marca ({editModal.marca})</span>
                    </div>
                  )}
                  {eff.origen === 'categoría' && (
                    <div className="flex items-center gap-2">
                      <Dot color="#6b7280" />
                      <span className="font-bold text-gray-700">{eff.pct}%</span>
                      <span className="text-xs text-gray-500">hereda de categoría ({cat?.nombre})</span>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 pt-1 border-t border-blue-100">
                    Precio estimado al público:{' '}
                    <strong className="text-gray-800">{fmt(calcVenta(Number(editModal.costo) || editModal.prod.costo, eff.pct))}</strong>
                    <span className="text-gray-400 ml-1">({fmt(Number(editModal.costo) || editModal.prod.costo)} + {eff.pct}%)</span>
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button onClick={() => setEditModal(null)}
                  className="flex-1 border border-gray-200 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
                  Cancelar
                </button>
                <button onClick={saveModal}
                  className="flex-1 rounded-lg py-2 text-sm font-semibold text-white cursor-pointer hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: '#2563eb' }}>
                  Guardar cambios
                </button>
              </div>
            </div>
          </Overlay>
        )
      })()}

      {/* ── Modal: Confirmar Eliminar ── */}
      {deleteConfirm && (
        <Overlay onClose={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: '#fef2f2' }}>
                <TrashIcon color="#ef4444" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">¿Deseás eliminar este producto?</h2>
                <p className="text-sm text-gray-500 mt-0.5">Esta acción no se puede deshacer.</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-3">
              <p className="font-mono text-xs text-gray-400">{deleteConfirm.id}</p>
              <p className="text-sm font-semibold text-gray-800 mt-0.5">{deleteConfirm.nombre}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-200 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
                No, cancelar
              </button>
              <button onClick={confirmDelete}
                className="flex-1 rounded-lg py-2 text-sm font-semibold text-white cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#ef4444' }}>
                Sí, eliminar
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white border rounded-xl shadow-lg px-5 py-4 ${
          toast.type === 'delete' ? 'border-red-200' : 'border-green-200'
        }`}>
          <span className={`text-base font-bold ${toast.type === 'delete' ? 'text-red-500' : 'text-green-600'}`}>
            {toast.type === 'delete' ? '✕' : '✓'}
          </span>
          <p className="text-sm font-medium text-gray-800">{toast.msg}</p>
          <button onClick={() => setToast(null)}
            className="text-gray-400 hover:text-gray-600 cursor-pointer ml-2 text-xl leading-none">×</button>
        </div>
      )}
    </Layout>
  )
}

/* ── Shared UI ── */

function Th({ children, center, right }) {
  return (
    <th className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap ${center ? 'text-center' : right ? 'text-right' : ''}`}>
      {children}
    </th>
  )
}

function SmBtn({ children, onClick, green, gray }) {
  return (
    <button onClick={onClick}
      className="text-xs font-semibold px-3 py-1 rounded-lg text-white cursor-pointer hover:opacity-90"
      style={{ backgroundColor: green ? '#16a34a' : '#6b7280' }}>
      {children}
    </button>
  )
}

function PctBadge({ pct, origen }) {
  if (origen === 'propio')
    return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#2563eb', backgroundColor: '#eff6ff' }}>{pct}% · propio</span>
  if (origen === 'marca')
    return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#d97706', backgroundColor: '#fffbeb' }}>{pct}% · marca</span>
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: '#6b7280', backgroundColor: '#f9fafb' }}>{pct}% · cat.</span>
}

function Dot({ color }) {
  return <span className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
}

function Overlay({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {children}
    </div>
  )
}

function PencilIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path d="M5.433 13.917l1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
      <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
    </svg>
  )
}

function TrashIcon({ color = 'currentColor' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill={color} className="w-4 h-4">
      <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
    </svg>
  )
}
