import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import api from './lib/axios'
import Checkout from './pages/public/CheckOut';
import PaymentSuccess from './pages/public/PaymentSuccess';
import PaymentCancel from './pages/public/PaymentCancel';

function App() {
  // const [message, setMessage] = useState('Connecting to Laravel...')

  // useEffect(() => {
  //   api.get('/test')
  //     .then((response) => {
  //       setMessage(response.data.message)
  //     })
  //     .catch((error) => {
  //       console.error(error)
  //       setMessage('Could not connect to Laravel API.')
  //     })
  // }, [])

  // return (
  //   <div className="flex min-h-screen items-center justify-center bg-slate-50">
  //     <h1 className="text-3xl font-bold text-slate-900">
  //       {message}
  //     </h1>
  //   </div>
  // )

  return (
    <BrowserRouter>
      <Routes>
        {/* Default route redirects to checkout for testing */}
        <Route path="/" element={<Navigate to="/checkout" replace />} />
        <Route path="/checkout" element={<Checkout />} />
        
        {/* Callback placeholders for Steps 9 & 10 */}
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/cancel" element={<div className="p-8 font-bold text-amber-600">Payment Cancelled</div>} />
        <Route path="/payment/failed" element={<PaymentCancel />} />
      </Routes>
    </BrowserRouter>
  );

}

export default App