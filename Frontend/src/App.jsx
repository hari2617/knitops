import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './Pages/Customer/Dashboard'
import MyQueries from './Pages/Customer/MyQueries'
import ProductCatalog from './Pages/Customer/ProductCatalog'
import Query from './Pages/Customer/Query'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/customer/dashboard" replace />} />
        <Route path="/customer/dashboard" element={<Dashboard />} />
        <Route path="/customer/product-catalog" element={<ProductCatalog />} />
        <Route path="/customer/submit-query" element={<Query />} />
        <Route path="/customer/my-queries" element={<MyQueries />} />
        <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
