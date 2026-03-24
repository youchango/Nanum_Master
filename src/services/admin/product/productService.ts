import apiClient from '@/services/apiClient';
import type { ResponseDTO } from '@/types/common';

// Types
export interface ProductSitePrice {
    siteCd?: string;
    viewYn: string;
    optionId: number | null;
    optionName1?: string;
    optionName2?: string;
    optionName3?: string;
    aPrice: number;
    bPrice: number;
    cPrice: number;
    pointRate: number;
    extraPrice: number;
    stockQuantity: number;
}

export interface OptionPriceUpdate {
    optionId: number;
}

export interface ProductSitePriceUpdateDTO {
    viewYn: string;
    aPrice: number;
    bPrice: number;
    cPrice: number;
    pointRate: number;
    dtoList: OptionPriceUpdate[];
}

export interface SitePriceReq {
    siteCd: string;
    aPrice: number;
    bPrice: number;
    cPrice: number;
    pointRate: number;
}

export interface ProductSiteBulkCreateDTO {
    sitePrices: SitePriceReq[];
}

export interface Product {
    id: number;
    categoryId: number | null;
    categoryName: string;
    categoryFullName?: string;
    name: string;
    brandName?: string;
    description?: string;
    supplyPrice: number; // 공급가
    mapPrice: number | null; // MAP 가
    retailPrice: number; // 소비자가
    suggestedPrice: number; // 권장판매가
    safetyStock?: number; // 적정재고
    stockQuantity?: number; // 단품 재고
    optionYn: string; // 옵션 사용 여부
    applyYn: string; // 적용여부
    status: 'SALE' | 'STOP' | 'SOLD_OUT';
    thumbnailUrl: string;
    viewCount: number;
    createdAt: string;
    updatedAt: string;
    deleteYn: string;
    sitePrices: ProductSitePrice[];
    options?: ProductOption[]; // 원본 옵션 데이터 배열

    // 신규 정책 필드
    reviewYn?: string;
    deliveryWay?: string;
    deliveryArea?: string;
    deliveryType?: string;
    bundleShippingYn?: string;
    deliveryPolicyType?: string;
    deliveryMinOrderFee?: number;
    outboundShipmentCode?: string;
    inboundShipmentCode?: string;
    deliveryFee?: number;
    returnFee?: number;
    exchangeFee?: number;
    deliveryIslandYn?: string;
    deliveryIslandFee?: number;
}

export interface ProductListResponse {
    productList: Product[];
    totalCount: number;
}

import type { Shipment } from '@/services/admin/product/shipmentService';

export interface ProductDetail extends Product {
    options: ProductOption[];
    images: ProductImage[];
    outboundShipment?: Shipment;
    inboundShipment?: Shipment;
}

export interface ProductOption {
    optionId?: number; // 비동기 수정을 위해 id 추가
    title1?: string;
    name1?: string;
    title2?: string;
    name2?: string;
    title3?: string;
    name3?: string;
    extraPrice: number;
    stockQuantity: number;
}

export interface ProductImage {
    fileId?: string;
    imageUrl: string;
    type: 'MAIN' | 'DETAIL';
    displayOrder: number;
}

export interface ProductSearchDTO {
    siteCd?: string;
    categoryId?: number;
    categoryIds?: number[];
    searchType?: string;
    searchKeyword?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    applyYn?: string; // 추가된 검색 조건
    page?: number;
    size?: number;
    recordSize?: number;
}

// API
export const getProducts = async (params: ProductSearchDTO) => {
    const backendParams = {
        ...params,
        recordSize: params.size || 10
    };
    const response = await apiClient.get<ResponseDTO<ProductListResponse>>('/admin/products', { params: backendParams });
    return response.data.data;
};

export const getProduct = async (id: number) => {
    const response = await apiClient.get<ResponseDTO<ProductDetail>>(`/admin/products/${id}`);
    return response.data.data;
};

export const createProduct = async (data: any) => {
    const response = await apiClient.post<ResponseDTO<number>>('/admin/products', data);
    return response.data.data;
};

export const updateProduct = async (id: number, data: any) => {
    const response = await apiClient.put<ResponseDTO<void>>(`/admin/products/${id}`, data);
    return response.data.data;
};

export const updateProductStatus = async (id: number, status: string) => {
    const response = await apiClient.patch<ResponseDTO<void>>(`/admin/products/${id}/status`, { status });
    return response.data.data;
};

export const deleteProduct = async (id: number, siteCd: string) => {
    const response = await apiClient.delete<ResponseDTO<void>>(`/admin/products/${id}`, { params: { siteCd } });
    return response.data.data;
};

export const deleteMasterProduct = async (id: number) => {
    const response = await apiClient.delete<ResponseDTO<void>>(`/admin/products/${id}/master`);
    return response.data.data;
};

// --- Product Option Async Management ---
export const createProductOption = async (productId: number, optionData: ProductOption) => {
    const response = await apiClient.post<ResponseDTO<void>>(`/admin/products/${productId}/options`, optionData);
    return response.data.data;
};

export const updateProductOption = async (productId: number, optionId: number, optionData: ProductOption) => {
    const response = await apiClient.put<ResponseDTO<void>>(`/admin/products/${productId}/options/${optionId}`, optionData);
    return response.data.data;
};

export const deleteProductOption = async (productId: number, optionId: number) => {
    const response = await apiClient.delete<ResponseDTO<void>>(`/admin/products/${productId}/options/${optionId}`);
    return response.data.data;
};

// --- Product Site Price Management ---
export const updateProductSitePrice = async (productId: number, siteCd: string, data: ProductSitePriceUpdateDTO) => {
    const response = await apiClient.put<ResponseDTO<void>>(`/admin/products/${productId}/sites/${siteCd}/price`, data);
    return response.data; // Includes message
};

export const createBulkProductSites = async (productId: number, data: ProductSiteBulkCreateDTO) => {
    const response = await apiClient.post<ResponseDTO<void>>(`/admin/products/${productId}/sites/bulk`, data);
    return response.data;
};
