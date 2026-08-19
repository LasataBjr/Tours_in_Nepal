import { useEffect, useState } from 'react'
import api from './lib/axios'

function App() {
  const [message, setMessage] = useState('Connecting to Laravel...')

  useEffect(() => {
    api.get('/test')
      .then((response) => {
        setMessage(response.data.message)
      })
      .catch((error) => {
        console.error(error)
        setMessage('Could not connect to Laravel API.')
      })
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <h1 className="text-3xl font-bold text-slate-900">
        {message}
      </h1>
    </div>
  )
}

export default App