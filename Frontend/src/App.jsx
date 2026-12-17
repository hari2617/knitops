import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './Components/Login'
import SignUp from './Components/SignUp'
import Dashboard from './Pages/Customer/Dashboard'
import Myorders from './Pages/Customer/Myorders'
import MyQueries from './Pages/Customer/MyQueries'
import ProductCatalog from './Pages/Customer/ProductCatalog'
import Query from './Pages/Customer/Query'
import Quotations from './Pages/Customer/Quotations'
import AdvPayment from './Pages/Payment/AdvPayment'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/customer/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/customer/dashboard" element={<Dashboard />} />
        <Route path="/customer/product-catalog" element={<ProductCatalog />} />
        <Route path="/customer/submit-query" element={<Query />} />
        <Route path="/customer/my-queries" element={<MyQueries />} />
        <Route path="/customer/quotations" element={<Quotations />} />
        <Route path="/customer/my-orders" element={<Myorders />} />
        <Route path="C" element={<AdvPayment />} />
        <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
