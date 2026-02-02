import apiClient from './apiClient';

export interface Consumable {
  consumableId?: number;
  consumableCode: string;
  consumableName: string;
  unit: string;
  useYn: string;
  isDefault: string;
  createdAt?: string;
}

/**
 * 소모품 목록 조회
 */
export const getConsumables = async () => {
  const response = await apiClient.get('/admin/consumables');
  return response.data;
};

/**
 * 소모품 생성
 */
export const createConsumable = async (data: Consumable) => {
  const response = await apiClient.post('/admin/consumables', data);
  return response.data;
};

/**
 * 소모품 수정
 */
export const updateConsumable = async (id: number, data: Consumable) => {
  const response = await apiClient.put(`/admin/consumables/${id}`, data);
  return response.data;
};

/**
 * 소모품 삭제
 */
export const deleteConsumable = async (id: number) => {
  const response = await apiClient.delete(`/admin/consumables/${id}`);
  return response.data;
};
