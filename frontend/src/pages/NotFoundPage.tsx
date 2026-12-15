import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="narrow">
      <h1>Page not found</h1>
      <p>
        <Link to="/benchmarks">Go to benchmarks</Link>
      </p>
    </section>
  )
}
