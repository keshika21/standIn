export default function Dashboard({ onNavigate }) {
  return (
    <section className="screen">
      <h1>Dashboard</h1>
      <p className="screen-desc">Your avatar profile and meeting history.</p>
      <button type="button" className="btn-primary" onClick={() => onNavigate('setup')}>
        New meeting
      </button>
    </section>
  )
}
