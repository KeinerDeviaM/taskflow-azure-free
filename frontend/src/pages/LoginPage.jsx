import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('admin@taskflow.local')
  const [password, setPassword] = useState('Admin123*')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(email, password)
      navigate('/app/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-panel">
        <div className="login-intro">
          <div className="brand-logo big">TF</div>
          <h1>TaskFlow Microservices Pro</h1>
          <p>Plataforma profesional de gestión de tareas con arquitectura distribuida.</p>
          <ul>
            <li>JWT + refresh token</li>
            <li>Roles ADMIN y USER</li>
            <li>Dashboard y CRUD</li>
            <li>Microservicios + PostgreSQL</li>
          </ul>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Iniciar sesión</h2>
          <p>Ingresa con una cuenta demo o crea tus propias cuentas desde auth-service.</p>

          <label>
            Correo
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <div className="error-banner">{error}</div>}

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Ingresando...' : 'Entrar'}
          </button>

          <div className="demo-accounts">
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setEmail('admin@taskflow.local')
                setPassword('Admin123*')
              }}
            >
              Cargar Admin
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setEmail('user@taskflow.local')
                setPassword('User123*')
              }}
            >
              Cargar User
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
