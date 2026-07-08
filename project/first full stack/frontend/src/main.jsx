import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import{BrowserRouter} from 'react-router-dom'
import App from './App.jsx'
import AppContextProvider from './context/AppContext.jsx'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')).render(

  <BrowserRouter>
  <AuthProvider>
  <AppContextProvider>
     <App />
  </AppContextProvider>
    </AuthProvider>
    </BrowserRouter>,
)
