import apiClient from '@/services/apiClient';

export interface PopupSearchDTO {
    page?: number;
    size?: number;
    searchKeyword?: string;
    searchType?: string;
    searchStartDate?: string;
    searchEndDate?: string;
    searchUseYn?: string;
    siteCd?: string; // 사이트 코드 필터
}

export interface PopupDTO {
    id: number;          // 백엔드 PopupDTO.Response.id와 일치
    popupId?: number;    // 하위 호환용 (deprecated)
    siteCd?: string;
    title: string;
    contentImage?: string;
    contentHtml?: string;
    linkType?: string;
    linkUrl?: string;
    width: number;
    height: number;
    posX: number;
    posY: number;
    closeType: string;
    deviceType: string;
    startDatetime: string;
    endDatetime: string;
    useYn: string;
    imageUrl?: string;   // 백엔드 PopupDTO.Response.imageUrl (getFullUrl 적용된 전체 URL)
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
