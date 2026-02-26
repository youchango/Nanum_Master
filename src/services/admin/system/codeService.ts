import apiClient from '@/services/apiClient';
import type { SearchDTO } from '@/services/admin/common';

// --- Types ---
export interface CodeDTO {
    codeId: string; // e.g. 'ROOT', 'BANK_TYPE'
    codeName: string;
    upperCodeId?: string;
    sortOrder: number;
    defaultYn?: string;
    useYn: string;
}

// --- API Functions ---
export const codeService = {
    getList: (params: SearchDTO) => {
        return apiClient.get('/admin/codes', { params });
    },

    create: (data: CodeDTO) => {
        return apiClient.post('/admin/codes', data);
    },

    update: (codeId: string, data: CodeDTO) => {
        return apiClient.put(`/admin/codes/${codeId}`, data);
    },

    delete: (codeId: string) => {
        return apiClient.delete(`/admin/codes/${codeId}`);
    },

    getCodesByType: (codeType: string) => {
        return apiClient.get(`/admin/codes/api/types/${codeType}`);
    }
};

export const getCodesByType = codeService.getCodesByType;
