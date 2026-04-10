import { useEffect, useMemo, useState } from 'react'
import TaskModal from '../components/TaskModal'
import { useAuth } from '../context/AuthContext'
import { taskApi } from '../services/api'

const emptyFilters = { q: '', status: '', priority: '' }

export default function TasksPage() {
  const { accessToken, user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openModal, setOpenModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  async function loadTasks() {
    setLoading(true)
    setError('')
    try {
      const data = await taskApi.list(accessToken, filters)
      setTasks(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [accessToken])

  async function applyFilters(event) {
    event.preventDefault()
    await loadTasks()
  }

  async function handleSave(payload) {
    setError('')
    try {
      if (editingTask) {
        await taskApi.update(accessToken, editingTask.id, payload)
      } else {
        await taskApi.create(accessToken, payload)
      }
      setOpenModal(false)
      setEditingTask(null)
      await loadTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(task) {
    if (!confirm(`¿Eliminar la tarea "${task.title}"?`)) return
    try {
      await taskApi.remove(accessToken, task.id)
      await loadTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  const stats = useMemo(() => ({
    total: tasks.length,
    urgent: tasks.filter((task) => task.priority === 'URGENT').length
  }), [tasks])

  return (
    <div className="tasks-page">
      <div className="page-panel">
        <div className="panel-header spread">
          <div>
            <h3>Gestión de tareas</h3>
            <p className="muted">
              {user?.role === 'ADMIN'
                ? 'Como ADMIN ves todas las tareas del sistema.'
                : 'Como USER solo ves tus propias tareas.'}
            </p>
          </div>
          <button
            className="primary-button"
            onClick={() => {
              setEditingTask(null)
              setError('')
              setOpenModal(true)
            }}
          >
            Nueva tarea
          </button>
        </div>

        <form className="filter-bar" onSubmit={applyFilters}>
          <input
            placeholder="Buscar por título o descripción"
            value={filters.q}
            onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value }))}
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="">Todos los estados</option>
            <option value="PENDING">Pendiente</option>
            <option value="IN_PROGRESS">En progreso</option>
            <option value="DONE">Completada</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="">Todas las prioridades</option>
            <option value="LOW">Baja</option>
            <option value="MEDIUM">Media</option>
            <option value="HIGH">Alta</option>
            <option value="URGENT">Urgente</option>
          </select>
          <button className="ghost-button" type="submit">Aplicar</button>
        </form>

        <div className="mini-stats">
          <span className="pill">Total: {stats.total}</span>
          <span className="pill danger">Urgentes: {stats.urgent}</span>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="empty-state">Cargando tareas...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">No hay tareas que coincidan con el filtro.</div>
        ) : (
          <div className="table-wrapper">
            <table className="task-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Estado</th>
                  <th>Prioridad</th>
                  <th>Vence</th>
                  <th>Propietario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div className="task-title">{task.title}</div>
                      <div className="task-desc">{task.description || 'Sin descripción'}</div>
                    </td>
                    <td>
                      <span className={`status-pill status-${task.status.toLowerCase()}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      <span className={`priority-pill priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td>{task.dueDate || '—'}</td>
                    <td>{task.ownerEmail}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="ghost-button small"
                          onClick={() => {
                            setEditingTask(task)
                            setError('')
                            setOpenModal(true)
                          }}
                        >
                          Editar
                        </button>
                        <button
                          className="ghost-button small danger-text"
                          onClick={() => handleDelete(task)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskModal
        open={openModal}
        onClose={() => {
          setOpenModal(false)
          setEditingTask(null)
          setError('')
        }}
        onSubmit={handleSave}
        initialValues={editingTask}
        error={error}
      />
    </div>
  )
}
