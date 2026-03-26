import React, { useState } from 'react';
import { Card, Table, Tag, Space, Radio, Input, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { getPaymentList } from '@/services/admin/payment/paymentService';
import type { PaymentSearchDTO } from '@/services/admin/payment/paymentService';
import SiteTab from '@/components/common/SiteTab';
import { useAuthStore } from '@/store/useAuthStore';
import dayjs from 'dayjs';
import PaymentDetailModal from './components/PaymentDetailModal';

const { Title, Text } = Typography;
const { Search } = Input;

const PaymentListPage: React.FC = () => {
    const { member } = useAuthStore();
    const isMaster = member?.role === 'ROLE_MASTER';

    const initialSiteCd = isMaster ? '' : (member?.siteCd || 'DEFAULT');
    const [selectedSiteCd, setSelectedSiteCd] = useState<string>(initialSiteCd);

    const [searchParams, setSearchParams] = useState<PaymentSearchDTO>({
        page: 1,
        size: 10,
        status: '',
        searchType: 'orderName',
        keyword: '',
        siteCd: selectedSiteCd
    });

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);

    const { data: response, isLoading } = useQuery({
        queryKey: ['adminPayments', searchParams],
        queryFn: () => getPaymentList(searchParams),
    });

    const payments = response?.data?.data?.content || [];
    const totalCount = response?.data?.data?.totalElements || 0;

    const handleSiteChange = (siteCd: string) => {
        setSelectedSiteCd(siteCd);
        setSearchParams(prev => ({ ...prev, siteCd, page: 1 }));
    };

    const handleSearch = (value: string) => {
        setSearchParams(prev => ({ ...prev, keyword: value, page: 1 }));
    };

    const handleStatusChange = (e: any) => {
        setSearchParams(prev => ({ ...prev, status: e.target.value, page: 1 }));
    };

    const handleTableChange = (pagination: any) => {
        setSearchParams(prev => ({ ...prev, page: pagination.current, size: pagination.pageSize }));
    };

    const openDetailModal = (paymentId: number) => {
        setSelectedPaymentId(paymentId);
        setIsModalVisible(true);
    };

    const columns = [
        {
            title: '결제ID',
            dataIndex: 'paymentId',
            key: 'paymentId',
            width: 80,
        },
        {
            title: '주문명',
            dataIndex: 'orderName',
            key: 'orderName',
            render: (text: string, record: any) => (
                <a onClick={() => openDetailModal(record.paymentId)} style={{ fontWeight: 500 }}>
                    {text || '주문명 없음'}
                </a>
            )
        },
        {
            title: '주문자 (결제자)',
            dataIndex: 'ordererName',
            key: 'ordererName',
        },
        {
            title: '결제 금액',
            dataIndex: 'paymentPrice',
            key: 'paymentPrice',
            render: (price: number) => price ? `${price.toLocaleString()}원` : '0원'
        },
        {
            title: '결제 수단',
            dataIndex: 'paymentMethod',
            key: 'paymentMethod',
        },
        {
            title: '상태',
            dataIndex: 'paymentStatus',
            key: 'paymentStatus',
            render: (status: string) => {
                let color = 'default';
                let label = status;
                if (status === 'PAID') { color = 'green'; label = '결제완료'; }
                else if (status === 'PAYMENT_WAIT') { color = 'orange'; label = '결제대기'; }
                else if (status === 'CANCELLED') { color = 'red'; label = '결제취소'; }
                return <Tag color={color}>{label}</Tag>;
            }
        },
        {
            title: '결제일시',
            dataIndex: 'paymentDate',
            key: 'paymentDate',
            render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'
        }
    ];

    return (
        <div style={{ padding: '0 8px' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={2} style={{ marginBottom: 0 }}>결제 목록</Title>
                <Text type="secondary">주문에 대한 결제 내역을 조회하고 상태를 확인합니다.</Text>
            </div>

            <SiteTab
                value={selectedSiteCd}
                onChange={handleSiteChange}
            />

            <Card style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                    <Space>
                        <Radio.Group value={searchParams.status} onChange={handleStatusChange}>
                            <Radio.Button value="">전체</Radio.Button>
                            <Radio.Button value="PAYMENT_WAIT">결제대기</Radio.Button>
                            <Radio.Button value="PAID">결제완료</Radio.Button>
                            <Radio.Button value="CANCELLED">결제취소</Radio.Button>
                        </Radio.Group>
                    </Space>
                    <Space>
                        <Search
                            placeholder="주문명, 주문자명 검색"
                            allowClear
                            onSearch={handleSearch}
                            style={{ width: 300 }}
                        />
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={payments}
                    rowKey="paymentId"
                    loading={isLoading}
                    pagination={{
                        current: searchParams.page,
                        pageSize: searchParams.size,
                        total: totalCount,
                        showSizeChanger: true,
                        placement: ['bottomCenter'],
                    }}
                    onChange={handleTableChange}
                />
            </Card>

            <PaymentDetailModal
                visible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                paymentId={selectedPaymentId}
            />
        </div>
    );
};

export default PaymentListPage;
