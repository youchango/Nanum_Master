import apiClient from '@/services/apiClient';
import type { SearchDTO } from '@/services/admin/common';
import type { PageResponse, ApiResponse } from '@/types/common';

export interface AdminCashReceiptDTO {
    receiptId: number;
    paymentId: number;
    orderName: string;
    orderNo: string;
    siteCd: string;
    ordererName: string;
    receiptType: string;
    identityNum: string;
    issueAmount: number;
    receiptStatus: string;
    issueDate: string;
}

export interface AdminCashReceiptDetailDTO extends AdminCashReceiptDTO {
    supplyValue: number;
    vat: number;
    receiptUrl: string;
}

export interface CashReceiptSearchDTO extends SearchDTO {
    status?: string;
    siteCd?: string;
}

export const getCashReceiptList = (params: CashReceiptSearchDTO) => {
    return apiClient.get<ApiResponse<PageResponse<AdminCashReceiptDTO>>>('/admin/payments/cash-receipts', { params });
};

export const getCashReceiptDetail = (receiptId: number) => {
    return apiClient.get<ApiResponse<AdminCashReceiptDetailDTO>>(`/admin/payments/cash-receipts/${receiptId}`);
};
