import { create } from 'zustand'
import { supabase } from '@/lib/supabase.js'

const useAuthStore = create((set) => ({
  user: null,
  session: null,
  isLoading: true,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setLoading: (isLoading) => set({ isLoading }),

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      set({ session, isLoading: false })
    } catch {
      set({ session: null, isLoading: false })
    }
  },

  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, session: null })
    localStorage.removeItem('access_token')
  },
}))

export default useAuthStore
