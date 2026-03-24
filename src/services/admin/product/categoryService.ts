import apiClient from '@/services/apiClient';

export interface ProductCategory {
  categoryId: number;
  parentId: number | null;
  categoryName: string;
  depth: number;
  displayOrder: number;
  useYn: 'Y' | 'N';
  imageUrl?: string;
  imageFileId?: string;
  children: ProductCategory[];
}

export const getCategoryTree = async (): Promise<ProductCategory[]> => {
  const response = await apiClient.get('/admin/categories');
  return response.data.data;
};

export const createCategory = async (data: Partial<ProductCategory>): Promise<ProductCategory> => {
  const response = await apiClient.post('/admin/categories', data);
  return response.data.data;
};

export const updateCategory = async (id: number, data: Partial<ProductCategory>): Promise<ProductCategory> => {
  const response = await apiClient.put(`/admin/categories/${id}`, data);
  return response.data.data;
};

export const deleteCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/categories/${id}`);
};

export const toggleUseYn = async (id: number, useYn: 'Y' | 'N'): Promise<void> => {
  await apiClient.patch(`/admin/categories/${id}/use-yn`, null, {
    params: { useYn },
  });
};
