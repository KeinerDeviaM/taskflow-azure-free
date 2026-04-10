import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { taskApi } from '../services/api'
import StatCard from '../components/StatCard'

export default function DashboardPage() {
  const { accessToken } = useAuth()
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await taskApi.summary(accessToken)
        setSummary(data)
      } catch (err) {
        setError(err.message)
      }
    }
    load()
  }, [accessToken])

  if (error) {
    return <div className="page-panel error-banner">{error}</div>
  }

  if (!summary) {
    return <div className="page-panel">Cargando dashboard...</div>
  }

  const completion = summary.totalTasks > 0
    ? Math.round((summary.doneTasks / summary.totalTasks) * 100)
    : 0

  return (
    <div className="dashboard-page">
      <section className="stats-grid">
        <StatCard title="Total tareas" value={summary.totalTasks} helper="Inventario total" accent="blue" />
        <StatCard title="Pendientes" value={summary.pendingTasks} helper="Pendientes por resolver" accent="amber" />
        <StatCard title="En progreso" value={summary.inProgressTasks} helper="Trabajo activo" accent="purple" />
        <StatCard title="Completadas" value={summary.doneTasks} helper="Cerradas exitosamente" accent="green" />
      </section>

      <section className="dashboard-panels">
        <div className="page-panel">
          <div className="panel-header">
            <h3>Salud operativa</h3>
            <span className="pill">Actualizado</span>
          </div>
          <div className="progress-card">
            <div className="progress-row">
              <span>Progreso global</span>
              <strong>{completion}%</strong>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${completion}%` }} />
            </div>
            <p className="muted">
              Vencidas: <strong>{summary.overdueTasks}</strong> · Alta/Urgente: <strong>{summary.highPriorityTasks}</strong>
            </p>
          </div>
        </div>

        <div className="page-panel">
          <div className="panel-header">
            <h3>Resumen ejecutivo</h3>
          </div>
          <ul className="insight-list">
            <li>Las tareas con prioridad alta y urgente reciben seguimiento visual inmediato.</li>
            <li>El acceso depende del rol cargado en JWT y es validado por el task-service.</li>
            <li>El gateway centraliza el consumo del frontend y desacopla servicios internos.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
