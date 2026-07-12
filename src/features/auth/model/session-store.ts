import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Session } from '@/entities/auth/model/auth';

interface SessionState {
  session: Session | null;
  setSession: (session: Session) => void;
  signOut: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => {
        localStorage.setItem('sv_token', session.token);
        set({ session });
      },
      signOut: () => {
        localStorage.removeItem('sv_token');
        set({ session: null });
      },
    }),
    { name: 'smart-vending-session', partialize: (state) => ({ session: state.session }) },
  ),
);
