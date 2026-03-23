import React from 'react';
import { Modal, Descriptions, Tag, Button, Spin, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { getTaxInvoiceDetail } from '@/services/admin/payment/taxInvoiceService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface Props {
    visible: boolean;
    onClose: () => void;
    invoiceId: number | null;
}

const TaxInvoiceDetailModal: React.FC<Props> = ({ visible, onClose, invoiceId }) => {
    const { data: response, isLoading } = useQuery({
        queryKey: ['taxInvoiceDetail', invoiceId],
        queryFn: () => getTaxInvoiceDetail(invoiceId!),
        enabled: !!invoiceId && visible,
    });

    const detail = response?.data?.data;

    const renderStatus = (status?: string) => {
        if (!status) return '-';
        switch (status) {
            case 'REQUESTED': return <Tag color="blue">발행 요청</Tag>;
            case 'ISSUED': return <Tag color="green">발행 완료</Tag>;
            case 'CANCELLED': return <Tag color="red">발행 취소</Tag>;
            case 'FAILED': return <Tag color="orange">발행 실패</Tag>;
            default: return <Tag color="default">{status}</Tag>;
        }
    };

    return (
        <Modal
            title={<Title level={4}>세금계산서 상세 정보</Title>}
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose} type="primary">닫기</Button>
            ]}
            width={700}
        >
            <Spin spinning={isLoading}>
                {detail ? (
                    <>
                        <Descriptions bordered column={2} size="small" style={{ marginBottom: 24 }}>
                            <Descriptions.Item label="세금계산서 ID">{detail.invoiceId}</Descriptions.Item>
                            <Descriptions.Item label="주문 번호">{detail.orderNo || '-'}</Descriptions.Item>
                            
                            <Descriptions.Item label="발행 상태" span={2}>{renderStatus(detail.invoiceStatus)}</Descriptions.Item>
                            
                            <Descriptions.Item label="주문자">{detail.ordererName}</Descriptions.Item>
                            <Descriptions.Item label="주문명" span={2}>{detail.orderName || '-'}</Descriptions.Item>
                        </Descriptions>

                        <Title level={5}>기업 및 발행 내역</Title>
                        <Descriptions bordered column={2} size="small" style={{ marginBottom: 24 }}>
                            <Descriptions.Item label="기업명">{detail.companyName}</Descriptions.Item>
                            <Descriptions.Item label="대표자명">{detail.ceoName}</Descriptions.Item>

                            <Descriptions.Item label="사업자등록번호">{detail.businessRegNum}</Descriptions.Item>
                            <Descriptions.Item label="업태/종목">{detail.businessType || '-'} / {detail.businessClass || '-'}</Descriptions.Item>

                            <Descriptions.Item label="사업장 주소" span={2}>{detail.companyAddress || '-'}</Descriptions.Item>
                            <Descriptions.Item label="담당자 이메일" span={2}>{detail.email || '-'}</Descriptions.Item>

                            <Descriptions.Item label="공급 가액">{detail.supplyValue?.toLocaleString()} 원</Descriptions.Item>
                            <Descriptions.Item label="부가세">{detail.vat?.toLocaleString()} 원</Descriptions.Item>
                            <Descriptions.Item label="총 발행 금액" span={2}><Text strong style={{ color: '#1890ff' }}>{detail.issueAmount?.toLocaleString()} 원</Text></Descriptions.Item>

                            <Descriptions.Item label="발행 일시" span={2}>{detail.issueDate ? dayjs(detail.issueDate).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
                            <Descriptions.Item label="계산서 URL" span={2}>
                                {detail.invoiceUrl ? <a href={detail.invoiceUrl} target="_blank" rel="noreferrer">계산서 보기</a> : '-'}
                            </Descriptions.Item>
                        </Descriptions>
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>데이터를 불러올 수 없습니다.</div>
                )}
            </Spin>
        </Modal>
    );
};

export default TaxInvoiceDetailModal;
