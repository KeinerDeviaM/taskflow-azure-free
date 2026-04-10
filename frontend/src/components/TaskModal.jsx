import { useEffect, useState } from 'react'

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'PENDING',
  priority: 'MEDIUM',
  dueDate: ''
}

export default function TaskModal({ open, onClose, onSubmit, initialValues, error }) {
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    setForm(
      initialValues
        ? {
            title: initialValues.title || '',
            description: initialValues.description || '',
            status: initialValues.status || 'PENDING',
            priority: initialValues.priority || 'MEDIUM',
            dueDate: initialValues.dueDate || ''
          }
        : EMPTY_FORM
    )
  }, [initialValues, open])

  if (!open) return null

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      ...form,
      dueDate: form.dueDate && form.dueDate.trim() !== '' ? form.dueDate : null
    }

    onSubmit(payload)
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{initialValues ? 'Editar tarea' : 'Nueva tarea'}</h3>
          <button type="button" className="ghost-button" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="task-form" onSubmit={handleSubmit}>
          <label>
            Título
            <input
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              required
              minLength={3}
            />
          </label>

          <label>
            Descripción
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </label>

          <div className="grid-two">
            <label>
              Estado
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                <option value="PENDING">Pendiente</option>
                <option value="IN_PROGRESS">En progreso</option>
                <option value="DONE">Completada</option>
              </select>
            </label>

            <label>
              Prioridad
              <select
                value={form.priority}
                onChange={(e) => updateField('priority', e.target.value)}
              >
                <option value="LOW">Baja</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
                <option value="URGENT">Urgente</option>
              </select>
            </label>
          </div>

          <label>
            Fecha límite
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="primary-button">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
