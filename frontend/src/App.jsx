// import { useEffect, useState } from 'react';
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// // import api from './lib/axios'
// import Checkout from './pages/public/CheckOut';
// import PaymentSuccess from './pages/public/PaymentSuccess';
// import PaymentCancel from './pages/public/PaymentCancel';

// function App() {
//   // const [message, setMessage] = useState('Connecting to Laravel...')

//   // useEffect(() => {
//   //   api.get('/test')
//   //     .then((response) => {
//   //       setMessage(response.data.message)
//   //     })
//   //     .catch((error) => {
//   //       console.error(error)
//   //       setMessage('Could not connect to Laravel API.')
//   //     })
//   // }, [])

//   // return (
//   //   <div className="flex min-h-screen items-center justify-center bg-slate-50">
//   //     <h1 className="text-3xl font-bold text-slate-900">
//   //       {message}
//   //     </h1>
//   //   </div>
//   // )

//   // return (
//   //   <BrowserRouter>
//   //     <Routes>
//   //       {/* Default route redirects to checkout for testing */}
//   //       <Route path="/" element={<Navigate to="/checkout" replace />} />
//   //       <Route path="/checkout" element={<Checkout />} />
        
//   //       {/* Callback placeholders for Steps 9 & 10 */}
//   //       <Route path="/payment/success" element={<PaymentSuccess />} />
//   //       <Route path="/payment/cancel" element={<div className="p-8 font-bold text-amber-600">Payment Cancelled</div>} />
//   //       <Route path="/payment/failed" element={<PaymentCancel />} />
//   //     </Routes>
//   //   </BrowserRouter>
//   // );

// }

// export default App

// import { useEffect, useState } from 'react';
// import api from './api/axios';
// import { ENDPOINTS } from './api/endpoints';

// function App() {
//   const [status, setStatus] = useState('Testing backend connection...');
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     api.get(ENDPOINTS.PUBLIC.PACKAGES)
//       .then((res) => {
//         setStatus(` Connected to Laravel backend successfully! Status: ${res.status}`);
//       })
//       .catch((err) => {
//         setError(err.message || 'Failed to connect to backend.');
//       });
//   }, []);

//   return (
//     <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
//       <h1 className="text-3xl font-bold mb-4">Tours in Nepal 2.0</h1>
//       <div className="p-4 rounded-lg bg-slate-800 border border-slate-700 max-w-lg w-full text-center">
//         {error ? (
//           <p className="text-red-400 font-medium">Connection Error: {error}</p>
//         ) : (
//           <p className="text-emerald-400 font-medium">{status}</p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;

import AppRoutes from "./routes/AppRoutes";

function App() {
    return <AppRoutes />;
}

export default App;