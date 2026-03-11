export const categories = [
  { id: 'ilu', nombre: 'Iluminación',    pct: 12 },
  { id: 'tom', nombre: 'Tomacorrientes', pct: 40 },
  { id: 'dis', nombre: 'Disyuntores',    pct: 15 },
  { id: 'cab', nombre: 'Cables',         pct: 8  },
  { id: 'bas', nombre: 'Bastidores',     pct: 10 },
  { id: 'lla', nombre: 'Llaves y Teclas',pct: 15 },
]

export const brands = [
  { id: 'prysmian',  nombre: 'Prysmian',  pct: null },
  { id: 'philips',   nombre: 'Philips',   pct: null },
  { id: 'bticino',   nombre: 'Bticino',   pct: null },
  { id: 'siemens',   nombre: 'Siemens',   pct: null },
  { id: 'dexson',    nombre: 'Dexson',    pct: null },
  { id: 'kalop',     nombre: 'Kalop',     pct: null },
  { id: 'osram',     nombre: 'Osram',     pct: null },
  { id: 'schneider', nombre: 'Schneider', pct: null },
  { id: 'argenplas', nombre: 'Argenplas', pct: null },
]

// unidad: 'unidad' (default) | 'metros' | 'rollo'
// metrosPorRollo: solo aplica cuando unidad === 'rollo'
// Para cables: stock y stockMin se expresan siempre en METROS
export const initialProducts = [
  { id: 'EL-001', nombre: 'Cable THHN 12 AWG',            marca: 'Prysmian',  catId: 'cab', costo: 1200, stock: 4500, stockMin: 1000, pctPropio: null, ultimaAct: 'hace 30 min',  unidad: 'rollo', metrosPorRollo: 100 },
  { id: 'EL-002', nombre: 'Lámpara LED 18W',              marca: 'Philips',   catId: 'ilu', costo: 650,  stock: 32,   stockMin: 15,   pctPropio: null, ultimaAct: 'hace 2 horas', unidad: 'unidad' },
  { id: 'EL-003', nombre: 'Tomacorriente Schuko',         marca: 'Bticino',   catId: 'tom', costo: 820,  stock: 18,   stockMin: 10,   pctPropio: 25,   ultimaAct: 'hace 2 min',   unidad: 'unidad' },
  { id: 'EL-004', nombre: 'Disyuntor bipolar 20A',        marca: 'Siemens',   catId: 'dis', costo: 1850, stock: 4,    stockMin: 5,    pctPropio: 20,   ultimaAct: 'hace 1 día',   unidad: 'unidad' },
  { id: 'EL-005', nombre: 'Canaleta ranurada 40x25mm',    marca: 'Dexson',    catId: 'bas', costo: 380,  stock: 6,    stockMin: 15,   pctPropio: null, ultimaAct: 'hace 3 horas', unidad: 'unidad' },
  { id: 'EL-006', nombre: 'Llave simple 10A',             marca: 'Bticino',   catId: 'lla', costo: 290,  stock: 28,   stockMin: 10,   pctPropio: null, ultimaAct: 'hace 5 horas', unidad: 'unidad' },
  { id: 'EL-007', nombre: 'Cable subterráneo 4x4mm',      marca: 'Prysmian',  catId: 'cab', costo: 4200, stock: 0,    stockMin: 250,  pctPropio: null, ultimaAct: 'hace 1 día',   unidad: 'rollo', metrosPorRollo: 50  },
  { id: 'EL-008', nombre: 'Tomacorriente estándar doble', marca: 'Kalop',     catId: 'tom', costo: 520,  stock: 15,   stockMin: 10,   pctPropio: null, ultimaAct: 'hace 6 horas', unidad: 'unidad' },
  { id: 'EL-009', nombre: 'Lámpara fluorescente 36W',     marca: 'Osram',     catId: 'ilu', costo: 480,  stock: 22,   stockMin: 10,   pctPropio: null, ultimaAct: 'hace 4 horas', unidad: 'unidad' },
  { id: 'EL-010', nombre: 'Disyuntor unipolar 16A',       marca: 'Schneider', catId: 'dis', costo: 950,  stock: 2,    stockMin: 5,    pctPropio: 18,   ultimaAct: 'hace 1 hora',  unidad: 'unidad' },
  { id: 'EL-011', nombre: 'Cable unipolar rojo 1.5mm',    marca: 'Argenplas', catId: 'cab', costo: 85,   stock: 320,  stockMin: 100,  pctPropio: null, ultimaAct: 'hace 1 día',   unidad: 'metros' },
]

/**
 * Jerarquía de precedencia (mayor a menor):
 *   1. pctPropio del producto  → origen 'propio'
 *   2. pct de marca (si tiene) → origen 'marca'
 *   3. pct de categoría        → origen 'categoría'
 */
export function getEffectivePct(product, cats = categories, brnds = brands) {
  const cat = cats.find(c => c.id === product.catId)
  if (!cat) return { pct: 0, origen: 'categoría' }

  if (product.pctPropio != null) {
    return { pct: product.pctPropio, origen: 'propio' }
  }

  if (product.marca) {
    const brand = brnds.find(b => b.nombre === product.marca)
    if (brand?.pct != null) {
      return { pct: brand.pct, origen: 'marca' }
    }
  }

  return { pct: cat.pct, origen: 'categoría' }
}

export function calcVenta(costo, pct) {
  return Math.round(costo * (1 + pct / 100))
}

export function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR')
}

export function stockStatus(p) {
  if (p.stock === 0) return 'sin-stock'
  if (p.stock < p.stockMin) return 'bajo'
  return 'ok'
}
