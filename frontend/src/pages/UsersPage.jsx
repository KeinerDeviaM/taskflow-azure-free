import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'

export default function UsersPage() {
  const { accessToken } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadUsers() {
      setLoading(true)
      setError('')
      try {
        const data = await authApi.listUsers(accessToken)
        setUsers(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadUsers()
  }, [accessToken])

  const stats = useMemo(() => ({
    total: users.length,
    admins: users.filter((user) => user.role === 'ADMIN').length,
    activos: users.filter((user) => user.enabled).length
  }), [users])

  return (
    <div className="tasks-page">
      <div className="page-panel">
        <div className="panel-header spread">
          <div>
            <h3>Usuarios registrados</h3>
            <p className="muted">Vista exclusiva para administradores. Aquí puedes auditar los usuarios creados desde la interfaz.</p>
          </div>
        </div>

        <div className="mini-stats">
          <span className="pill">Total: {stats.total}</span>
          <span className="pill">Admins: {stats.admins}</span>
          <span className="pill success">Activos: {stats.activos}</span>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="empty-state">Cargando usuarios...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">No hay usuarios registrados.</div>
        ) : (
          <div className="table-wrapper">
            <table className="task-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Fecha de creación</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="task-title">{user.fullName}</div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-chip ${user.role === 'ADMIN' ? 'role-admin' : 'role-user'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`pill ${user.enabled ? 'success' : 'danger'}`}>
                        {user.enabled ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleString('es-CO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
