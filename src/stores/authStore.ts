import { create } from 'zustand';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar: string;
  googleSub: string;
  createdAt?: string;
  settings?: any;
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isWelcomeModalOpen: boolean;

  // Actions
  initAuth: () => Promise<void>;
  signInWithGoogle: (payload: { idToken?: string; email?: string; name?: string; avatar?: string }) => Promise<UserProfile>;
  signOut: () => Promise<void>;
  openWelcomeModal: () => void;
  closeWelcomeModal: () => void;
}

const STORAGE_TOKEN_KEY = 'nexora_auth_token';
const STORAGE_USER_KEY = 'nexora_auth_user';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  isWelcomeModalOpen: false,

  initAuth: async () => {
    set({ isLoading: true });
    try {
      const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      const savedUserStr = localStorage.getItem(STORAGE_USER_KEY);

      if (savedToken && savedUserStr) {
        const parsedUser = JSON.parse(savedUserStr);
        set({ user: parsedUser, token: savedToken, isAuthenticated: true });

        // Verify with server in background
        try {
          const resp = await fetch('http://localhost:4040/api/auth/me', {
            headers: { Authorization: `Bearer ${savedToken}` }
          });
          if (resp.ok) {
            const freshUser = await resp.json();
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(freshUser));
            set({ user: freshUser, isAuthenticated: true });
          } else if (resp.status === 401) {
            // Token expired or invalid
            localStorage.removeItem(STORAGE_TOKEN_KEY);
            localStorage.removeItem(STORAGE_USER_KEY);
            set({ user: null, token: null, isAuthenticated: false, isWelcomeModalOpen: true });
          }
        } catch {
          // Offline mode: keep cached user session
        }
      } else {
        // First visit or signed out
        set({ isWelcomeModalOpen: true });
      }
    } catch {
      set({ isWelcomeModalOpen: true });
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithGoogle: async ({ idToken, email, name, avatar }) => {
    set({ isLoading: true });
    try {
      const resp = await fetch('http://localhost:4040/api/auth/google/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken,
          email: email || 'developer@nexora.os',
          name: name || 'Nexora Developer',
          avatar
        })
      });

      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.message || 'Google Sign-in failed');
      }

      const data = await resp.json();
      localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isWelcomeModalOpen: false,
        isLoading: false
      });

      return data.user;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  signOut: async () => {
    const { token } = get();
    if (token) {
      try {
        await fetch('http://localhost:4040/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {}
    }

    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isWelcomeModalOpen: true
    });
  },

  openWelcomeModal: () => set({ isWelcomeModalOpen: true }),
  closeWelcomeModal: () => set({ isWelcomeModalOpen: false })
}));
