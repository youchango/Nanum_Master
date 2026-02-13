import apiClient from '../../apiClient';

export interface Manager {
    seq: number;
    id: string;
    name: string;
    email: string;
    type: 'MASTER' | 'SCM' | 'ADMIN';
    authGroupSeq: number;
    lastLoginDate: string;
    siteCd?: string;
    applyYn: 'Y' | 'N';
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
}

export const managerService = {
    getManagers: async (applyYn?: string) => {
        const params = applyYn ? { applyYn } : {};
        const response = await apiClient.get<Manager[]>('/admin/managers', { params });
        return response.data;
    },

    createManager: async (data: CreateManagerRequest) => {
        await apiClient.post('/admin/managers', data);
    },

    approveManager: async (id: number) => {
        await apiClient.post(`/admin/managers/${id}/approve`);
    },
};
