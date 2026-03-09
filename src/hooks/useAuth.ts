import { useState, useEffect } from 'react'
import { blink } from '../blink/client'

export function useAuth() {
  const [user, setUser] = useState<{ id: string; email: string; displayName?: string; role?: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user as { id: string; email: string; displayName?: string; role?: string } | null)
      setIsLoading(state.isLoading)
    })
    return unsubscribe
  }, [])

  const signIn = async (email: string, password: string) => {
    return blink.auth.signInWithEmail(email, password)
  }

  const signOut = async () => {
    return blink.auth.signOut()
  }

  return { user, isLoading, signIn, signOut, isAdmin: user?.role === 'admin' }
}
