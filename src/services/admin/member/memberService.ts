import apiClient from '../../apiClient';

// 공통 SearchDTO
export interface MemberSearchDTO {
    page?: number;
    size?: number; // pagination size
    recordSize?: number; // legacy support
    keyword?: string;
    searchKeyword?: string; // legacy support
    searchType?: string; // name, loginId, phone
    searchRole?: string; // ROLE_USER, ROLE_BIZ, etc.
    searchStatus?: string; // ACTIVE, WITHDRAW
    searchStartDate?: string;
    searchEndDate?: string;
}

// MemberDTO
export interface MemberDTO {
    memberId?: number;
    memberCode?: string;
    memberLogin: string;
    memberName: string;
    role: string; // ROLE_MASTER, ROLE_ADMIN, ROLE_BIZ, ROLE_MANAGER, ROLE_USER
    mobilePhone?: string;
    email?: string;
    zipcode?: string;
    address?: string;
    addressDetail?: string;
    businessNumber?: string;
    password?: string;
    withdrawYn?: string; // Y: 탈퇴, N: 정상
    createdAt?: string;
    memo?: string;
    managerIds?: number[]; // 관리자 ID 목록 (B2B, Manager 등)
    businessLicenseImage?: string;
}

// API Functions
export const memberService = {
    // 리스트 조회
    getList: (params: MemberSearchDTO) => {
        // Map common params if needed or pass directly
        const searchParams = {
            ...params,
            recordSize: params.size || params.recordSize || 20, // ensure size logic
            searchKeyword: params.keyword || params.searchKeyword // ensure keyword logic
        };
        return apiClient.get('/admin/members', { params: searchParams });
    },

    // 상세 조회
    getDetail: (memberId: number) => {
        return apiClient.get(`/admin/members/${memberId}`);
    },

    // 등록
    create: (data: MemberDTO) => {
        return apiClient.post('/admin/members', data);
    },

    // 수정
    update: (memberId: number, data: MemberDTO) => {
        return apiClient.put(`/admin/members/${memberId}`, data);
    },

    // 삭제 (탈퇴 처리)
    delete: (memberId: number) => {
        return apiClient.delete(`/admin/members/${memberId}`);
    },

    // 관리자 매핑 정보 조회
    getManagers: (memberId: number) => {
        return apiClient.get<number[]>(`/admin/members/${memberId}/managers`);
    }
};
