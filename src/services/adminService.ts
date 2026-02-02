import apiClient from './apiClient';
// --- Types ---
export interface SearchDTO {
    page?: number;
    size?: number;
    recordSize?: number;
    keyword?: string;
    searchKeyword?: string;
    searchType?: string;
    searchStartDate?: string;
    searchEndDate?: string;
    searchUseYn?: string;
    searchRole?: string;
    // Add other properties as needed
}

export interface ServiceRequest {
    serviceId: number;
    memberId: number;
    memberName: string;
    serviceType: string;
    serviceStatus: string; // REQUEST, PROCESS, COMPLETE
    requestDate: string;
    address: string;
    // ... other fields
}

export interface ServiceSendDTO {
    serviceId?: number;
    memberId: number;
    memberName?: string; // 조회용
    email?: string;
    phone?: string;
    mobilePhone: string;
    zipcode: string;
    buildingAddress: string;
    buildingAddressDetail: string;
    buildingType: string;
    buildingName?: string;
    buildingTypeName?: string; // 조회용
    serviceType: string;
    serviceTypeName?: string; // 조회용
    requestStatus?: string;
    remarks?: string;
}

export interface AssetMasterDTO {
    assetMasterId?: number;
    memberId: number;
    memberName?: string; // 조회용
    serviceId?: number;
    buildingType: string;
    buildingName?: string;
    buildingTypeName?: string; // 조회용
    zipcode: string;
    buildingAddress: string;
    buildingAddressDetail: string;
    // contractStartDate, contractEndDate removed
    assetDetails: AssetDetailDTO[];
}

export interface AssetDetailDTO {
    assetDetailId?: number;
    detailName?: string; // New field
    serviceTypeCode: number;
    serviceTypeName?: string;
    serviceCost: number;
    billingType?: string;
    personnelCount?: number;
    contractStartDate?: string; // New field
    contractEndDate?: string;   // New field
    serviceDays: { weekNumber: number; visitDay: string }[];
    memo?: string;
    visitTimeSlot?: string;
}

// --- API Functions ---

// 1. Service List
export const getServiceList = (params: SearchDTO) => {
    return apiClient.get('/admin/services', { params });
};

// 2. Service Detail
export const getServiceDetail = (serviceId: number) => {
    return apiClient.get(`/admin/services/${serviceId}`);
};

// 3. Update Service Status
export const updateServiceStatus = (serviceId: number, status: string) => {
    return apiClient.put(`/admin/services/${serviceId}/status`, null, {
        params: { status }
    });
};

// 3.1 Create Service
export const createService = (data: ServiceSendDTO) => {
    return apiClient.post('/admin/services', data);
};

// 3.2 Update Service
export const updateService = (serviceId: number, data: ServiceSendDTO) => {
    return apiClient.put(`/admin/services/${serviceId}`, data);
};

// 4. Get Contract Form Data (Initial data for Asset Creation)
export const getContractFormData = (serviceId?: number) => {
    return apiClient.get('/admin/services/contract-form-data', {
        params: { serviceId }
    });
};

// 5. Create Asset (Contract)
export const createAsset = (data: AssetMasterDTO) => {
    return apiClient.post('/admin/assets', data);
};

export const updateAsset = (assetId: number | undefined, data: AssetMasterDTO) => {
    return apiClient.put(`/admin/assets/${assetId}`, data);
};

export const getAssetDetail = (assetId: number) => {
    return apiClient.get(`/admin/assets/${assetId}`);
};

export const getAssetDetails = (masterId: number) => {
    return apiClient.get(`/admin/assets/${masterId}/details`);
};

// 5.1 Asset List (Implicit in Swagger as GET /assets ??? No, check spec)
// Assuming standard search
export const getAssetList = (params: SearchDTO) => {
    // Note: API Spec might differ, using generic admin assets endpoint
    return apiClient.get('/admin/assets', { params }); 
};

// 6. Facility

