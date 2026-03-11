import { Routes, Route, Navigate } from 'react-router-dom'
import { StoreProvider } from './context/StoreContext'
import Login      from './pages/Login'
import Dashboard  from './pages/Dashboard'
import Productos  from './pages/Productos'
import Stock      from './pages/Stock'
import Precios    from './pages/Precios'
import Reportes   from './pages/Reportes'
import Ventas     from './pages/Ventas'
import Caja       from './pages/Caja'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/"          element={<Navigate to="/login" replace />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/stock"     element={<Stock />} />
        <Route path="/precios"   element={<Precios />} />
        <Route path="/reportes"  element={<Reportes />} />
        <Route path="/ventas"    element={<Ventas />} />
        <Route path="/caja"      element={<Caja />} />
      </Routes>
    </StoreProvider>
  )
}
