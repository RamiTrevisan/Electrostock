import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const USERS = [
  { email: 'a@a.com', password: 'a', nombre: 'Admin',      rol: 'Administrador' },
  { email: 's@s.com', password: 's', nombre: 'Supervisor', rol: 'Supervisor'    },
  { email: 'v@v.com', password: 'v', nombre: 'Vendedor',   rol: 'Vendedor'      },
]

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = e => {
    e.preventDefault()
    setError('')
    setLoading(true)

    setTimeout(() => {
      const user = USERS.find(u => u.email === form.email && u.password === form.password)
      if (user) {
        sessionStorage.setItem('es_user', JSON.stringify({ email: user.email, nombre: user.nombre, rol: user.rol }))
        navigate(user.rol === 'Vendedor' ? '/precios' : '/dashboard')
      } else {
        setError('Email o contraseña incorrectos')
        setLoading(false)
      }
    }, 400)
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f2044 0%, #1e3a5f 50%, #1a4480 100%)' }}>

      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center px-12 text-white">
        <div className="max-w-md">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl" style={{ backgroundColor: '#2563eb' }}>
              <BoltSvg />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight">ElectroStock</h1>
              <p className="text-blue-300 text-sm mt-0.5">Sistema de gestión eléctrica</p>
            </div>
          </div>
          <div className="space-y-4 mt-10">
            {[
              ['📦', 'Gestión de productos y stock en tiempo real'],
              ['💰', 'Control de precios con jerarquía de ganancia'],
              ['🛒', 'Ventas con carrito y métodos de pago'],
              ['🏦', 'Caja integrada con registro de movimientos'],
            ].map(([icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-blue-100">
                <span className="text-xl">{icon}</span>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#2563eb' }}>
              <BoltSvg small />
            </div>
            <span className="text-2xl font-black text-white">ElectroStock</span>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold mb-1" style={{ color: '#1e3a5f' }}>Bienvenido</h2>
            <p className="text-sm text-gray-400 mb-7">Ingresá tus credenciales para continuar</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                  placeholder="usuario@email.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all bg-gray-50"
                  onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.backgroundColor = 'white' }}
                  onBlur={e  => { e.target.style.borderColor = '#e5e7eb'; e.target.style.backgroundColor = '#f9fafb' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Contraseña</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all bg-gray-50"
                  onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.backgroundColor = 'white' }}
                  onBlur={e  => { e.target.style.borderColor = '#e5e7eb'; e.target.style.backgroundColor = '#f9fafb' }}
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full text-white font-bold py-3 rounded-xl transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-60 mt-2 text-sm"
                style={{ backgroundColor: '#2563eb' }}
              >
                {loading ? 'Verificando...' : 'Ingresar al sistema'}
              </button>
            </form>

            {/* Demo hint */}
            <div className="mt-6 bg-blue-50 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Usuarios demo</p>
              {USERS.map(u => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => setForm({ email: u.email, password: u.password })}
                  className="w-full flex items-center justify-between text-xs bg-white rounded-lg px-3 py-2 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-100"
                >
                  <span className="font-medium text-gray-700">{u.email}</span>
                  <span className="text-blue-500 font-semibold">{u.rol}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BoltSvg({ small }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className={small ? 'w-5 h-5' : 'w-8 h-8'}>
      <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.818a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .845-.143Z" clipRule="evenodd" />
    </svg>
  )
}
