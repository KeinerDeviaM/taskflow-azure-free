import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">TF</div>
          <div>
            <h1>TaskFlow</h1>
            <p>Microservices Pro</p>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/app/dashboard" className="nav-link">
            Dashboard
          </NavLink>
          <NavLink to="/app/tasks" className="nav-link">
            Tareas
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/app/users" className="nav-link">
              Usuarios
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <span className={`role-chip ${user?.role === 'ADMIN' ? 'role-admin' : 'role-user'}`}>
            {user?.role}
          </span>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h2>Bienvenido, {user?.fullName}</h2>
            <p>{user?.email}</p>
          </div>
          <button className="ghost-button" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </header>

        <Outlet />
      </main>
    </div>
  )
}
