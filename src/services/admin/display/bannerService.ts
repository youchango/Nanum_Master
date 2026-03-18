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
    bannerId: number;
    title: string;
    siteCd?: string;
    bannerType: string;
    linkType?: string;
    linkUrl?: string; // or linkType
    useYn: string;
    sortOrder: number;
    deviceType: string;
    startDatetime: string;
    endDatetime: string;
    imageUrl?: string; // (deprecated)
    imageFileName?: string; // from backend (stored filename)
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
