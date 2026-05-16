export default function MeetingSetup({ onNavigate }) {
  return (
    <section className="screen">
      <h1>Meeting Setup</h1>
      <p className="screen-desc">Upload context and paste your Google Meet link.</p>
      <div className="screen-actions">
        <button type="button" className="btn-ghost" onClick={() => onNavigate('dashboard')}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={() => onNavigate('meeting')}>
          Join meeting
        </button>
      </div>
    </section>
  )
}
