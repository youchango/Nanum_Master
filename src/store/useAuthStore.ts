import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface MemberInfo {
  loginId: string;        // 백엔드: member.getMemberId() -> loginId
  memberName: string;     // 백엔드: member.getMemberName()
  role: string;           // 백엔드: member.getRole().name() -> "ROLE_MASTER", "ROLE_BIZ", "ROLE_USER"
}

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  member: MemberInfo | null;
  login: (token: string, member: MemberInfo) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      accessToken: null,
      member: null,

      login: (token, member) => {
        // localStorage.setItem('accessToken', token); // Removed
        set({ isAuthenticated: true, accessToken: token, member });
      },

      logout: () => {
        // localStorage.removeItem('accessToken'); // Removed
        set({ isAuthenticated: false, accessToken: null, member: null });
      },
    }),
    {
      name: 'auth-storage', // sessionStorage에 저장 (또는 localStorage)
      storage: createJSONStorage(() => sessionStorage), // 보안상 세션 스토리지 선호
    }
  )
);
