import apiClient from '@/services/apiClient';

export interface InquirySearchDTO {
    page?: number;
    size?: number;
    searchKeyword?: string;
    searchType?: string;
    searchStartDate?: string;
    searchEndDate?: string;
    searchStatus?: string; // WAITING, COMPLETE
}

export interface InquiryDTO {
    inquiryId: number;
    memberId: number;
    inquiryTypeCode?: number;
    typeCode?: { codeId: number; codeName: string }; // Lazy loaded relation
    title: string;
    content: string;
    answer?: string;
    inquiryStatus: string; // WAITING, COMPLETE
    writerName?: string;
    answererName?: string;
    createdAt: string;
    answeredAt?: string;
}

export const inquiryService = {
    getList: (params: InquirySearchDTO) => {
        return apiClient.get('/admin/inquiries', { params });
    },
    reply: (inquiryId: number, answer: string) => {
        return apiClient.post(`/admin/inquiries/${inquiryId}/answer`, { answer });
    }
};
