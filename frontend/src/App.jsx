import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Cadastro from './pages/Cadastro.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'

function ProtectedRoute({ children }) {
  return localStorage.getItem('token') && localStorage.getItem('usuario')
    ? children
    : <Navigate to="/login" replace />
}

export default function App() {
  const navigate = useNavigate()
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null')

  function encerrarSessao() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    navigate('/login', { replace: true })
  }

  return (
    <Routes>
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/login" element={<Login />} />
      <Route path="/painel" element={
        <ProtectedRoute>
          <Dashboard usuario={usuario} onSair={encerrarSessao} />
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to={usuario ? '/painel' : '/login'} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}