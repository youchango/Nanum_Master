import React from 'react';
import { Modal, Descriptions, Tag, Spin, Alert, Divider } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { getPaymentDetail } from '@/services/admin/payment/paymentService';
import dayjs from 'dayjs';

interface PaymentDetailModalProps {
    visible: boolean;
    onClose: () => void;
    paymentId: number | null;
}

const PaymentDetailModal: React.FC<PaymentDetailModalProps> = ({ visible, onClose, paymentId }) => {
    const { data: response, isLoading, isError } = useQuery({
        queryKey: ['paymentDetail', paymentId],
        queryFn: () => getPaymentDetail(paymentId!),
        enabled: !!paymentId && visible,
    });

    const detail = response?.data?.data;

    const renderStatus = (status?: string) => {
        if (!status) return '-';
        if (status === 'PAID') return <Tag color="green">결제완료</Tag>;
        if (status === 'PENDING') return <Tag color="orange">결제대기</Tag>;
        if (status === 'CANCELLED') return <Tag color="red">결제취소</Tag>;
        return <Tag>{status}</Tag>;
    };

    return (
        <Modal
            title="결제 상세 정보"
            open={visible}
            onCancel={onClose}
            footer={null}
            width={700}
        >
            {isLoading ? (
                <div style={{ textAlign: 'center', padding: '50px 0' }}>
                    <Spin size="large" />
                </div>
            ) : isError ? (
                <Alert message="결제 정보를 불러오는데 실패했습니다." type="error" />
            ) : detail ? (
                <div>
                    <Descriptions title="기본 정보" bordered column={2} size="small">
                        <Descriptions.Item label="결제 ID">{detail.paymentId}</Descriptions.Item>
                        <Descriptions.Item label="주문 번호">{detail.orderNo || '-'}</Descriptions.Item>
                        <Descriptions.Item label="주문명" span={2}>{detail.orderName}</Descriptions.Item>
                        <Descriptions.Item label="주문자">{detail.ordererName}</Descriptions.Item>
                        <Descriptions.Item label="주문 상점">{detail.siteCd}</Descriptions.Item>
                    </Descriptions>

                    <Divider />

                    <Descriptions title="결제 내역" bordered column={2} size="small">
                        <Descriptions.Item label="상품 최종 금액">{detail.totalPrice?.toLocaleString()} 원</Descriptions.Item>
                        <Descriptions.Item label="할인 금액">{detail.discountPrice?.toLocaleString()} 원</Descriptions.Item>
                        <Descriptions.Item label="사용 포인트">{detail.usedPoint?.toLocaleString()} P</Descriptions.Item>
                        <Descriptions.Item label="사용 쿠폰">{detail.usedCoupon?.toLocaleString()} 원</Descriptions.Item>
                        <Descriptions.Item label="배송비">{detail.deliveryPrice?.toLocaleString()} 원</Descriptions.Item>
                        <Descriptions.Item label="최종 결제 금액">
                            <strong style={{ color: '#1890ff', fontSize: '1.1em' }}>
                                {detail.paymentPrice?.toLocaleString()} 원
                            </strong>
                        </Descriptions.Item>
                        
                        <Descriptions.Item label="결제 수단">{detail.paymentMethod}</Descriptions.Item>
                        <Descriptions.Item label="현재 상태">{renderStatus(detail.paymentStatus)}</Descriptions.Item>
                        <Descriptions.Item label="결제 일시" span={2}>
                            {detail.paymentDate ? dayjs(detail.paymentDate).format('YYYY-MM-DD HH:mm:ss') : '-'}
                        </Descriptions.Item>
                    </Descriptions>

                    {(detail.paymentMethod === 'VIRTUAL_ACCOUNT' || detail.paymentMethod === 'TRANSFER') && (
                        <>
                            <Divider />
                            <Descriptions title="입금 계좌 정보" bordered column={1} size="small">
                                <Descriptions.Item label="은행명">{detail.bankName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="계좌번호">{detail.bankAccountNum || '-'}</Descriptions.Item>
                                <Descriptions.Item label="예금주">{detail.depositorName || '-'}</Descriptions.Item>
                            </Descriptions>
                        </>
                    )}

                    {detail.paymentStatus === 'CANCELLED' && (
                        <>
                            <Divider />
                            <Descriptions title="취소/환불 정보" bordered column={2} size="small">
                                <Descriptions.Item label="환불 금액">{detail.cancelTotalPrice?.toLocaleString()} 원</Descriptions.Item>
                                <Descriptions.Item label="반환 쿠폰">{detail.cancelCouponPrice?.toLocaleString()} 원</Descriptions.Item>
                                <Descriptions.Item label="반환 포인트" span={2}>{detail.cancelPointPrice?.toLocaleString()} P</Descriptions.Item>
                            </Descriptions>
                        </>
                    )}
                </div>
            ) : null}
        </Modal>
    );
};

export default PaymentDetailModal;
