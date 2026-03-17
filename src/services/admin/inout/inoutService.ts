import apiClient from '../../apiClient';

export interface InoutSearchDTO {
  page: number;
  pageSize: number;
  ioType?: string;
  searchType?: string;
  searchKeyword?: string;
  productId?: number;
  optionId?: number;
}

export interface InoutProductResponse {
  productId: number;
  productName: string;
  brandName: string;
  stockQuantity: number;
  realStock: number;
  status: string;
  safetyStock: number;
  optionYn: string;
  options?: InoutProductResponse.OptionResponse[];
}

export namespace InoutProductResponse {
  export interface OptionResponse {
    optionId: number;
    productId: number;
    name1: string;
    name2: string;
    name3: string;
    stockQuantity: number;
    realStock: number;
    safetyStock: number;
  }
}

export interface InoutDetailResponse {
  rowNum: number;
  ioCode: string;
  no: number;
  displayIoCode: string;
  ioType: string;
  ioCategory: string;
  supplierName: string;
  productName: string;
  optionName: string;
  brandName: string;
  qty: number;
  realQty: number;
  productId: number;
  optionId?: number;
  memo: string;
  inIoCode: string;
  inNo: number;
  displayInIoCode: string;
  createdAt: string;
}

export interface InoutStatusResponse {
  rowNum: number;
  ioCode: string;
  ioType: string;
  ioCategory: string;
  brandName: string;
  productName: string;
  supplierName: string;
  createdAt: string;
}

export interface InboundRequest {
  ioCategory: string;
  managerCode: string;
  items: InboundItem[];
}

export interface InboundItem {
  productId: number;
  productName: string;
  optionId?: number;
  optionName?: string;
  brandName: string;
  qty: number;
  memo?: string;
}

export interface OutboundRequest {
  ioCategory: string;
  managerCode: string;
  items: OutboundItem[];
}

export interface OutboundItem {
  inIoCode: string;
  inNo: number;
  productId: number;
  productName: string;
  optionId?: number;
  optionName?: string;
  brandName: string;
  qty: number;
  memo?: string;
}

const inoutService = {
  /**
   * 입고 목록 조회
   */
  getInboundList: async (params: InoutSearchDTO) => {
    const response = await apiClient.get('/admin/inout/inbound', { params });
    return response.data.data;
  },

  /**
   * 출고 목록 조회
   */
  getOutboundList: async (params: InoutSearchDTO) => {
    const response = await apiClient.get('/admin/inout/outbound', { params });
    return response.data.data;
  },

  /**
   * 입출고 현황 조회
   */
  getInoutStatus: async (params: InoutSearchDTO) => {
    const response = await apiClient.get('/admin/inout/status', { params });
    return response.data.data;
  },

  /**
   * 입고 등록
   */
  registerInbound: async (data: InboundRequest) => {
    const response = await apiClient.post('/admin/inout/inbound', data);
    return response.data.data;
  },

  /**
   * 출고 등록
   */
  registerOutbound: async (data: OutboundRequest) => {
    const response = await apiClient.post('/admin/inout/outbound', data);
    return response.data.data;
  },

  /**
   * 입출고 상세 조회 (Modal)
   */
  getInoutDetails: async (ioCode: string) => {
    const response = await apiClient.get(`/admin/inout/status/${ioCode}`);
    return response.data.data;
  },

  /**
   * 출고용 가용 입고 내역 검색
   */
  getAvailableInbound: async (params: InoutSearchDTO) => {
    const response = await apiClient.get('/admin/inout/inbound/available', { params });
    return response.data.data;
  },

  /**
   * 입출고용 상품 검색 (실재고 포함)
   */
  searchProducts: async (params: InoutSearchDTO) => {
    const response = await apiClient.get('/admin/inout/products', { params });
    return response.data.data;
  },
};

export default inoutService;
