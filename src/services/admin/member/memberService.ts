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
    memberType?: string; // U, B, V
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
    memberType?: string;  // U: 일반, B: 기업, V: 보훈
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

        // 매핑: 프론트(searchStatus) -> 백엔드(useYn)
        if (params.searchStatus) {
            // ACTIVE면 정상(useYn='Y'), WITHDRAW면 탈퇴(useYn='N') 
            // 백엔드 MemberRepositoryImpl 의 useYn 로직에 맞춤
            if (params.searchStatus === 'ACTIVE') searchParams.useYn = 'Y';
            else if (params.searchStatus === 'WITHDRAW') searchParams.useYn = 'N';
        }

        // 매핑: memberType 파라미터 일원화
        if (params.memberType && params.memberType !== 'ALL') {
            searchParams.memberType = params.memberType;
            searchParams.mbType = params.memberType; // mbType으로 받는 경우 대비
        } else if (params.searchRole && params.searchRole !== 'ALL') {
            const roleToType: Record<string, string> = {
                'ROLE_BIZ': 'B',
                'ROLE_VETERAN': 'V',
                'ROLE_USER': 'U'
            };
            const mappedType = roleToType[params.searchRole];
            if (mappedType) {
                searchParams.memberType = mappedType;
                searchParams.mbType = mappedType;
            }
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

    // 메모 업데이트
    updateMemo: (memberCode: string, memo: string) => {
        return apiClient.patch(`/admin/members/${memberCode}/memo`, { memo });
    },
};
