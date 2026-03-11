import Layout from '../components/Layout'

/* Mock data */
const movimientos = [
  { nombre: 'Cable THHN 12 AWG',      codigo: 'EL-001', movs: 48 },
  { nombre: 'Tomacorriente Schuko',    codigo: 'EL-003', movs: 37 },
  { nombre: 'Lámpara LED 18W',         codigo: 'EL-002', movs: 31 },
  { nombre: 'Disyuntor unipolar 16A',  codigo: 'EL-010', movs: 24 },
  { nombre: 'Tomacorriente estándar',  codigo: 'EL-008', movs: 19 },
]

const semanas = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6']

const precioEvolucion = [
  { nombre: 'Cable THHN 12 AWG', color: '#2563eb', valores: [1200, 1200, 1250, 1250, 1296, 1296] },
  { nombre: 'Lámpara LED 18W',   color: '#16a34a', valores: [620, 650, 650, 680, 700, 728] },
  { nombre: 'Disyuntor 16A',     color: '#d97706', valores: [880, 880, 910, 950, 980, 1121] },
]

export default function Reportes() {
  return (
    <Layout>
      <div className="space-y-8">
        <h2 className="text-lg font-bold" style={{ color: '#1e3a5f' }}>Reportes</h2>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Bar chart */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-1">Top 5 productos con más movimiento</h3>
            <p className="text-xs text-gray-400 mb-6">Últimos 30 días · entradas + salidas</p>
            <BarChart data={movimientos} />
          </div>

          {/* Line chart */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-1">Evolución de precios de venta</h3>
            <p className="text-xs text-gray-400 mb-4">Últimas 6 semanas</p>
            <div className="flex gap-4 mb-4 flex-wrap">
              {precioEvolucion.map(s => (
                <div key={s.nombre} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: s.color }} />
                  <span className="text-xs text-gray-500">{s.nombre}</span>
                </div>
              ))}
            </div>
            <LineChart series={precioEvolucion} labels={semanas} />
          </div>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard label="Movimientos este mes" value="159" sub="+12% vs mes anterior" up />
          <StatCard label="Categoría más activa" value="Cables"  sub="48 movimientos" />
          <StatCard label="Producto sin actualizar" value="EL-004" sub="Hace más de 7 días" warn />
        </div>
      </div>
    </Layout>
  )
}

/* ── Bar Chart SVG ── */
function BarChart({ data }) {
  const max   = Math.max(...data.map(d => d.movs))
  const W     = 480
  const H     = 200
  const padL  = 130
  const padR  = 50
  const padT  = 10
  const padB  = 10
  const inner = W - padL - padR
  const rowH  = (H - padT - padB) / data.length

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {data.map((d, i) => {
        const barW   = (d.movs / max) * inner
        const y      = padT + i * rowH + rowH * 0.2
        const barH   = rowH * 0.6
        const midY   = padT + i * rowH + rowH / 2
        return (
          <g key={d.codigo}>
            {/* Label */}
            <text x={padL - 8} y={midY + 4} textAnchor="end" fontSize="11" fill="#6b7280" className="font-sans">
              {d.nombre.length > 20 ? d.nombre.slice(0, 20) + '…' : d.nombre}
            </text>
            {/* Bar background */}
            <rect x={padL} y={y} width={inner} height={barH} rx="4" fill="#f1f5f9" />
            {/* Bar */}
            <rect x={padL} y={y} width={barW} height={barH} rx="4" fill="#2563eb" />
            {/* Value */}
            <text x={padL + barW + 6} y={midY + 4} fontSize="11" fill="#374151" fontWeight="600">
              {d.movs}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ── Line Chart SVG ── */
function LineChart({ series, labels }) {
  const W    = 480
  const H    = 200
  const padL = 50
  const padR = 20
  const padT = 10
  const padB = 30
  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const allVals = series.flatMap(s => s.valores)
  const minV = Math.min(...allVals) * 0.95
  const maxV = Math.max(...allVals) * 1.05
  const n    = labels.length

  const xOf = i => padL + (i / (n - 1)) * innerW
  const yOf = v => padT + innerH - ((v - minV) / (maxV - minV)) * innerH

  const gridLines = 4
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* Grid */}
      {Array.from({ length: gridLines + 1 }, (_, i) => {
        const v = minV + (maxV - minV) * (i / gridLines)
        const y = yOf(v)
        return (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={padL - 5} y={y + 4} textAnchor="end" fontSize="9" fill="#9ca3af">
              ${Math.round(v).toLocaleString('es-AR')}
            </text>
          </g>
        )
      })}

      {/* X labels */}
      {labels.map((l, i) => (
        <text key={l} x={xOf(i)} y={H - 5} textAnchor="middle" fontSize="10" fill="#9ca3af">{l}</text>
      ))}

      {/* Lines + dots */}
      {series.map(s => {
        const pts = s.valores.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')
        return (
          <g key={s.nombre}>
            <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {s.valores.map((v, i) => (
              <circle key={i} cx={xOf(i)} cy={yOf(v)} r="3.5" fill="white" stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        )
      })}
    </svg>
  )
}

function StatCard({ label, value, sub, up, warn }) {
  const color = warn ? '#d97706' : up ? '#16a34a' : '#2563eb'
  const bg    = warn ? '#fffbeb' : up ? '#f0fdf4' : '#eff6ff'
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-bold" style={{ color }}>{value}</p>
      <p className="text-xs mt-1" style={{ color }}>{sub}</p>
    </div>
  )
}
