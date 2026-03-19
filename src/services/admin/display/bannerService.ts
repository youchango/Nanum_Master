import apiClient from '@/services/apiClient';

export interface BannerSearchDTO {
    page?: number;
    size?: number;
    searchKeyword?: string;
    searchType?: string;
    searchStartDate?: string;
    searchEndDate?: string;
    searchUseYn?: string;
    siteCd?: string;
}

export interface BannerDTO {
    id: number;          // 백엔드 BannerDTO.Response.id와 일치
    bannerId?: number;   // 하위 호환용 (deprecated)
    title: string;
    siteCd?: string;
    bannerType?: string;
    type?: string;       // 백엔드 Response의 type 필드 (BannerType enum)
    linkType?: string;
    linkUrl?: string;
    useYn: string;
    sortOrder: number;
    deviceType: string;
    startDatetime: string;
    endDatetime: string;
    imageUrl?: string;
    imageFileName?: string;
    createdAt?: string;
}

export const bannerService = {
    getList: (params: BannerSearchDTO) => {
        return apiClient.get('/admin/banners', { params });
    },
    create: (formData: FormData) => {
        return apiClient.post('/admin/banners', formData);
    },
    update: (bannerId: number, formData: FormData) => {
        return apiClient.put(`/admin/banners/${bannerId}`, formData);
    },
    delete: (bannerId: number) => {
        return apiClient.delete(`/admin/banners/${bannerId}`);
    }
};
