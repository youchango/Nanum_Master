export interface DashboardDTO {
    recentOrders: OrderSummary[];
    recentClaims: ClaimSummary[];
    recentPayments: PaymentSummary[];
    recentPoints: PointSummary[];
    recentInquiries: InquirySummary[];
    recentDeliveries: DeliverySummary[];
}

export interface OrderSummary {
    orderNo: string;
    productName: string;
    ordererName: string;
    orderStatus: string;
    orderDate: string[]; // LocalDateTime array or string depending on serialization
}

export interface ClaimSummary {
    claimId: number;
    reason: string;
    status: string;
    requestDate: string[];
}

export interface PaymentSummary {
    paymentNo: string;
    paymentMethod: string;
    finalPayPrice: number;
    paymentDate: string[];
}

export interface PointSummary {
    memberCode: string;
    point: number;
    type: string;
    processDate: string[];
}

export interface InquirySummary {
    inquiryId: number;
    title: string;
    writerName: string;
    answerYn: string;
    regDate: string[];
}

export interface DeliverySummary {
    trackingNo: string;
    status: string;
    courier: string;
    deliveryDate: string[];
}
