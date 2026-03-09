import apiClient from '@/services/apiClient';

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
    applyYn?: string;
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
    applyYn?: string;    // Y: 승인, N: 미승인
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
        const searchParams: any = {
            ...params,
            recordSize: params.size || params.recordSize || 20, // ensure size logic
            searchKeyword: params.keyword || params.searchKeyword // ensure keyword logic
        };

        // 매핑: 프론트(searchRole, searchStatus) -> 백엔드(memberType, useYn, applyYn 호환 등)
        if (params.searchRole) {
            if (params.searchRole === 'ROLE_BIZ') searchParams.memberType = 'B';
            else if (params.searchRole === 'ROLE_VETERAN') searchParams.memberType = 'V';
            else if (params.searchRole === 'ROLE_USER') searchParams.memberType = 'U';
            // ROLE_MANAGER, ROLE_ADMIN 은 memberType이 딱히 없거나 로직상 처리 필요 (여기선 위 3가지만 B/V/U 매핑)
        }

        if (params.searchStatus) {
            // searchStatus가 ACTIVE면 정상(useYn='Y' 혹은 withdrawYn='N'), WITHDRAW면 탈퇴(useYn='N' 혹은 withdrawYn='Y') 
            // 백엔드가 useYn를 쓸 수도 있고 withdrawYn을 쓸수도 있으므로 둘 다 던지거나 백엔드 측 코딩에 맞춤
            // 여기선 백엔드 쿼리가 useYn을 기준으로 하도록 맞춘 상태이므로 useYn으로 파라미터 변경
            if (params.searchStatus === 'ACTIVE') searchParams.withdrawYn = 'N';
            else if (params.searchStatus === 'WITHDRAW') searchParams.withdrawYn = 'Y';
        }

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

    // 승인 상태 업데이트
    updateApplyYn: (memberCode: string, applyYn: string) => {
        return apiClient.patch(`/admin/members/${memberCode}/apply-yn`, null, {
            params: { applyYn }
        });
    },

    // 관리자 매핑 정보 조회 (추후 필요한 경우 엔드포인트 유지)
    getManagers: (memberCode: string) => {
        return apiClient.get<number[]>(`/admin/members/${memberCode}/managers`);
    }
};
