import React, { useState } from 'react';
import { Card, Button, Input, DatePicker, Select, Typography, Tag, Flex } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { ShoppingCartOutlined, SearchOutlined } from '@ant-design/icons';

import { orderService, type OrderListItem, type OrderStatus } from '@/services/admin/order/orderService';
import { useAuthStore } from '@/store/useAuthStore';
import { antdInstance } from '@/utils/antdInstance';
import SiteTab from '@/components/common/SiteTab';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import OrderDetailModal from './components/OrderDetailModal';
import MemberDetailModal from '@/components/admin/member/MemberDetailModal';
import DeliveryModal from './components/DeliveryModal';
import OrderMemoModal from './components/OrderMemoModal';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title } = Typography;

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string }> = {
    'PAYMENT_WAIT': { label: '결제대기', color: 'orange' },
    'PREPARING': { label: '배송준비', color: 'cyan' },
    'SHIPPING': { label: '배송중', color: 'geekblue' },
    'DELIVERED': { label: '배송완료', color: 'green' },
    'CANCELLED': { label: '주문취소', color: 'red' },
    'RETURN_REQUEST': { label: '반품요청', color: 'volcano' },
    'EXCHANGE_REQUEST': { label: '교환요청', color: 'magenta' }
};

const OrderListPage: React.FC = () => {
    const { member } = useAuthStore();

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [activeTab, setActiveTab] = useState(''); // 사이트 탭
    const [activeStatus, setActiveStatus] = useState<OrderStatus | 'ALL'>('ALL'); // 주문 상태 필터 버튼

    // Search Filter States
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputType, setInputType] = useState<'orderNo' | 'orderName' | 'receiverName'>('orderName');
    const [inputKeyword, setInputKeyword] = useState('');

    // Query States
    const [queryDateRange, setQueryDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [queryType, setQueryType] = useState<'orderNo' | 'orderName' | 'receiverName'>('orderName');
    const [queryKeyword, setQueryKeyword] = useState('');

    // Detail Modal State
    const [detailOrderId, setDetailOrderId] = useState<number | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedMemberCode, setSelectedMemberCode] = useState<string | null>(null);
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

    // Delivery Modal State
    const [deliveryOrderId, setDeliveryOrderId] = useState<number | null>(null);
    const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);

    // Memo Modal State
    const [memoOrderId, setMemoOrderId] = useState<number | null>(null);
    const [isMemoModalOpen, setIsMemoModalOpen] = useState(false);
    const [initialMemo, setInitialMemo] = useState('');

    const queryClient = useQueryClient();

    const confirmPaymentMutation = useMutation({
        mutationFn: (orderId: number) => orderService.confirmPayment(orderId),
        onSuccess: () => {
            antdInstance.message.success('결제 처리가 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
        },
        onError: () => {
            antdInstance.message.error('결제 처리 중 오류가 발생했습니다.');
        }
    });

    const completeDeliveryMutation = useMutation({
        mutationFn: (orderId: number) => orderService.completeDelivery(orderId),
        onSuccess: () => {
            antdInstance.message.success('배송 완료 처리가 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
        },
        onError: () => {
            antdInstance.message.error('배송 완료 처리 중 오류가 발생했습니다.');
        }
    });

    const handleConfirmPayment = (orderId: number) => {
        antdInstance.modal.confirm({
            title: '결제 처리 확인',
            content: '해당 주문을 결제 완료 처리하시겠습니까? (상태가 배송준비로 변경됩니다)',
            okText: '확인',
            cancelText: '취소',
            onOk: () => confirmPaymentMutation.mutate(orderId)
        });
    };

    const handleCompleteDelivery = (orderId: number) => {
        antdInstance.modal.confirm({
            title: '배송 완료 처리 확인',
            content: '해당 주문을 배송 완료 처리하시겠습니까?',
            okText: '확인',
            cancelText: '취소',
            onOk: () => completeDeliveryMutation.mutate(orderId)
        });
    };

    const { data: orderData, isLoading } = useQuery({
        queryKey: ['adminOrders', currentPage, pageSize, activeTab, activeStatus, queryDateRange, queryType, queryKeyword],
        queryFn: () => orderService.getList({
            page: currentPage,
            size: pageSize,
            siteCd: activeTab || undefined,
            status: activeStatus === 'ALL' ? undefined : activeStatus as OrderStatus,
            startDate: queryDateRange?.[0]?.format('YYYY-MM-DD'),
            endDate: queryDateRange?.[1]?.format('YYYY-MM-DD'),
            searchType: queryType,
            searchKeyword: queryKeyword
        }),
        select: (res) => res.data.data
    });

    const onSearch = () => {
        setCurrentPage(1);
        setQueryDateRange(inputDateRange);
        setQueryType(inputType);
        setQueryKeyword(inputKeyword);
    };

    const onReset = () => {
        setInputDateRange(null);
        setInputType('orderName');
        setInputKeyword('');
        setQueryDateRange(null);
        setQueryType('orderName');
        setQueryKeyword('');
        setActiveStatus('ALL');
        setCurrentPage(1);
    };

    const getStatusLabel = (status: OrderStatus) => {
        return STATUS_CONFIG[status] || { label: status, color: 'default' };
    };

    const columns: ColumnsType<OrderListItem> = [
        {
            title: 'No',
            key: 'no',
            render: (_, __, index) => (orderData?.totalCount || 0) - ((currentPage - 1) * pageSize) - index
        },
        {
            title: '주문번호',
            dataIndex: 'orderNo',
            key: 'orderNo',
        },
        {
            title: '주문명',
            dataIndex: 'orderName',
            key: 'orderName',
            render: (text, record) => (
                <Button type="link" onClick={() => {
                    setDetailOrderId(record.orderId);
                    setIsDetailModalOpen(true);
                }} style={{ padding: 0 }}>
                    {text}
                </Button>
            )
        },
        {
            title: '주문자',
            dataIndex: 'receiverName',
            key: 'receiverName',
            render: (text, record) => (
                <Button type="link" onClick={() => {
                    setSelectedMemberCode(record.memberCode);
                    setIsMemberModalOpen(true);
                }} style={{ padding: 0 }}>
                    {text}
                </Button>
            )
        },
        {
            title: '결제금액',
            dataIndex: 'paymentPrice',
            key: 'paymentPrice',
            align: 'right',
            render: (val) => `${val?.toLocaleString()}원`
        },
        {
            title: '상태',
            dataIndex: 'status',
            key: 'status',
            render: (status: OrderStatus) => {
                const { label, color } = getStatusLabel(status);
                return <Tag color={color}>{label}</Tag>;
            }
        },
        {
            title: '주문일시',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => dayjs(val).format('YYYY-MM-DD HH:mm:ss')
        },
        {
            title: '메모',
            key: 'memo',
            render: (_, record) => (
                <Button
                    size="small"
                    onClick={() => {
                        setMemoOrderId(record.orderId);
                        setInitialMemo(record.memo || '');
                        setIsMemoModalOpen(true);
                    }}
                >
                    메모
                </Button>
            )
        },
        {
            title: '관리',
            key: 'action',
            width: 120,
            render: (_, record) => (
                <Flex gap="small">
                    {record.status === 'PAYMENT_WAIT' && (
                        <Button
                            size="small"
                            type="primary"
                            onClick={() => handleConfirmPayment(record.orderId)}
                        >
                            결제처리
                        </Button>
                    )}
                    {record.status === 'PREPARING' && (
                        <Button
                            size="small"
                            type="primary"
                            onClick={() => {
                                setDeliveryOrderId(record.orderId);
                                setIsDeliveryModalOpen(true);
                            }}
                        >
                            송장등록
                        </Button>
                    )}
                    {record.status === 'SHIPPING' && (
                        <Button
                            size="small"
                            type="primary"
                            onClick={() => handleCompleteDelivery(record.orderId)}
                        >
                            완료처리
                        </Button>
                    )}
                </Flex>
            )
        }
    ];

    return (
        <div>
            <Card title={<Title level={2} style={{ margin: 0 }}><ShoppingCartOutlined /> 주문 관리</Title>}>
                {(member?.role === 'ROLE_MASTER' || member?.role === 'ROLE_SCM') && (
                    <SiteTab
                        value={activeTab}
                        onChange={(key) => {
                            setActiveTab(key);
                            setCurrentPage(1);
                        }}
                    />
                )}

                <div style={{ marginBottom: 16 }}>
                    <Flex gap="small" wrap="wrap">
                        <Button type={activeStatus === 'ALL' ? 'primary' : 'default'} onClick={() => { setActiveStatus('ALL'); setCurrentPage(1); }}>전체</Button>
                        <Button type={activeStatus === 'PAYMENT_WAIT' ? 'primary' : 'default'} onClick={() => { setActiveStatus('PAYMENT_WAIT'); setCurrentPage(1); }}>결제대기</Button>
                        <Button type={activeStatus === 'PREPARING' ? 'primary' : 'default'} onClick={() => { setActiveStatus('PREPARING'); setCurrentPage(1); }}>배송준비</Button>
                        <Button type={activeStatus === 'SHIPPING' ? 'primary' : 'default'} onClick={() => { setActiveStatus('SHIPPING'); setCurrentPage(1); }}>배송중</Button>
                        <Button type={activeStatus === 'DELIVERED' ? 'primary' : 'default'} onClick={() => { setActiveStatus('DELIVERED'); setCurrentPage(1); }}>배송완료</Button>
                        <Button type={activeStatus === 'CANCELLED' ? 'primary' : 'default'} onClick={() => { setActiveStatus('CANCELLED'); setCurrentPage(1); }}>주문취소</Button>
                        <Button type={activeStatus === 'RETURN_REQUEST' ? 'primary' : 'default'} onClick={() => { setActiveStatus('RETURN_REQUEST'); setCurrentPage(1); }}>반품요청</Button>
                        <Button type={activeStatus === 'EXCHANGE_REQUEST' ? 'primary' : 'default'} onClick={() => { setActiveStatus('EXCHANGE_REQUEST'); setCurrentPage(1); }}>교환요청</Button>
                    </Flex>
                </div>

                <SearchFilterBar
                    onSearch={onSearch}
                    onReset={onReset}
                    pageSize={pageSize}
                    onPageSizeChange={(val) => {
                        setPageSize(val);
                        setCurrentPage(1);
                    }}
                >
                    <RangePicker
                        value={inputDateRange}
                        onChange={setInputDateRange}
                        placeholder={['주문일 시작', '주문일 종료']}
                    />
                    <Select value={inputType} onChange={setInputType} style={{ width: 120 }}>
                        <Option value="orderName">주문명</Option>
                        <Option value="orderNo">주문번호</Option>
                        <Option value="receiverName">주문자명</Option>
                    </Select>
                    <Input
                        placeholder="검색어를 입력하세요"
                        value={inputKeyword}
                        onChange={(e) => setInputKeyword(e.target.value)}
                        onPressEnter={onSearch}
                        style={{ width: 200 }}
                        prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                    />
                </SearchFilterBar>

                <CommonTable
                    rowKey="orderId"
                    columns={columns}
                    dataSource={orderData?.orderList || []}
                    loading={isLoading}
                    totalCount={orderData?.totalCount || 0}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                />
            </Card>

            {detailOrderId && (
                <OrderDetailModal
                    orderId={detailOrderId}
                    open={isDetailModalOpen}
                    onClose={() => {
                        setIsDetailModalOpen(false);
                        setDetailOrderId(null);
                    }}
                />
            )}

            <MemberDetailModal
                open={isMemberModalOpen}
                memberCode={selectedMemberCode}
                onCancel={() => {
                    setIsMemberModalOpen(false);
                    setSelectedMemberCode(null);
                }}
            />

            <DeliveryModal
                open={isDeliveryModalOpen}
                orderId={deliveryOrderId}
                onClose={() => {
                    setIsDeliveryModalOpen(false);
                    setDeliveryOrderId(null);
                }}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
                }}
            />

            <OrderMemoModal
                open={isMemoModalOpen}
                orderId={memoOrderId}
                initialMemo={initialMemo}
                onClose={() => {
                    setIsMemoModalOpen(false);
                    setMemoOrderId(null);
                }}
            />
        </div>
    );
};
export default OrderListPage;
