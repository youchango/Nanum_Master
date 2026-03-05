import apiClient from '@/services/apiClient';

export interface ShopInfo {
    shopKey: number;
    siteCd: string;
    shopName: string;
}

export interface SitePolicyDTO {
    siteCd: string;
    termsOfUse: string;
    privacyPolicy: string;
    legalNotice: string;
    footerInfo: string;
}

export const siteService = {
    // [MASTER] 전체 사이트 목록 조회
    getAllSites: () => {
        return apiClient.get<ShopInfo[]>('/api/v1/admin/sites/');
    },

    // [ADMIN] 내 사이트 정책 조회 / [MASTER] 기본 정책 조회 (파라미터 없음)
    getMyPolicy: () => {
        return apiClient.get<SitePolicyDTO>('/api/v1/admin/sites/policy');
    },

    // [MASTER/ADMIN] 특정 사이트 정책 조회
    getPolicyBySiteCd: (siteCd: string) => {
        return apiClient.get<SitePolicyDTO>(`/api/v1/admin/sites/policy/${siteCd}`);
    },

    // [MASTER/ADMIN] 특정 사이트 정책 수정
    updatePolicy: (siteCd: string, data: SitePolicyDTO) => {
        return apiClient.put<void>(`/api/v1/admin/sites/policy/${siteCd}`, data);
    }
};
