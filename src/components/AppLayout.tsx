
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Palette,
  Compass,
  Heart,
  FlaskConical,
  Brain,
  Users,
  Menu,
  X,
  LogOut,
  UserRound,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { supabase } from '../services/Supabase'

const userNavigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Palettes', path: '/my-palettes', icon: Palette },
  { name: 'Discover', path: '/discover', icon: Compass },
  { name: 'Favourites', path: '/favourites', icon: Heart },
  { name: 'Playground', path: '/playground', icon: FlaskConical },
  { name: 'Colour Intelligence', path: '/colour-intelligence', icon: Brain },
]

const adminNavigation = [
  { name: 'Dashboard', path: '/admin-dashboard', icon: LayoutDashboard },
  { name: 'Users', path: '/admin-users', icon: Users },
  { name: 'Discover Management', path: '/admin-discover', icon: Compass },
]

function AppLayout() {
  const { user, role } = useAuth()
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const navigation = role === 'admin' ? adminNavigation : userNavigation

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    : 'Not available'

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout failed:', error.message)
      return
    }

    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <h1 className="text-xl font-bold tracking-wider text-slate-900">
            SHADINGVIEW
          </h1>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-100"
            aria-expanded={profileOpen}
            aria-label="Toggle profile menu"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
              <UserRound size={19} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-800">
                {user?.user_metadata?.full_name || user?.email}
              </p>
              <p className="text-xs capitalize text-slate-500">{role}</p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                  <UserRound size={22} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.user_metadata?.full_name || 'ShadingView User'}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="space-y-3 py-4">
                <div>
                  <p className="text-xs text-slate-500">Account Role</p>
                  <p className="mt-1 text-sm font-medium capitalize text-slate-800">
                    {role}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Member Since</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {memberSince}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    handleLogout()
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <nav className="flex-1 space-y-1 p-4">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-red-600"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="min-h-screen pt-16 lg:pl-64">
        <div className="p-5 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppLayout
