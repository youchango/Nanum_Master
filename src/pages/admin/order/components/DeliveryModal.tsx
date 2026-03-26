import React, { useState, useEffect } from 'react';
import { Modal, Select, Input, Button, Table, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { orderService } from '@/services/admin/order/orderService';
import type { OrderDetailResponse, DeliveryRegisterRequest } from '@/services/admin/order/orderService';
import { antdInstance } from '@/utils/antdInstance';

const { Option } = Select;
const { Text } = Typography;

interface DeliveryModalProps {
    open: boolean;
    orderId: number | null;
    onClose: () => void;
    onSuccess: () => void;
}

const DELIVERY_CORPS = [
    'CJ대한통운',
    '한진택배',
    '롯데택배',
    '우체국택배',
    '로젠택배',
    '경동택배',
    '대신택배',
    '일양로지스',
    '편의점택배',
];

const DeliveryModal: React.FC<DeliveryModalProps> = ({ open, orderId, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [orderDetail, setOrderDetail] = useState<OrderDetailResponse | null>(null);
    const [deliveryItems, setDeliveryItems] = useState<Partial<DeliveryRegisterRequest>[]>([]);

    useEffect(() => {
        if (open && orderId) {
            fetchOrderDetail();
        } else {
            setOrderDetail(null);
            setDeliveryItems([]);
        }
    }, [open, orderId]);

    const fetchOrderDetail = async () => {
        if (!orderId) return;
        setLoading(true);
        try {
            const response = await orderService.getDetail(orderId);
            if (response.data) {
                setOrderDetail(response.data.data);
                // 초기값으로 첫 번째 상품에 대한 행 하나 추가
                if (response.data.data.items.length > 0) {
                    setDeliveryItems([{
                        orderDetailId: response.data.data.items[0].orderDetailId,
                        deliveryCorp: DELIVERY_CORPS[0],
                        trackingNumber: ''
                    }]);
                }
            }
        } catch (error) {
            console.error('Failed to fetch order details:', error);
            antdInstance.message.error('주문 정보를 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = () => {
        if (!orderDetail) return;
        setDeliveryItems([
            ...deliveryItems,
            {
                orderDetailId: orderDetail.items[0].orderDetailId,
                deliveryCorp: DELIVERY_CORPS[0],
                trackingNumber: ''
            }
        ]);
    };

    const handleDeleteItem = (index: number) => {
        const newItems = [...deliveryItems];
        newItems.splice(index, 1);
        setDeliveryItems(newItems);
    };

    const handleFieldChange = (index: number, field: keyof DeliveryRegisterRequest, value: any) => {
        const newItems = [...deliveryItems];
        newItems[index] = { ...newItems[index], [field]: value };
        setDeliveryItems(newItems);
    };

    const handleSubmit = async () => {
        if (!orderId || deliveryItems.length === 0) return;

        // 유효성 검사
        for (const item of deliveryItems) {
            if (!item.trackingNumber) {
                antdInstance.message.warning('모든 항목의 송장번호를 입력해주세요.');
                return;
            }
        }

        setLoading(true);
        try {
            const response = await orderService.registerDelivery(orderId, deliveryItems as DeliveryRegisterRequest[]);
            if (response.data) {
                antdInstance.message.success('배송 정보가 성공적으로 등록되었습니다.');
                onSuccess();
                onClose();
            }
        } catch (error) {
            console.error('Failed to register delivery:', error);
            antdInstance.message.error('배송 정보 등록 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: '대상 상품',
            dataIndex: 'orderDetailId',
            key: 'orderDetailId',
            render: (value: number, _record: any, index: number) => (
                <Select
                    style={{ width: '100%' }}
                    value={value}
                    onChange={(val) => handleFieldChange(index, 'orderDetailId', val)}
                >
                    {orderDetail?.items.map(item => (
                        <Option key={item.orderDetailId} value={item.orderDetailId}>
                            {item.productName} {item.optionName ? `(${item.optionName})` : ''} x {item.quantity}
                        </Option>
                    ))}
                </Select>
            ),
        },
        {
            title: '택배사',
            dataIndex: 'deliveryCorp',
            key: 'deliveryCorp',
            width: 150,
            render: (value: string, _record: any, index: number) => (
                <Select
                    style={{ width: '100%' }}
                    value={value}
                    onChange={(val) => handleFieldChange(index, 'deliveryCorp', val)}
                >
                    {DELIVERY_CORPS.map(corp => (
                        <Option key={corp} value={corp}>{corp}</Option>
                    ))}
                </Select>
            ),
        },
        {
            title: '송장번호',
            dataIndex: 'trackingNumber',
            key: 'trackingNumber',
            render: (value: string, _record: any, index: number) => (
                <Input
                    placeholder="송장번호 입력"
                    value={value}
                    onChange={(e) => handleFieldChange(index, 'trackingNumber', e.target.value)}
                />
            ),
        },
        {
            title: '관리',
            key: 'action',
            width: 80,
            render: (_: any, _record: any, index: number) => (
                <Button 
                    type="text" 
                    danger 
                    icon={<DeleteOutlined />} 
                    onClick={() => handleDeleteItem(index)}
                    disabled={deliveryItems.length === 1}
                />
            ),
        },
    ];

    return (
        <Modal
            title="배송 송장 등록"
            open={open}
            onCancel={onClose}
            onOk={handleSubmit}
            confirmLoading={loading}
            width={800}
            okText="등록"
            cancelText="취소"
            destroyOnHidden
        >
            <div style={{ marginBottom: 16 }}>
                <Text type="secondary">
                    * 여러 개의 박스로 발송되는 경우 '추가' 버튼을 눌러 송장번호를 여러 개 등록할 수 있습니다.
                    <br />
                    * 송장 등록 시 실재고가 차감됩니다.
                </Text>
            </div>
            
            <Table
                dataSource={deliveryItems.map((item, idx) => ({ ...item, key: idx }))}
                columns={columns}
                pagination={false}
                size="small"
                footer={() => (
                    <Button 
                        type="dashed" 
                        onClick={handleAddItem} 
                        block 
                        icon={<PlusOutlined />}
                    >
                        송장 추가
                    </Button>
                )}
            />
        </Modal>
    );
};

export default DeliveryModal;
