import React, { useState, useEffect } from 'react';
import { Modal, Tabs, Table, InputNumber, Input, Button, App, Space, Typography, Tag, Card, Select } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InboundRequest } from '@/services/admin/inout/inoutService';
import { useAuthStore } from '@/store/useAuthStore';

const { Text, Title } = Typography;

interface StockManagerModalProps {
    open: boolean;
    onClose: () => void;
    productId: number;
    productName: string;
    brandName: string;
    optionYn: string;
    stockQuantity: number;
    options?: any[]; // 옵션 리스트
}

const StockManagerModal: React.FC<StockManagerModalProps> = ({
    open,
    onClose,
    productId,
    productName,
    brandName,
    optionYn,
    stockQuantity,
    options = []
}) => {
    const queryClient = useQueryClient();
    const { message } = App.useApp();
    const { member } = useAuthStore();
    const [activeTab, setActiveTab] = useState('inbound');
    const [ioCategory, setIoCategory] = useState('일반 입고');
    const [selectedItems, setSelectedItems] = useState<any[]>([]);
    const [inboundData, setInboundData] = useState<any[]>([]);
    const [page, setPage] = useState(1);

    // 입출고 마스터에서 사용할 입고 내역 조회
    const { data: historyData, isLoading: historyLoading } = useQuery({
        queryKey: ['inoutHistory', productId, activeTab, page],
        queryFn: () => inoutService.getInboundList({
            page,
            pageSize: 10,
            productId: productId,
            // 옵션 상품이 아닌 경우 optionId는 넘기지 않음
        }),
        enabled: open && activeTab === 'history',
    });

    // 입고 등록 Mutation
    const mutation = useMutation({
        mutationFn: (data: InboundRequest) => inoutService.registerInbound(data),
        onSuccess: () => {
            message.success('입고가 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['product', productId] });
            queryClient.invalidateQueries({ queryKey: ['inoutHistory', productId] });
            onClose();
        },
        onError: () => {
            message.error('입고 처리 중 오류가 발생했습니다.');
        }
    });

    // 초기 데이터 설정
    useEffect(() => {
        if (open) {
            if (optionYn === 'Y') {
                setInboundData(options.map(opt => ({
                    ...opt,
                    qty: 0,
                    memo: ''
                })));
            } else {
                setInboundData([{
                    productId,
                    productName,
                    qty: 0,
                    memo: '',
                    stockQuantity: stockQuantity
                }]);
            }
            setSelectedItems([]);
            setIoCategory('일반 입고');
        }
    }, [open, options, optionYn, productId, productName]);

    const handleInbound = () => {
        if (selectedItems.length === 0) {
            message.warning('입고 처리할 항목을 선택해주세요.');
            return;
        }

        const itemsToSubmit = inboundData.filter(item =>
            selectedItems.includes(optionYn === 'Y' ? item.optionId : item.productId)
        );

        if (itemsToSubmit.some(item => (item.qty || 0) <= 0)) {
            message.warning('0개 또는 음수는 입고할 수 없습니다.');
            return;
        }

        const payload: InboundRequest = {
            ioCategory: ioCategory, // 선택된 한글 명칭 사용
            managerCode: member?.managerCode || '', // 현재 로그인된 관리자 코드 연동
            items: itemsToSubmit.map(item => ({
                productId: productId,
                productName: productName,
                optionId: optionYn === 'Y' ? item.optionId : undefined,
                optionName: optionYn === 'Y' ? `${item.name1 || ''} ${item.name2 || ''} ${item.name3 || ''}`.trim() : undefined,
                brandName: brandName,
                qty: item.qty,
                memo: item.memo
            }))
        };

        mutation.mutate(payload);
    };

    const handleQtyChange = (id: number, val: number | null) => {
        setInboundData(prev => prev.map(item => {
            const itemId = optionYn === 'Y' ? item.optionId : item.productId;
            if (itemId === id) return { ...item, qty: val || 0 };
            return item;
        }));
    };

    const handleMemoChange = (id: number, val: string) => {
        setInboundData(prev => prev.map(item => {
            const itemId = optionYn === 'Y' ? item.optionId : item.productId;
            if (itemId === id) return { ...item, memo: val };
            return item;
        }));
    };

    const inboundColumns = [
        {
            title: optionYn === 'Y' ? '옵션명' : '상품명',
            dataIndex: optionYn === 'Y' ? 'optionId' : 'productId',
            key: 'name',
            render: (_: any, record: any) => {
                if (optionYn === 'Y') {
                    return `${record.title1 || ''}: ${record.name1 || ''} ${record.title2 ? `/ ${record.title2}: ${record.name2 || ''}` : ''} ${record.title3 ? `/ ${record.title3}: ${record.name3 || ''}` : ''}`;
                }
                return productName;
            }
        },
        {
            title: '현재 재고',
            dataIndex: 'stockQuantity',
            key: 'stockQuantity',
            render: (val: number) => <Text strong>{val.toLocaleString()}</Text>
        },
        {
            title: '입고수량',
            key: 'qty',
            render: (_: any, record: any) => (
                <InputNumber
                    min={0}
                    value={record.qty}
                    onChange={(val) => handleQtyChange(optionYn === 'Y' ? record.optionId : record.productId, val)}
                    style={{ width: '100px' }}
                />
            )
        },
        {
            title: '메모',
            key: 'memo',
            render: (_: any, record: any) => (
                <Input
                    placeholder="메모 입력"
                    value={record.memo}
                    onChange={(e) => handleMemoChange(optionYn === 'Y' ? record.optionId : record.productId, e.target.value)}
                />
            )
        }
    ];

    const historyColumns = [
        { title: 'No', dataIndex: 'rowNum', key: 'rowNum', width: 60 },
        {
            title: optionYn === 'Y' ? '옵션명' : '상품명',
            key: 'name',
            render: (_: any, record: any) => record.optionName || record.productName
        },
        {
            title: '입고일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val: string) => val ? new Date(val).toLocaleString() : '-'
        },
        {
            title: '입고 수량',
            dataIndex: 'qty',
            key: 'qty',
            render: (val: number) => <Tag color="blue">+{val.toLocaleString()}</Tag>
        },
        { title: '공급자', dataIndex: 'supplierName', key: 'supplierName' },
        { title: '메모', dataIndex: 'memo', key: 'memo' },
    ];

    const tabItems = [
        {
            key: 'inbound',
            label: '상품 입고',
            children: (
                <>
                    <Card size="small" style={{ marginBottom: 16, backgroundColor: '#f0f2f5' }}>
                        <Space direction="vertical" size={12} style={{ width: '100%' }}>
                            <Space align="center">
                                <Text strong>입고 유형:</Text>
                                <Select
                                    value={ioCategory}
                                    onChange={setIoCategory}
                                    style={{ width: 150 }}
                                    size="small"
                                >
                                    <Select.Option value="일반 입고">일반 입고</Select.Option>
                                    <Select.Option value="생산 입고">생산 입고</Select.Option>
                                    <Select.Option value="반품 입고">반품 입고</Select.Option>
                                </Select>
                            </Space>
                            <Space direction="vertical" size={2}>
                                <Text type="secondary" style={{ fontSize: 13 }}>입고할 품목을 체크하고 입고 수량을 입력해주세요.</Text>
                                <Text type="danger" style={{ fontSize: '12px' }}>* 0개는 입고할 수 없습니다.</Text>
                            </Space>
                        </Space>
                    </Card>
                    <Table
                        rowSelection={{
                            type: 'checkbox',
                            selectedRowKeys: selectedItems,
                            onChange: (keys) => setSelectedItems(keys as any[]),
                        }}
                        columns={inboundColumns}
                        dataSource={inboundData}
                        rowKey={optionYn === 'Y' ? 'optionId' : 'productId'}
                        pagination={false}
                        size="middle"
                    />
                </>
            )
        },
        {
            key: 'history',
            label: '입고 내역',
            children: (
                <Table
                    columns={historyColumns}
                    dataSource={historyData?.content || []}
                    rowKey={(record) => `${record.ioCode}-${record.no}`}
                    loading={historyLoading}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total: historyData?.totalElements || 0,
                        onChange: (p) => setPage(p),
                        showSizeChanger: false,
                        position: ['bottomCenter']
                    }}
                    size="middle"
                />
            )
        }
    ];

    return (
        <Modal
            title={<Title level={4}>📦 재고 관리 - {productName}</Title>}
            open={open}
            onCancel={onClose}
            footer={activeTab === 'inbound' ? [
                <Button key="cancel" onClick={onClose}>취소</Button>,
                <Button key="submit" type="primary" loading={mutation.isPending} onClick={handleInbound}>입고하기</Button>
            ] : [<Button key="close" onClick={onClose}>닫기</Button>]}
            width={900}
            destroyOnHidden
        >
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                centered
                items={tabItems}
            />
        </Modal>
    );
};

export default StockManagerModal;
