import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Backend DTO Structure Reflection
interface ManagerScmInfo {
  managerCode: string;
  brandName: string;
  scmCeo: string;
  scmCorp: string;
  // ... add other fields if necessary
}

export interface MemberInfo {
  seq: number;
  id: string;          // Previous: loginId
  name: string;        // Previous: memberName
  email: string;
  type: string;        // MASTER, ADMIN, SCM
  authGroupSeq?: number;
  lastLoginDate?: string;
  siteCd?: string;
  applyYn: string;
  scmInfo?: ManagerScmInfo; // For SCM
  managerCode: string;

  // Frontend Helpers (Derived)
  role: string;        // 'ROLE_MASTER', 'ROLE_ADMIN', 'ROLE_SCM'
}

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  member: MemberInfo | null;

  // Actions
  login: (token: string, backendMember: any) => void;
  logout: () => void;

  // Helpers
  isMaster: () => boolean;
  isAdmin: () => boolean;
  isScm: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      accessToken: null,
      member: null,

      login: (token, backendMember) => {
        // Map Backend DTO to Frontend State
        const role = `ROLE_${backendMember.type}`; // e.g., ROLE_MASTER
        const member: MemberInfo = {
          ...backendMember,
          role: role
        };
        set({ isAuthenticated: true, accessToken: token, member });
      },

      logout: () => {
        set({ isAuthenticated: false, accessToken: null, member: null });
        sessionStorage.removeItem('auth-storage');
      },

      // Helper Implementations
      isMaster: () => get().member?.type === 'MASTER',
      isAdmin: () => get().member?.type === 'ADMIN',
      isScm: () => get().member?.type === 'SCM',
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
