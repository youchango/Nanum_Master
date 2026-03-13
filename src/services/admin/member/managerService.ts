import apiClient from '@/services/apiClient';

export interface Manager {
    seq: number;
    id: string; // 로그인 아이디
    name: string;
    email: string;
    type: 'MASTER' | 'SCM' | 'ADMIN';
    authGroupSeq: number;
    lastLoginDate: string;
    siteCd?: string;
    applyYn: 'Y' | 'N';
    managerCode?: string; // 식별 코드
    scmInfo?: any; // SCM 상세 정보 (추가)
    description?: string;
}

export interface CreateManagerRequest {
    id: string;
    password: string;
    name: string;
    email: string;
    type: string;
    authGroupSeq?: number;
    siteCd?: string;
    description?: string;
    scmInfo?: any; // SCM 상세 정보 (추가)
}

export const managerService = {
    getManagers: async (params?: any) => {
        const response = await apiClient.get('/admin/managers', { params });
        // ApiResponse<Map<String, Object>> 형태이므로 포장 풀기
        return response.data;
    },

    getManager: async (managerCode: string) => {
        const response = await apiClient.get(`/admin/managers/${managerCode}`);
        return response.data; // ApiResponse<ManagerInfo>
    },

    createManager: async (data: CreateManagerRequest) => {
        await apiClient.post('/admin/managers', data);
    },

    approveManager: async (managerCode: string) => {
        await apiClient.post(`/admin/managers/${managerCode}/approve`);
    },

    updateManager: async (managerCode: string, data: CreateManagerRequest) => {
        await apiClient.put(`/admin/managers/${managerCode}`, data);
    },

    deleteManager: async (managerCode: string) => {
        await apiClient.delete(`/admin/managers/${managerCode}`);
    },

    getMyProfile: async () => {
        const response = await apiClient.get('/admin/me');
        return response.data; // ApiResponse<ManagerInfo>
    },

    updateMyProfile: async (data: CreateManagerRequest) => {
        await apiClient.put('/admin/me', data);
    },

    getAuthGroups: async () => {
        const response = await apiClient.get('/admin/manager/auth-group');
        return response.data; // List<ManagerAuthGroupDTO.Info>
    }
};
