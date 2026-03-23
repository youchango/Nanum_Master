import apiClient from '@/services/apiClient';
import type { SearchDTO } from '@/services/admin/common';
import type { PageResponse, ApiResponse } from '@/types/common';

export interface AdminPaymentDTO {
    paymentId: number;
    orderNo: string;
    orderName: string;
    ordererName: string;
    paymentPrice: number;
    paymentMethod: string;
    paymentStatus: string;
    paymentDate: string;
    siteCd: string;
}

export interface AdminPaymentDetailDTO {
    paymentId: number;
    orderNo: string;
    orderName: string;
    ordererName: string;
    totalPrice: number;
    discountPrice: number;
    usedPoint: number;
    usedCoupon: number;
    deliveryPrice: number;
    paymentPrice: number;
    paymentStatus: string;
    paymentMethod: string;
    paymentDate: string;
    bankName: string;
    bankAccountNum: string;
    depositorName: string;
    cancelTotalPrice: number;
    cancelPointPrice: number;
    cancelCouponPrice: number;
    siteCd: string;
}

export interface PaymentSearchDTO extends SearchDTO {
    status?: string;
    siteCd?: string;
}

export const getPaymentList = (params: PaymentSearchDTO) => {
    return apiClient.get<ApiResponse<PageResponse<AdminPaymentDTO>>>('/admin/payments', { params });
};

export const getPaymentDetail = (paymentId: number) => {
    return apiClient.get<ApiResponse<AdminPaymentDetailDTO>>(`/admin/payments/${paymentId}`);
};
