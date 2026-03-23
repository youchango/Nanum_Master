import React, { useState } from 'react';
import { Card, Table, Tag, Space, Radio, Input, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { getCashReceiptList } from '@/services/admin/payment/cashReceiptService';
import type { CashReceiptSearchDTO, AdminCashReceiptDTO } from '@/services/admin/payment/cashReceiptService';
import SiteTab from '@/components/common/SiteTab';
import { useAuthStore } from '@/store/useAuthStore';
import dayjs from 'dayjs';
import CashReceiptDetailModal from './components/CashReceiptDetailModal';

const { Search } = Input;
const { Title, Text } = Typography;

const CashReceiptListPage: React.FC = () => {
    const { member } = useAuthStore();
    const isMaster = member?.role === 'ROLE_MASTER';

    const initialSiteCd = isMaster ? '' : (member?.siteCd || 'DEFAULT');
    const [selectedSiteCd, setSelectedSiteCd] = useState<string>(initialSiteCd);

    const [searchParams, setSearchParams] = useState<CashReceiptSearchDTO>({
        page: 1,
        size: 10,
        status: '',
        searchType: 'orderName',
        keyword: '',
        siteCd: selectedSiteCd
    });

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null);

    const { data: response, isLoading } = useQuery({
        queryKey: ['cashReceiptList', searchParams],
        queryFn: () => getCashReceiptList(searchParams),
    });

    const receipts = response?.data?.data?.content || [];
    const totalCount = response?.data?.data?.totalElements || 0;

    const handleSiteChange = (siteCd: string) => {
        setSelectedSiteCd(siteCd);
        setSearchParams(prev => ({ ...prev, siteCd, page: 1 }));
    };

    const handleSearchBtn = (value: string) => {
        setSearchParams(prev => ({ ...prev, keyword: value, page: 1 }));
    };

    const handleTableChange = (pagination: any) => {
        setSearchParams(prev => ({ ...prev, page: pagination.current, size: pagination.pageSize }));
    };

    const openDetailModal = (receiptId: number) => {
        setSelectedReceiptId(receiptId);
        setIsModalVisible(true);
    };

    const renderStatus = (status: string) => {
        switch (status) {
            case 'REQUESTED': return <Tag color="blue">발행 요청</Tag>;
            case 'ISSUED': return <Tag color="green">발행 완료</Tag>;
            case 'CANCELLED': return <Tag color="red">발행 취소</Tag>;
            case 'FAILED': return <Tag color="orange">발행 실패</Tag>;
            default: return <Tag color="default">{status}</Tag>;
        }
    };

    const columns = [
        {
            title: '번호',
            dataIndex: 'receiptId',
            key: 'receiptId',
            width: 80,
        },
        {
            title: '주문이름',
            dataIndex: 'orderName',
            key: 'orderName',
            render: (text: string, record: AdminCashReceiptDTO) => (
                <a onClick={() => openDetailModal(record.receiptId)} style={{ fontWeight: 500 }}>
                    {text || '주문명 없음'}
                </a>
            ),
        },
        {
            title: '주문자',
            dataIndex: 'ordererName',
            key: 'ordererName',
            width: 120,
        },
        {
            title: '종류',
            dataIndex: 'receiptType',
            key: 'receiptType',
            render: (type: string) => type === 'INCOME_DEDUCTION' ? '소득공제' : '지출증빙',
            width: 120,
        },
        {
            title: '식별번호',
            dataIndex: 'identityNum',
            key: 'identityNum',
            width: 180,
        },
        {
            title: '발행 금액',
            dataIndex: 'issueAmount',
            key: 'issueAmount',
            render: (amount: number) => `${amount?.toLocaleString()} 원`,
            width: 140,
        },
        {
            title: '상태',
            dataIndex: 'receiptStatus',
            key: 'receiptStatus',
            render: (status: string) => renderStatus(status),
            width: 100,
        },
        {
            title: '발행 일시',
            dataIndex: 'issueDate',
            key: 'issueDate',
            render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
            width: 160,
        },
    ];

    return (
        <div style={{ padding: '0 24px 24px' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={3} style={{ margin: '0 0 8px 0' }}>현금영수증 신청 내역</Title>
                <Text type="secondary">주문에 대한 현금영수증 발급 상태를 확인하고 관리합니다.</Text>
            </div>

            <SiteTab
                value={selectedSiteCd}
                onChange={handleSiteChange}
            />

            <Card style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                    <Space>
                        <Text strong>상태 구분:</Text>
                        <Radio.Group 
                            value={searchParams.status}
                            onChange={(e) => setSearchParams(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                        >
                            <Radio.Button value="">전체</Radio.Button>
                            <Radio.Button value="REQUESTED">요청됨</Radio.Button>
                            <Radio.Button value="ISSUED">발행 완료</Radio.Button>
                            <Radio.Button value="CANCELLED">취소됨</Radio.Button>
                            <Radio.Button value="FAILED">발행 실패</Radio.Button>
                        </Radio.Group>
                    </Space>
                    <Space>
                        <Search
                            placeholder="주문명, 주문자명 검색"
                            allowClear
                            onSearch={handleSearchBtn}
                            style={{ width: 300 }}
                        />
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={receipts}
                    rowKey="receiptId"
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

            <CashReceiptDetailModal
                visible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                receiptId={selectedReceiptId}
            />
        </div>
    );
};

export default CashReceiptListPage;
