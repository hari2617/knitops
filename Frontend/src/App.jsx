import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './Components/Login'
import SignUp from './Components/SignUp'

import Dashboard from './Pages/Customer/Dashboard'
import CompanyDashboard from './Pages/Company/Dashboard'
import CompanyProducts from './Pages/Company/Products'
import CompanyResources from './Pages/Company/Resources'
import CompanyContracts from './Pages/Company/Contracts'
import CompanyQueries from './Pages/Company/Queries'
import CompanyOrders from './Pages/Company/Orders'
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
        <Route path="/customer/advance/:id" element={<AdvPayment />} />
        <Route path="/company/dashboard" element={<CompanyDashboard />} />
        <Route path="/company/products" element={<CompanyProducts />} />
        <Route path="/company/resources" element={<CompanyResources />} />
        <Route path="/company/contracts" element={<CompanyContracts />} />
        <Route path="/company/customer-queries" element={<CompanyQueries />} />
        <Route path="/company/orders" element={<CompanyOrders />} />

        <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
