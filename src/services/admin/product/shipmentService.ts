import apiClient from '@/services/apiClient';
import type { ResponseDTO } from '@/types/common';

export interface Shipment {
    id: number;
    managerCode: string;
    shipmentCode: string;
    shipmentType: 'IN' | 'OUT';
    shipmentName: string;
    zipcode: string;
    address: string;
    addressDetail: string;
    supplierName: string;
    phone: string;
    mobile?: string;
    shippingFee: number;
    returnFee: number; 
    exchangeFee: number;
    deliveryIslandYn: string;
    deliveryIslandFee: number;
    isDefault: string;
}

export interface ShipmentRequest extends Omit<Shipment, 'id' | 'managerCode'> {}

export const getShipments = async () => {
    const response = await apiClient.get<ResponseDTO<Shipment[]>>('/admin/shipments');
    return response.data.data;
};

export const getShipment = async (id: number) => {
    const response = await apiClient.get<ResponseDTO<Shipment>>(`/admin/shipments/${id}`);
    return response.data.data;
};

export const getDefaultShipment = async (type: 'IN' | 'OUT') => {
    const response = await apiClient.get<ResponseDTO<Shipment>>(`/admin/shipments/default/${type}`);
    return response.data.data;
};

export const createShipment = async (data: ShipmentRequest) => {
    const response = await apiClient.post<ResponseDTO<number>>('/admin/shipments', data);
    return response.data.data;
};

export const updateShipment = async (id: number, data: ShipmentRequest) => {
    const response = await apiClient.put<ResponseDTO<void>>(`/admin/shipments/${id}`, data);
    return response.data.data;
};

export const deleteShipment = async (id: number) => {
    const response = await apiClient.delete<ResponseDTO<void>>(`/admin/shipments/${id}`);
    return response.data.data;
};
