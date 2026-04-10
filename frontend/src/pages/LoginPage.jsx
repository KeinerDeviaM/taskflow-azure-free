import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'

const EMPTY_REGISTER = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: ''
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('admin@taskflow.local')
  const [password, setPassword] = useState('Admin123*')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [registerForm, setRegisterForm] = useState(EMPTY_REGISTER)
  const [registerLoading, setRegisterLoading] = useState(false)
  const [registerError, setRegisterError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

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

  function updateRegisterField(name, value) {
    setRegisterForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleRegister(event) {
    event.preventDefault()
    setRegisterError('')
    setSuccessMessage('')

    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError('Las contraseñas no coinciden')
      return
    }

    setRegisterLoading(true)
    try {
      await authApi.register({
        fullName: registerForm.fullName,
        email: registerForm.email,
        password: registerForm.password
      })

      setEmail(registerForm.email)
      setPassword(registerForm.password)
      setSuccessMessage('Cuenta creada correctamente. Ahora puedes iniciar sesión.')
      setRegisterForm(EMPTY_REGISTER)
      setShowRegister(false)
    } catch (err) {
      setRegisterError(err.message)
    } finally {
      setRegisterLoading(false)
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
            <li>Registro de usuarios y vista administrativa</li>
          </ul>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Iniciar sesión</h2>
          <p>Ingresa con una cuenta demo o crea una nueva cuenta de usuario.</p>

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

          {successMessage && <div className="success-banner">{successMessage}</div>}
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
            <button
              type="button"
              className="ghost-button accent-outline"
              onClick={() => {
                setRegisterError('')
                setShowRegister(true)
              }}
            >
              Crear nuevo usuario
            </button>
          </div>
        </form>
      </div>

      {showRegister && (
        <div className="modal-backdrop">
          <div className="modal-card register-card">
            <div className="modal-header">
              <div>
                <h3>Crear cuenta</h3>
                <p className="muted compact">La cuenta nueva se crea con rol USER.</p>
              </div>
              <button type="button" className="ghost-button" onClick={() => setShowRegister(false)}>
                Cerrar
              </button>
            </div>

            <form className="task-form" onSubmit={handleRegister}>
              <label>
                Nombre completo
                <input
                  value={registerForm.fullName}
                  onChange={(e) => updateRegisterField('fullName', e.target.value)}
                  required
                  minLength={3}
                />
              </label>

              <label>
                Correo
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => updateRegisterField('email', e.target.value)}
                  required
                />
              </label>

              <div className="grid-two">
                <label>
                  Contraseña
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => updateRegisterField('password', e.target.value)}
                    required
                    minLength={8}
                  />
                </label>

                <label>
                  Confirmar contraseña
                  <input
                    type="password"
                    value={registerForm.confirmPassword}
                    onChange={(e) => updateRegisterField('confirmPassword', e.target.value)}
                    required
                    minLength={8}
                  />
                </label>
              </div>

              <div className="hint-card">
                La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número.
              </div>

              {registerError && <div className="error-banner">{registerError}</div>}

              <div className="modal-actions">
                <button type="button" className="ghost-button" onClick={() => setShowRegister(false)}>
                  Cancelar
                </button>
                <button type="submit" className="primary-button" disabled={registerLoading}>
                  {registerLoading ? 'Creando...' : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
