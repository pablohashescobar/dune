import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          Dune
        </NavLink>
        <nav>
          <NavLink to="/benchmarks">Benchmarks</NavLink>
          <NavLink to="/editor">Editor</NavLink>
          {user && <NavLink to="/submissions">My submissions</NavLink>}
        </nav>
        <div className="session">
          {user ? (
            <>
              <span title={user.email}>@{user.username}</span>
              <button
                type="button"
                className="link"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
