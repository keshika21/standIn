export default function MeetingSummary({ onNavigate }) {
  return (
    <section className="screen">
      <h1>Meeting Summary</h1>
      <p className="screen-desc">Stats, key points, and full transcript.</p>
      <button type="button" className="btn-primary" onClick={() => onNavigate('dashboard')}>
        Back to dashboard
      </button>
    </section>
  )
}