export interface FacilityDTO {
    facilityId?: number;
    facilityName: string;
    depth: number;
    upper?: number;
    assetMasterId: number;
    assetDetailId?: number;
    sortOrder?: number;
    inspectionYn: string; // Y, N
    upperName?: string;
    children?: FacilityDTO[]; // For Tree
}

export const getFacilityList = (assetId: number) => {
    return apiClient.get(`/admin/facility/list/${assetId}`);
};

export const addFacility = (data: FacilityDTO) => {
    return apiClient.post('/admin/facility/add', data);
};

export const updateFacility = (data: FacilityDTO) => {
    return apiClient.put('/admin/facility/update', data);
};

export const deleteFacility = (facilityId: number) => {
    return apiClient.delete(`/admin/facility/${facilityId}`);
};

// 7. Schedule
export interface ScheduleMasterDTO {
    scheduleMasterId: number;
    assetMasterId: number;
    assetDetailId: number;
    scheduleDate: string;
    visitStatus: string;         // 'PENDING' | 'COMPLETE'
    memberId?: number; // Added for UI display
    memberName?: string;
    address?: string;
    buildingName?: string;
    scheduleDetails?: ScheduleDetailDTO[];
}

export interface ScheduleDetailDTO {
    scheduleDetailId: number;
    detailName?: string; // 계약 상세 명칭
    serviceTypeCode: number;
    serviceTypeName?: string;
    workerId?: number;
    workerName?: string;
    startTime?: string;
    endTime?: string;
    status: string;
}

export interface AssignmentReportDTO {
    totalSchedules: number;
    assignedCount: number;
    unassignedCount: number;
    assignmentRate: number;
    workerAssignments: WorkerAssignment[];
    unassignedDetails: UnassignedDetail[];
}

export interface WorkerAssignment {
    memberId: number;
    memberName: string;
    assignedCount: number;
    assignedDates: string[];
}

export interface UnassignedDetail {
    date: string;
    customerName: string;
    buildingName: string;
    serviceType: string;
    detailName: string;
    reason: string;
}

export const generateSchedule = (yearMonth: string) => {
    return apiClient.post<any>('/admin/schedules/generate', null, {
        params: { yearMonth } // Format: YYYY-MM
    });
};

export const runAutoAssignment = (yearMonth: string) => {
    return apiClient.post<any>('/admin/schedules/assign-ai', null, {
        params: { yearMonth }
    });
};

export interface ScheduleSearchDTO extends SearchDTO {
    yearMonth?: string;
    workerId?: number;
    status?: string;
    unassignedOnly?: boolean;
    assetDetailId?: number;
}

export const getScheduleList = (params: ScheduleSearchDTO) => {
    return apiClient.get('/admin/schedules', { params });
};

// 월별 서비스 통계 조회
export const getMonthlyStatistics = (params: any) => {
    return apiClient.get('/admin/schedules/stats', { params });
};

export const assignWorker = (scheduleDetailId: number, memberId: number) => {
    return apiClient.post('/admin/schedules/assign', null, {
        params: { scheduleDetailId, memberId }
    });
};

export interface ScheduleUpdateRequest {
    scheduleDate?: string;
    scheduleDetails?: {
        scheduleDetailId: number;
        memberId: number;
    }[];
}

export const updateSchedule = (scheduleMasterId: number, data: ScheduleUpdateRequest) => {
    return apiClient.put(`/admin/schedules/${scheduleMasterId}`, data);
};

export const updateVisitStatus = (scheduleMasterId: number, status: string) => {
    return apiClient.post('/admin/schedules/status', null, {
        params: { scheduleMasterId, status }
    });
};

export const deleteSchedule = (scheduleMasterId: number) => {
    return apiClient.delete(`/admin/schedules/${scheduleMasterId}`);
};

// 8. Billing
export interface PaymentDTO {
    paymentId: number;
    memberId: number;
    memberName: string;
    paymentAmount: number;
    usedPoint: number;
    paymentStatus: string; // PENDING, PAID, CANCELLED
    paymentMethod: string;
    paymentDate?: string;
    createdAt: string;
}

