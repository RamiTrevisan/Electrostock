import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { initialProducts, categories as initCats, brands as initBrands } from '../data/products'

const StoreCtx = createContext(null)
const CHANNEL_NAME = 'electrostock-sync'

export function StoreProvider({ children }) {
  const [products, setProductsRaw] = useState(initialProducts)
  const [cats, setCatsRaw]         = useState(initCats)
  const [brands, setBrandsRaw]     = useState(initBrands)
  const [cajaMovs, setCajaMovsRaw] = useState([
    { id: 1, tipo: 'ingreso', descripcion: 'Apertura de caja', monto: 50000, metodo: 'efectivo', fecha: 'hace 2 horas' },
  ])

  const channelRef  = useRef(null)
  const suppressRef = useRef(false)

  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL_NAME)
    channelRef.current = ch

    ch.onmessage = ({ data }) => {
      suppressRef.current = true
      if (data.type === 'PRODUCTS_UPDATE') setProductsRaw(data.payload)
      if (data.type === 'CATS_UPDATE')     setCatsRaw(data.payload)
      if (data.type === 'BRANDS_UPDATE')   setBrandsRaw(data.payload)
      if (data.type === 'CAJA_UPDATE')     setCajaMovsRaw(data.payload)
      setTimeout(() => { suppressRef.current = false }, 0)
    }

    return () => ch.close()
  }, [])

  const broadcast = (type, payload) => {
    if (!suppressRef.current) channelRef.current?.postMessage({ type, payload })
  }

  const makeSetter = (setRaw, type) => updaterOrVal =>
    setRaw(prev => {
      const next = typeof updaterOrVal === 'function' ? updaterOrVal(prev) : updaterOrVal
      broadcast(type, next)
      return next
    })

  return (
    <StoreCtx.Provider value={{
      products,  setProducts:  makeSetter(setProductsRaw, 'PRODUCTS_UPDATE'),
      cats,      setCats:      makeSetter(setCatsRaw,      'CATS_UPDATE'),
      brands,    setBrands:    makeSetter(setBrandsRaw,    'BRANDS_UPDATE'),
      cajaMovs,  setCajaMovs:  makeSetter(setCajaMovsRaw,  'CAJA_UPDATE'),
    }}>
      {children}
    </StoreCtx.Provider>
  )
}

export const useStore = () => useContext(StoreCtx)
