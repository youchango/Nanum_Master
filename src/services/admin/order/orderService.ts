import apiClient from '@/services/apiClient';
import type { ResponseDTO } from '@/types/common';

export type OrderStatus =
    | 'PAYMENT_WAIT'
    | 'PREPARING'
    | 'SHIPPING'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURN_REQUEST'
    | 'EXCHANGE_REQUEST';

export interface OrderListItem {
    orderId: number;
    orderNo: string;
    orderName: string;
    totalPrice: number;
    paymentPrice: number;
    status: OrderStatus;
    memberCode: string;
    receiverName: string;
    createdAt: string;
    memo?: string;
}

export interface OrderListResponse {
    orderList: OrderListItem[];
    totalCount: number;
}

export interface OrderDetailResponse {
    orderId: number;
    orderNo: string;
    orderName: string;
    status: OrderStatus;
    totalPrice: number;
    deliveryPrice: number;
    paymentPrice: number;
    memberCode: string;
    receiverName: string;
    receiverPhone: string;
    receiverAddress: string;
    receiverDetail: string;
    receiverZipcode: string;
    deliveryMemo: string;
    trackingNumber?: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
    memo?: string;
    items: OrderDetailItem[];
    payments: OrderPayment[];
    deliveries: OrderDelivery[];
}

export interface OrderPayment {
    paymentId: number;
    paymentPrice: number;
    paymentStatus: string;
    paymentMethod: string;
    depositorName?: string;
    paymentDate?: string;
}

export interface OrderDelivery {
    deliveryId: number;
    deliveryCorp?: string;
    trackingNumber?: string;
    status: string;
    shippedAt?: string;
    completedAt?: string;
}

export interface OrderDetailItem {
    orderDetailId: number;
    productId: number;
    productName: string;
    optionName?: string;
    quantity: number;
    pricePerUnit: number;
    totalPrice: number;
    reviewYn: boolean;
}

export interface OrderSearchDTO {
    page?: number;
    size?: number;
    recordSize?: number; // Backend support
    siteCd?: string;
    status?: OrderStatus;
    startDate?: string;
    endDate?: string;
    searchType?: string;
    searchKeyword?: string;
}

export interface UpdateStatusRequest {
    status: OrderStatus;
    trackingNumber?: string;
}

export interface DeliveryRegisterRequest {
    orderDetailId: number;
    deliveryCorp: string;
    trackingNumber: string;
}

export interface MemoUpdateRequest {
    memo: string;
}

export const orderService = {
    getList: (params: OrderSearchDTO) => {
        const searchParams = {
            ...params,
            recordSize: params.size || 20,
            searchKeyword: params.searchKeyword || ''
        };
        return apiClient.get<ResponseDTO<OrderListResponse>>('/admin/orders', { params: searchParams });
    },

    getDetail: (orderId: number) => {
        return apiClient.get<ResponseDTO<OrderDetailResponse>>(`/admin/orders/${orderId}`);
    },

    updateStatus: (orderId: number, data: UpdateStatusRequest) => {
        return apiClient.patch<ResponseDTO<string>>(`/admin/orders/${orderId}/status`, data);
    },

    confirmPayment: (orderId: number) => {
        return apiClient.post<ResponseDTO<string>>(`/admin/orders/${orderId}/confirm-payment`);
    },

    cancelOrder: (orderId: number) => {
        return apiClient.post<ResponseDTO<string>>(`/admin/orders/${orderId}/cancel`);
    },

    registerDelivery: (orderId: number, data: DeliveryRegisterRequest[]) => {
        return apiClient.post<ResponseDTO<string>>(`/admin/orders/${orderId}/delivery`, data);
    },

    completeDelivery: (orderId: number) => {
        return apiClient.post<ResponseDTO<string>>(`/admin/orders/${orderId}/complete-delivery`);
    },

    updateMemo: (orderId: number, data: MemoUpdateRequest) => {
        return apiClient.patch<ResponseDTO<string>>(`/admin/orders/${orderId}/memo`, data);
    }
};