export const generateMonthlyBills = (yearMonth: string) => {
    return apiClient.post('/admin/billing/generate/monthly', null, {
        params: { yearMonth }
    });
};

export interface PaymentSearchDTO extends SearchDTO {
    memberId?: number;
    memberName?: string; // Search by name
    startDate?: string;
    endDate?: string;
    paymentStatus?: string;
}

export const getPaymentList = (params: PaymentSearchDTO) => {
    return apiClient.get('/admin/billing/payments', { params });
};

// 9. Member
export interface MemberDTO {
    memberId?: number;
    memberLogin: string;
    memberName: string;
    role: string; // ROLE_MASTER, ROLE_ADMIN, ROLE_USER
    managerId?: number; // Optional manager ID (Legacy)
    managerIds?: number[]; // List of manager IDs (N:M Support)
    mobilePhone?: string;
    email?: string;
    zipcode?: string;
    address?: string;
    addressDetail?: string;
    businessNumber?: string;
    password?: string; // For creation
    createdAt?: string;
    memo?: string;
    businessLicenseImage?: string;
}

export const getMemberList = (params: SearchDTO) => {
    return apiClient.get('/admin/members', { params });
};

export const createMember = (data: MemberDTO) => {
    return apiClient.post('/admin/members', data);
};

export const getMemberDetail = (memberId: number) => {
    return apiClient.get(`/admin/members/${memberId}`);
};


export const updateMember = (memberId: number, data: MemberDTO) => {
    return apiClient.put(`/admin/members/${memberId}`, data);
};

export const deleteMember = (memberId: number) => {
    return apiClient.delete(`/admin/members/${memberId}`);
};

export const getMemberManagers = (memberId: number) => {
    return apiClient.get<number[]>(`/admin/members/${memberId}/managers`);
};

// Deprecated alias
export const createBizMember = createMember;

// 10. Inspection
export interface InspectionDTO {
    inspectionId: number;
    scheduleId: number;
    visitDate: string;
    memberName: string; // Deprecated or kept for compat
    customerName?: string; // New
    buildingName?: string; // New
    detailName?: string; // New - Asset Detail Name
    workerName: string;
    status: string; // PENDING, COMPLETE
    checkListResult?: string; // JSON or Text
    checklist?: any[]; // Array of checklist items
    consumables?: any[];
    notes?: string;
    verifyItems?: any[]; // Deprecated
    photoUrls?: string[]; // If any
}

// VerifyItemDTO removed

export const getInspectionList = (params: SearchDTO) => {
    return apiClient.get('/admin/inspections', { params });
};

// getVerifyItems removed
// toggleVerifyItem removed

export const updateInspectionStatus = (inspectionId: number, status: string) => {
    return apiClient.post(`/admin/inspections/${inspectionId}/status`, null, {
        params: { status }
    });
};

// 11. Content (Notice)
export interface ContentDTO {
    contentId: number;
    contentType: string; // NOTICE, FAQ, ETC
    subject: string;
    contentBody: string;
    createdAt: string;
    createdBy: string;
}

export const getContentList = (params: SearchDTO) => {
    return apiClient.get('/admin/contents', { params });
};

export const getContentDetail = (contentId: number) => {
    return apiClient.get(`/admin/contents/${contentId}`);
};

export const createContent = (data: Partial<ContentDTO>) => {
    return apiClient.post('/admin/contents', data);
};

export const updateContent = (contentId: number, data: Partial<ContentDTO>) => {
    return apiClient.put(`/admin/contents/${contentId}`, data);
};

export const deleteContent = (contentId: number) => {
    return apiClient.delete(`/admin/contents/${contentId}`);
};

// 12. Banner
export interface BannerDTO {
    bannerId: number;
    title: string;
    bannerType: string;
    linkType?: string;
    linkUrl?: string; // or linkType
    useYn: string;
    sortOrder: number;
    deviceType: string;
    startDatetime: string;
    endDatetime: string;
    imageUrl?: string; // (deprecated)
    imageFileName?: string; // from backend (stored filename)
    createdAt?: string;
}

