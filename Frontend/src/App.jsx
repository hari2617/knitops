import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './Components/Login'
import SignUp from './Components/SignUp'
import AboutUs from './Pages/About/AboutUs'
import ContactUs from './Pages/About/ContactUs'
import PricingDetails from './Pages/About/PricingDetails'
import PrivacyPolicy from './Pages/About/PrivacyPolicy'
import RefundPolicy from './Pages/About/RefundPolicy'
import TermsAndConditions from './Pages/About/TermsAndConditions'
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
        <Route path="/customer/advance/:id" element={<AdvPayment />} />

        {/* Razorpay verification showcase pages (removable after approval) */}
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/pricing" element={<PricingDetails />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />

        <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
