import apiClient from '@/services/apiClient';

export interface CouponResponse {
  id: number;
  siteCd: string;
  name: string;
  discountType: 'FIXED' | 'RATE';
  discountValue: number;
  maxDiscount: number | null;
  minOrderPrice: number;
  validStartDate: string;
  validEndDate: string;
  targetMemberType: 'ALL' | 'U' | 'B' | 'V';
  targetProductId: number | null;
  issueLimit: number | null;
  memberIssueLimit: number;
  issueCount: number;
  createdAt: string;
}

export interface CouponSearchRequest {
  siteCd?: string;
  searchTargetMemberType?: string;
  searchKeyword?: string;
}

export interface CouponCreateRequest {
  siteCd?: string;
  name: string;
  discountType: 'FIXED' | 'RATE';
  discountValue: number;
  maxDiscount?: number;
  minOrderPrice: number;
  validStartDate: string;
  validEndDate: string;
  targetMemberType: 'ALL' | 'U' | 'B' | 'V';
  targetProductId?: number;
  issueLimit?: number;
  memberIssueLimit: number;
}

export interface CouponIssueRequest {
  memberCodes?: string[];
  bulkIssueByGrade: boolean;
}

const COUPON_API_URL = '/admin/coupons';

export const couponService = {
  getCoupons: async (params?: CouponSearchRequest): Promise<CouponResponse[]> => {
    const response = await apiClient.get(COUPON_API_URL, { params });
    return response.data.data;
  },

  createCoupon: async (data: CouponCreateRequest): Promise<void> => {
    await apiClient.post(COUPON_API_URL, data);
  },

  issueCoupon: async (couponId: number, data: CouponIssueRequest): Promise<void> => {
    await apiClient.post(`${COUPON_API_URL}/${couponId}/issue`, data);
  },
};
