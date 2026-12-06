import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../services/Supabase'

type UserRole = 'user' | 'admin'

interface AuthContextType {
  session: Session | null
  user: Session['user'] | null
  role: UserRole | null
  loading: boolean
}

interface AuthProviderProps {
  children: ReactNode
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function isValidRole(role: unknown): role is UserRole {
  return role === 'user' || role === 'admin'
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return
      setSession(newSession)
      setAuthReady(true)
    })

    async function initializeAuth() {
      const {
        data: { session: restoredSession },
        error,
      } = await supabase.auth.getSession()

      if (!active) return
      if (error) {
        console.error('Unable to restore session:', error.message)
      }
      setSession(restoredSession)
      setAuthReady(true)
    }

    initializeAuth()
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let active = true

    async function fetchUserRole() {
      if (!authReady) return
      setRole(null)
      setLoading(true)

      if (!session?.user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      if (!active) return
      if (error) {
        console.error('Unable to fetch user role:', error.message)
        setRole(null)
      } else if (isValidRole(data?.role)) {
        setRole(data.role)
      } else {
        console.error('Invalid user role returned from database.')
        setRole(null)
      }
      setLoading(false)
    }

    fetchUserRole()
    return () => {
      active = false
    }
  }, [session, authReady])

  const user = session?.user ?? null
  return (
    <AuthContext.Provider value={{ session, user, role, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}