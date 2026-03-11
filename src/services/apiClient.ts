import axios, { type AxiosInstance } from 'axios';
import { message } from 'antd'; // Antd v5+ message API
import { useAuthStore } from '@/store/useAuthStore';

// Antd 정적 호출 경고 무시용 설정 (apiClient 밖에서 실행되므로 강제로 DOM 노출 허용)
message.config({
  maxCount: 3,
});

// 환경 변수에서 기본 URL 가져오기 (없으면 로컬호스트)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

// Request Interceptor: Removed for Cookie-Based Auth

// Response Interceptor: 401 처리 등
// Response Interceptor: 401 처리 등
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Refresh Token 갱신 요청 자체가 실패한 경우, 즉시 에러 반환 (무한루프/Deadlock 방지)
    if (originalRequest.url === '/admin/auth/refresh') {
      return Promise.reject(error);
    }

    // 401 Unauthorized 또는 403 Forbidden 처리 (토큰 만료 등)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      if (!originalRequest._retry) {
        if (isRefreshing) {
          return new Promise(function (resolve, reject) {
            failedQueue.push({ resolve, reject });
          })
            .then(() => {
              // Cookie-based: No need to inject token into header
              return apiClient(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Refresh Token으로 토큰 갱신 시도
          // Master app needs withCredentials: true (added separately)
          const { data } = await apiClient.post('/admin/auth/refresh');

          // New tokens are in cookies (Set-Cookie) and body
          const newAccessToken = data.accessToken;

          processQueue(null, newAccessToken);

          return apiClient(originalRequest);

        } catch (err) {
          processQueue(err, null);

          console.error('Refresh Failed - Logout Triggered', err);
          useAuthStore.getState().logout(); // 상태 초기화 및 스토리지 비우기 즉시 실행

          if (window.location.pathname !== '/admin/login' && window.location.pathname !== '/login') {
            message.error('세션이 만료되거나 인증 권한이 없습니다. 다시 로그인 해주세요.');
            window.location.href = '/login';
          }
          return Promise.reject(err);
        } finally {
          isRefreshing = false;
        }
      } else {
        // 이미 재발급을 시도했는데 또 401/403이 나온 경우 (권한이 정말로 없거나 토큰 쿠키 실패)
        useAuthStore.getState().logout();
        if (window.location.pathname !== '/admin/login' && window.location.pathname !== '/login') {
          message.error('세션이 만료되었습니다. 다시 로그인해주세요.');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }

    // Global Error Handling
    if (error.response && error.response.data) {
      const msg = error.response.data.message || error.response.data.error?.message;
      if (msg) {
        message.error(msg); // Show toast
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
