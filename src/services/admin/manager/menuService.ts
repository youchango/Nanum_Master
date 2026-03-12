import apiClient from '@/services/apiClient';

export interface MenuInfo {
  menuSeq: number;
  parentMenuSeq: number | null;
  menuName: string;
  menuUrl: string | null;
  displayYn: 'Y' | 'N';
  displayOrder: number;
  menuParameter: string;
  children: MenuInfo[];
}

export interface MenuCreateRequest {
  parentMenuSeq: number | null;
  menuName: string;
  menuUrl: string | null;
  displayYn: 'Y' | 'N';
  displayOrder: number;
  menuParameter: string;
}

export interface MenuUpdateRequest {
  menuSeq: number;
  parentMenuSeq: number | null;
  menuName: string;
  menuUrl: string | null;
  displayYn: 'Y' | 'N';
  displayOrder: number;
  menuParameter: string;
}

/**
 * 메뉴 목록 조회 (계층형)
 */
export const getMenus = async (): Promise<MenuInfo[]> => {
  const response = await apiClient.get('/admin/manager/menu');
  return response.data;
};

/**
 * 메뉴 생성
 */
export const createMenu = async (data: MenuCreateRequest): Promise<number> => {
  const response = await apiClient.post('/admin/manager/menu', data);
  return response.data;
};

/**
 * 메뉴 수정
 */
export const updateMenu = async (data: MenuUpdateRequest): Promise<void> => {
  await apiClient.put('/admin/manager/menu', data);
};

/**
 * 메뉴 삭제 (Soft Delete)
 */
export const deleteMenu = async (seq: number): Promise<void> => {
  await apiClient.delete(`/admin/manager/menu/${seq}`);
};
