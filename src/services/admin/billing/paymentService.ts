import apiClient from '@/services/apiClient';
import type { SearchDTO } from '@/services/admin/common';

// --- Types ---
export interface PaymentDTO {
    paymentId: number;
    memberId: number;
    memberName: string;
    paymentAmount: number;
    usedPoint: number;
    paymentStatus: string; // PENDING, PAID, CANCELLED
    paymentMethod: string;
    paymentDate?: string;
    createdAt: string;
}

export interface PaymentSearchDTO extends SearchDTO {
    memberId?: number;
    memberName?: string; // Search by name
    startDate?: string;
    endDate?: string;
    paymentStatus?: string;
}

// --- API Functions ---
export const paymentService = {
    generateMonthlyBills: (yearMonth: string) => {
        return apiClient.post('/admin/billing/generate/monthly', null, {
            params: { yearMonth }
        });
    },

    getList: (params: PaymentSearchDTO) => {
        return apiClient.get('/admin/billing/payments', { params });
    }
};
