import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="band">
      <div className="wrap narrow">
        <h1>This page does not exist</h1>
        <p className="lede">The link may be old. The home page lists all four services.</p>
        <Link className="btn" to="/">Go to the home page</Link>
      </div>
    </section>
  )
}
