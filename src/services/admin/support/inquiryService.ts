import apiClient from '@/services/apiClient';

export interface InquirySearchDTO {
    page?: number;
    size?: number;
    keyword?: string;
    searchType?: string;
    startDate?: string;
    endDate?: string;
    status?: string; // WAIT, COMPLETE (백엔드 Enum 명칭 확인 가이드: WAIT이 맞음)
    siteCd?: string;
}

export interface InquiryDTO {
    id: number;
    type: string;
    typeDesc: string;
    productId?: number;
    orderNo?: string;
    title: string;
    content: string;
    answer?: string;
    status: string; // WAIT, COMPLETE
    statusDesc: string;
    writerCode: string;
    writerName: string;
    productName?: string;
    orderName?: string;
    isSecret: string;
    siteCd: string;
    createdAt: string;
    answeredAt?: string;
    answererCode?: string;
}

export const inquiryService = {
    getList: (params: InquirySearchDTO) => {
        return apiClient.get('/admin/inquiries', { params });
    },
    reply: (id: number, answer: string) => {
        return apiClient.post(`/admin/inquiries/${id}/reply`, { answer });
    }
};
