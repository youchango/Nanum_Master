import apiClient from '@/services/apiClient';

export interface ContentSearchDTO {
    page?: number;
    size?: number;
    keyword?: string;
    type?: string;
    siteCd?: string; // 사이트 코드 필터 추가
    searchStartDate?: string;
    searchEndDate?: string;
}

export interface ContentDTO {
    contentId: number;
    contentType: string; // NOTICE, FAQ, ETC
    subject: string;
    contentBody: string;
    createdAt: string;
    createdBy: string;
}

export const contentService = {
    getList: (params: ContentSearchDTO) => {
        return apiClient.get('/admin/contents', { params });
    },
    getDetail: (contentId: number) => {
        return apiClient.get(`/admin/contents/${contentId}`);
    },
    create: (data: Partial<ContentDTO>) => {
        return apiClient.post('/admin/contents', data);
    },
    update: (contentId: number, data: Partial<ContentDTO>) => {
        return apiClient.put(`/admin/contents/${contentId}`, data);
    },
    delete: (contentId: number) => {
        return apiClient.delete(`/admin/contents/${contentId}`);
    }
};
