import { Link, NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const navLink = ({ isActive }) =>
  `font-semibold decoration-tea decoration-2 underline-offset-4 hover:text-moss ${isActive ? 'text-moss underline' : ''}`

export default function Navbar({ email }) {
  return (
    <header className="border-b-4 border-moss bg-[#F6F7EB]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <Link to="/" aria-label="BetaLog home">
          <img src="/logo.png" alt="BetaLog" className="h-8 w-auto sm:h-12" />
        </Link>
        <div className="flex items-center gap-3 text-sm sm:gap-4">
          <NavLink to="/" end className={navLink}>Logbook</NavLink>
          <NavLink to="/history" className={navLink}>History</NavLink>
          <span className="hidden text-rock/70 sm:inline">{email}</span>
          <button
            onClick={() => supabase.auth.signOut()}
            className="whitespace-nowrap rounded-lg border-2 border-rock/15 px-2 py-1.5 font-semibold transition-colors hover:border-moss hover:text-moss sm:px-3"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  )
}