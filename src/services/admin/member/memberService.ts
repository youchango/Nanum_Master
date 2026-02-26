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
    id?: number;          // DB PK
    memberCode?: string;  // 회원 고유 식별 코드
    memberId: string;     // 로그인 아이디
    memberName: string;
    role: string;         // ROLE_USER, ROLE_BIZ, ROLE_VETERAN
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

    // 상세 조회 (memberCode 사용)
    getDetail: (memberCode: string) => {
        return apiClient.get(`/admin/members/${memberCode}`);
    },

    // 등록
    create: (data: MemberDTO) => {
        return apiClient.post('/admin/members', data);
    },

    // 수정 (memberCode 사용)
    update: (memberCode: string, data: MemberDTO) => {
        return apiClient.put(`/admin/members/${memberCode}`, data);
    },

    // 삭제 (탈퇴 처리) (memberCode 사용)
    delete: (memberCode: string) => {
        return apiClient.delete(`/admin/members/${memberCode}`);
    },

    // 관리자 매핑 정보 조회 (추후 필요한 경우 엔드포인트 유지)
    getManagers: (memberCode: string) => {
        return apiClient.get<number[]>(`/admin/members/${memberCode}/managers`);
    }
};
