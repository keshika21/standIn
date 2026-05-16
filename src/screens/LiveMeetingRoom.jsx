export default function LiveMeetingRoom({ onNavigate }) {
  return (
    <section className="screen">
      <h1>Live Meeting Room</h1>
      <p className="screen-desc">Avatar, captions feed, and live transcript.</p>
      <button type="button" className="btn-primary" onClick={() => onNavigate('summary')}>
        End meeting
      </button>
    </section>
  )
}
