import apiClient from '@/services/apiClient';
import type { SearchDTO } from '@/services/admin/common';
import type { PageResponse, ApiResponse } from '@/types/common';

export interface AdminTaxInvoiceDTO {
    invoiceId: number;
    paymentId: number;
    orderName: string;
    orderNo: string;
    siteCd: string;
    ordererName: string;
    companyName: string;
    businessRegNum: string;
    issueAmount: number;
    invoiceStatus: string;
    issueDate: string;
}

export interface AdminTaxInvoiceDetailDTO extends AdminTaxInvoiceDTO {
    ceoName: string;
    businessType: string;
    businessClass: string;
    companyAddress: string;
    email: string;
    supplyValue: number;
    vat: number;
    invoiceUrl: string;
}

export interface TaxInvoiceSearchDTO extends SearchDTO {
    status?: string;
    siteCd?: string;
}

export const getTaxInvoiceList = (params: TaxInvoiceSearchDTO) => {
    return apiClient.get<ApiResponse<PageResponse<AdminTaxInvoiceDTO>>>('/admin/payments/tax-invoices', { params });
};

export const getTaxInvoiceDetail = (invoiceId: number) => {
    return apiClient.get<ApiResponse<AdminTaxInvoiceDetailDTO>>(`/admin/payments/tax-invoices/${invoiceId}`);
};
