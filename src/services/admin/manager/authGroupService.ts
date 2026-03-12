import apiClient from '@/services/apiClient';

export interface AuthGroup {
  authGroupSeq: number;
  authGroupName: string;
  useYn: 'Y' | 'N';
  createdAt: string;
}

export interface AuthGroupCreateRequest {
  authGroupName: string;
  useYn: 'Y' | 'N';
}

export interface AuthGroupUpdateRequest {
  authGroupSeq: number;
  authGroupName: string;
  useYn: 'Y' | 'N';
}

/**
 * 권한 그룹 목록 조회
 */
export const getAuthGroups = async (): Promise<AuthGroup[]> => {
  const response = await apiClient.get('/admin/manager/auth-group');
  return response.data;
};

/**
 * 권한 그룹 생성
 */
export const createAuthGroup = async (data: AuthGroupCreateRequest): Promise<number> => {
  const response = await apiClient.post('/admin/manager/auth-group', data);
  return response.data;
};

/**
 * 권한 그룹 수정
 */
export const updateAuthGroup = async (data: AuthGroupUpdateRequest): Promise<void> => {
  await apiClient.put('/admin/manager/auth-group', data);
};

/**
 * 권한 그룹 삭제
 */
export const deleteAuthGroup = async (seq: number): Promise<void> => {
  await apiClient.delete(`/admin/manager/auth-group/${seq}`);
};

/**
 * 권한 그룹별 할당 메뉴 SEQ 목록 조회
 */
export const getAssignedMenuSeqs = async (seq: number): Promise<number[]> => {
  const response = await apiClient.get(`/admin/manager/auth-group/${seq}/menus`);
  return response.data;
};

/**
 * 권한 그룹별 메뉴 할당 수정
 */
export const updateAuthGroupMenus = async (seq: number, menuSeqs: number[]): Promise<void> => {
  await apiClient.put(`/admin/manager/auth-group/${seq}/menus`, menuSeqs);
};