export const getBannerList = (params: SearchDTO) => {
    return apiClient.get('/admin/banners', { params });
};

export const createBanner = (formData: FormData) => {
    return apiClient.post('/admin/banners', formData);
};

export const updateBanner = (bannerId: number, formData: FormData) => {
    return apiClient.put(`/admin/banners/${bannerId}`, formData);
};

export const deleteBanner = (bannerId: number) => {
    return apiClient.delete(`/admin/banners/${bannerId}`);
};

// 13. Inquiry (Support)
export interface InquiryDTO {
    inquiryId: number;
    memberId: number;
    inquiryTypeCode?: number;
    typeCode?: { codeId: number; codeName: string }; // Lazy loaded relation
    title: string;
    content: string;
    answer?: string;
    inquiryStatus: string; // WAITING, COMPLETE
    writerName?: string;
    answererName?: string;
    createdAt: string;
    answeredAt?: string;
}

export const getInquiryList = (params: SearchDTO) => {
    return apiClient.get('/admin/inquiries', { params });
};

export const replyInquiry = (inquiryId: number, answer: string) => {
    return apiClient.post(`/admin/inquiries/${inquiryId}/answer`, { answer });
};

// 14. Code (System)
export interface CodeDTO {
    codeId: string; // e.g. 'ROOT', 'BANK_TYPE'
    codeName: string;
    upperCodeId?: string;
    sortOrder: number;
    defaultYn?: string;
    useYn: string;
}

export const getCodeList = (params: SearchDTO) => {
    return apiClient.get('/admin/codes', { params });
};

export const createCode = (data: CodeDTO) => {
    return apiClient.post('/admin/codes', data);
};

export const updateCode = (codeId: string, data: CodeDTO) => {
    return apiClient.put(`/admin/codes/${codeId}`, data);
};

export const deleteCode = (codeId: string) => {
    return apiClient.delete(`/admin/codes/${codeId}`);
};

// 14.1 Get Codes by Type
// 15. Popup (Display)
export interface PopupDTO {
    popupId: number;
    title: string;
    contentImage?: string;
    contentHtml?: string;
    linkType: string;
    linkUrl?: string;
    width: number;
    height: number;
    posX: number;
    posY: number;
    closeType: string; // NEVER, DAY, ONCE
    deviceType: string; // ALL, PC, MOBILE
    startDatetime: string;
    endDatetime: string;
    useYn: string;
    creatorName?: string;
}

export const getPopupList = (params: SearchDTO) => {
    return apiClient.get('/admin/popups', { params });
};

export const getPopupDetail = (id: number) => {
    return apiClient.get(`/admin/popups/${id}`);
};

export const createPopup = (formData: FormData) => {
    return apiClient.post('/admin/popups', formData);
};

export const updatePopup = (id: number, formData: FormData) => {
    return apiClient.put(`/admin/popups/${id}`, formData);
};

export const deletePopup = (id: number) => {
    return apiClient.delete(`/admin/popups/${id}`);
};

export const getCodesByType = (codeType: string) => {
    return apiClient.get(`/admin/codes/api/types/${codeType}`);
};

// --- Terms/Basic Management ---
export interface BasicDTO {
    basicId?: number;
    type: string;
    content: string;
    updatedAt?: string;
    updatedBy?: number;
}

export const getBasic = (type: string) => {
    return apiClient.get(`/admin/basics/${type}`);
};

export const saveBasic = (data: BasicDTO) => {
    return apiClient.post('/admin/basics', data);
};

// 16. Facility Consumable Mapping
export interface FacilityConsumableMappingDTO {
    facilityId: number;
    facilityName: string;
    upper?: number;
    depth?: number;
    upperName?: string;
    assetDetailId: number;
    consumableIds: number[];
}

export const getFacilityConsumableMappings = (assetMasterId: number) => {
    return apiClient.get(`/admin/facility-consumables/asset/${assetMasterId}`);
};

export const saveFacilityConsumableMappings = (data: FacilityConsumableMappingDTO[]) => {
    return apiClient.post('/admin/facility-consumables/batch', data);
};






