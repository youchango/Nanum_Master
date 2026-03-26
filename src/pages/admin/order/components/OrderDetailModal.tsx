import { Modal, Descriptions, Table, Tag, Typography, Divider, Button, Space, Tabs } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { orderService, type OrderStatus } from '@/services/admin/order/orderService';
import { antdInstance } from '@/utils/antdInstance';

const { Title, Text } = Typography;

interface OrderDetailModalProps {
    orderId: number;
    open: boolean;
    onClose: () => void;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string }> = {
    'PAYMENT_WAIT': { label: '결제대기', color: 'orange' },
    'PREPARING': { label: '배송준비', color: 'cyan' },
    'SHIPPING': { label: '배송중', color: 'geekblue' },
    'DELIVERED': { label: '배송완료', color: 'green' },
    'CANCELLED': { label: '주문취소', color: 'red' },
    'RETURN_REQUEST': { label: '반품요청', color: 'volcano' },
    'EXCHANGE_REQUEST': { label: '교환요청', color: 'magenta' }
};

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ orderId, open, onClose }) => {

    const queryClient = useQueryClient();
    const { data: order, isLoading } = useQuery({
        queryKey: ['orderDetail', orderId],
        queryFn: () => orderService.getDetail(orderId),
        enabled: !!orderId && open,
        select: (res) => res.data.data
    });

    const cancelOrderMutation = useMutation({
        mutationFn: (id: number) => orderService.cancelOrder(id),
        onSuccess: () => {
            antdInstance.message.success('주문 취소가 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['orderDetail', orderId] });
            queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
        },
        onError: () => {
            antdInstance.message.error('주문 취소 중 오류가 발생했습니다.');
        }
    });

    const handleCancelOrder = () => {
        antdInstance.modal.confirm({
            title: '주문 취소 확인',
            content: '정말로 해당 주문을 취소하시겠습니까? (연관된 결제 정보도 취소됩니다)',
            okText: '확인',
            cancelText: '취소',
            okButtonProps: { danger: true },
            onOk: () => cancelOrderMutation.mutate(orderId)
        });
    };

    const getStatusLabel = (status: OrderStatus) => {
        return STATUS_CONFIG[status] || { label: status, color: 'default' };
    };

    const columns = [
        {
            title: '상품명',
            dataIndex: 'productName',
            key: 'productName',
            render: (text: string, record: any) => (
                <div>
                    <Text strong>{text}</Text>
                    {record.optionName && (
                        <div style={{ fontSize: '12px', color: '#666' }}>
                            [옵션] {record.optionName}
                        </div>
                    )}
                </div>
            )
        },
        {
            title: '단가',
            dataIndex: 'pricePerUnit',
            key: 'pricePerUnit',
            align: 'right' as const,
            render: (val: number) => `${val?.toLocaleString()}원`
        },
        {
            title: '수량',
            dataIndex: 'quantity',
            key: 'quantity',
            align: 'center' as const,
            render: (val: number) => `${val}개`
        },
        {
            title: '합계',
            dataIndex: 'totalPrice',
            key: 'totalPrice',
            align: 'right' as const,
            render: (val: number) => <Text strong>{val?.toLocaleString()}원</Text>
        }
    ];

    return (
        <Modal
            title={<Title level={4} style={{ margin: 0 }}>주문 상세 정보</Title>}
            open={open}
            onCancel={onClose}
            width={800}
            footer={
                <Space>
                    {(order?.status === 'PAYMENT_WAIT' || order?.status === 'PREPARING') && (
                        <Button danger onClick={handleCancelOrder}>
                            주문 취소
                        </Button>
                    )}
                    <Button onClick={onClose}>닫기</Button>
                </Space>
            }
        >
            {isLoading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>데이터를 불러오는 중...</div>
            ) : order ? (
                    <Tabs
                        defaultActiveKey="order"
                        items={[
                            {
                                key: 'order',
                                label: '주문 정보',
                                children: (
                                    <>
                                        <Descriptions title="기본 정보" bordered column={2} size="small">
                                            <Descriptions.Item label="주문번호">{order.orderNo}</Descriptions.Item>
                                            <Descriptions.Item label="주문상태">
                                                <Tag color={getStatusLabel(order.status).color}>
                                                    {getStatusLabel(order.status).label}
                                                </Tag>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="주문일시">{dayjs(order.createdAt).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
                                            <Descriptions.Item label="주문자">{order.receiverName}</Descriptions.Item>
                                        </Descriptions>

                                        <Divider style={{ margin: '20px 0' }} />

                                        <Descriptions title="배송지 정보" bordered column={1} size="small">
                                            <Descriptions.Item label="수령인">{order.receiverName}</Descriptions.Item>
                                            <Descriptions.Item label="연락처">{order.receiverPhone}</Descriptions.Item>
                                            <Descriptions.Item label="주소">
                                                ({order.receiverZipcode}) {order.receiverAddress} {order.receiverDetail}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="배송메모">{order.deliveryMemo || '-'}</Descriptions.Item>
                                            <Descriptions.Item label="송장번호">{order.trackingNumber || '-'}</Descriptions.Item>
                                        </Descriptions>

                                        <Divider style={{ margin: '20px 0' }} />

                                        <Title level={5}>주문 상품 내역</Title>
                                        <Table
                                            columns={columns}
                                            dataSource={order.items || []}
                                            pagination={false}
                                            rowKey="orderDetailId"
                                            size="small"
                                            bordered
                                        />
                                    </>
                                )
                            },
                            {
                                key: 'payment',
                                label: '결제 내역',
                                children: (
                                    <Table
                                        columns={[
                                            { title: '결제ID', dataIndex: 'paymentId', key: 'paymentId' },
                                            { title: '결제수단', dataIndex: 'paymentMethod', key: 'paymentMethod' },
                                            { title: '결제금액', dataIndex: 'paymentPrice', key: 'paymentPrice', align: 'right', render: (val) => `${val?.toLocaleString()}원` },
                                            { title: '상태', dataIndex: 'paymentStatus', key: 'paymentStatus', render: (status) => <Tag color={status === 'PAID' ? 'blue' : status === 'CANCELLED' ? 'red' : 'orange'}>{status}</Tag> },
                                            { title: '입금자', dataIndex: 'depositorName', key: 'depositorName' },
                                            { title: '결제/요청일', dataIndex: 'paymentDate', key: 'paymentDate', render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-' }
                                        ]}
                                        dataSource={order.payments || []}
                                        pagination={false}
                                        rowKey="paymentId"
                                        size="small"
                                        bordered
                                    />
                                )
                            },
                            {
                                key: 'delivery',
                                label: '배송 내역',
                                children: (
                                    <Table
                                        columns={[
                                            { title: '배송ID', dataIndex: 'deliveryId', key: 'deliveryId' },
                                            { title: '택배사', dataIndex: 'deliveryCorp', key: 'deliveryCorp' },
                                            { title: '송장번호', dataIndex: 'trackingNumber', key: 'trackingNumber' },
                                            { title: '상태', dataIndex: 'status', key: 'status', render: (status) => <Tag>{status}</Tag> },
                                            { title: '출고일', dataIndex: 'shippedAt', key: 'shippedAt', render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-' },
                                            { title: '완료일', dataIndex: 'completedAt', key: 'completedAt', render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-' }
                                        ]}
                                        dataSource={order.deliveries || []}
                                        pagination={false}
                                        rowKey="deliveryId"
                                        size="small"
                                        bordered
                                    />
                                )
                            }
                        ]}
                    />
            ) : (
                <div style={{ padding: '40px', textAlign: 'center' }}>주문 정보를 찾을 수 없습니다.</div>
            )}
        </Modal>
    );
};

export default OrderDetailModal;
