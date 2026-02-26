import apiClient from '@/services/apiClient';

export interface PopupSearchDTO {
    page?: number;
    size?: number;
    searchKeyword?: string;
    searchType?: string;
    searchStartDate?: string;
    searchEndDate?: string;
    searchUseYn?: string;
}

export interface PopupDTO {
    popupId: number;
    title: string;
    contentImage?: string;
    contentHtml?: string;
    linkType: string;
    linkUrl?: string;
    width: number;
    height: number;
    posX: number;
    posY: number;
    closeType: string; // NEVER, DAY, ONCE
    deviceType: string; // ALL, PC, MOBILE
    startDatetime: string;
    endDatetime: string;
    useYn: string;
    creatorName?: string;
}

export const popupService = {
    getList: (params: PopupSearchDTO) => {
        return apiClient.get('/admin/popups', { params });
    },
    getDetail: (id: number) => {
        return apiClient.get(`/admin/popups/${id}`);
    },
    create: (formData: FormData) => {
        return apiClient.post('/admin/popups', formData);
    },
    update: (id: number, formData: FormData) => {
        return apiClient.put(`/admin/popups/${id}`, formData);
    },
    delete: (id: number) => {
        return apiClient.delete(`/admin/popups/${id}`);
    }
};
