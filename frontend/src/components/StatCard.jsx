export default function StatCard({ title, value, helper, accent }) {
  return (
    <div className={`stat-card accent-${accent || 'blue'}`}>
      <div className="stat-card-title">{title}</div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-helper">{helper}</div>
    </div>
  )
}
