
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  Users,
  ShieldCheck,
  UserRound,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Shield,
} from 'lucide-react'
import { supabase } from '../../services/Supabase'
import { useAuth } from '../../hooks/useAuth'

type Profile = {
  id: string
  full_name: string | null
  email: string | null
  role: 'user' | 'admin'
  created_at: string
}

const PAGE_SIZE = 10

function AdminUsers() {
  const { user } = useAuth()

  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setProfiles([])
    } else {
      setProfiles((data ?? []) as Profile[])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    void fetchUsers()
  }, [fetchUsers])

  const userCount = profiles.filter(
    (profile) => profile.role === 'user'
  ).length

  const adminCount = profiles.filter(
    (profile) => profile.role === 'admin'
  ).length

  const filteredProfiles = useMemo(() => {
    return profiles.filter((profile) => {
      const matchesSearch =
        (profile.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (profile.email ?? '').toLowerCase().includes(search.toLowerCase())

      const matchesRole =
        roleFilter === 'all' || profile.role === roleFilter

      return matchesSearch && matchesRole
    })
  }, [profiles, search, roleFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProfiles.length / PAGE_SIZE)
  )

  const paginatedProfiles = filteredProfiles.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search, roleFilter])

  const changeRole = async (profile: Profile) => {
    const newRole = profile.role === 'user' ? 'admin' : 'user'

    const confirmed = window.confirm(
      `Are you sure you want to change ${profile.full_name || profile.email || 'this user'}'s role to ${newRole === 'admin' ? 'Admin' : 'User'}?`
    )

    if (!confirmed) return

    setUpdatingId(profile.id)
    setError('')
    setMessage('')

    const { error } = await supabase.rpc('set_user_role', {
      target_user_id: profile.id,
      new_role: newRole,
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage(
        `${profile.full_name || profile.email || 'User'} is now ${newRole === 'admin' ? 'an Admin' : 'a User'}.`
      )
      await fetchUsers()
    }

    setUpdatingId(null)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Users
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage ShadingView accounts.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Accounts</p>
            <Users size={20} className="text-gray-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {profiles.length.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Regular Users</p>
            <UserRound size={20} className="text-gray-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {userCount.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Admins</p>
            <ShieldCheck size={20} className="text-gray-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {adminCount.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-400"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-gray-400"
        >
          <option value="all">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Users table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            All Accounts
          </h2>
          <span className="text-sm text-gray-500">
            {filteredProfiles.length} results
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : paginatedProfiles.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No users found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedProfiles.map((profile) => {
                    const isCurrentUser = profile.id === user?.id

                    return (
                      <tr key={profile.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">
                            {profile.full_name || 'Unnamed User'}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {profile.email || 'No email available'}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${profile.role === 'admin'
                                ? 'bg-purple-50 text-purple-700'
                                : 'bg-gray-100 text-gray-700'
                              }`}
                          >
                            {profile.role === 'admin' && (
                              <Shield size={12} />
                            )}
                            {profile.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                          {formatDate(profile.created_at)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          {isCurrentUser ? (
                            <span className="text-xs text-gray-400">
                              You
                            </span>
                          ) : (
                            <button
                              onClick={() => changeRole(profile)}
                              disabled={updatingId !== null}
                              className="whitespace-nowrap rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                            >
                              {updatingId === profile.id
                                ? 'Updating...'
                                : profile.role === 'user'
                                  ? 'Make Admin'
                                  : 'Make User'}
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
              <p className="text-xs text-gray-500">
                Showing{' '}
                {filteredProfiles.length === 0
                  ? 0
                  : (currentPage - 1) * PAGE_SIZE + 1}
                {' '}to{' '}
                {Math.min(currentPage * PAGE_SIZE, filteredProfiles.length)}
                {' '}of {filteredProfiles.length}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="text-xs text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
