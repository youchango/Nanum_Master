import apiClient from '../../apiClient';
import type { PageResponse, ResponseDTO } from '../../../types/common';

// Types
export interface Product {
    id: number;
    categoryId: number;
    categoryName: string;
    name: string;
    price: number;
    salePrice: number;
    status: 'SALE' | 'STOP' | 'SOLD_OUT';
    thumbnailUrl: string;
    viewCount: number;
    createdAt: string;
    updatedAt: string;
    deleteYn: string;
}

export interface ProductDetail extends Omit<Product, 'categoryId' | 'categoryName'> {
    options: ProductOption[];
    images: ProductImage[];
}

export interface ProductOption {
    name: string;
    extraPrice: number;
    stockQuantity: number;
}

export interface ProductImage {
    imageUrl: string;
    type: 'MAIN' | 'DETAIL';
    displayOrder: number;
}

export interface ProductSearchDTO {
    categoryId?: number;
    searchType?: string;
    searchKeyword?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
}

// API
export const getProducts = async (params: ProductSearchDTO) => {
    const response = await apiClient.get<ResponseDTO<PageResponse<Product>>>('/admin/products', { params });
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

export const deleteProduct = async (id: number) => {
    const response = await apiClient.delete<ResponseDTO<void>>(`/admin/products/${id}`);
    return response.data.data;
};
