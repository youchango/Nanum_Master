import React, { useState, useEffect } from 'react';
import { Modal, Table, Button, Space, Input, Form, InputNumber, Select, message, Popconfirm, Row, Col, Radio } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import * as shipmentService from '@/services/admin/product/shipmentService';
import type { Shipment } from '@/services/admin/product/shipmentService';
import AddressSearchModal from '@/components/common/AddressSearchModal';

interface ShipmentSearchModalProps {
    visible: boolean;
    onCancel: () => void;
    onSelect: (shipmentData: Shipment) => void;
    type: 'IN' | 'OUT'; // 입고지용 또는 출고지용
}

/**
 * 출고지/입고지 검색 및 관리 모달 컴포넌트
 * @param visible 모달 표시 여부
 * @param onCancel 취소 핸들러
 * @param onSelect 선택 핸들러
 * @param type 검색 타입 (IN: 입고지, OUT: 출고지)
 */
const ShipmentSearchModal: React.FC<ShipmentSearchModalProps> = ({ visible, onCancel, onSelect, type }) => {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [loading, setLoading] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [addressModalVisible, setAddressModalVisible] = useState(false);
    const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
    const [form] = Form.useForm();

    const fetchShipments = async () => {
        setLoading(true);
        try {
            const data = await shipmentService.getShipments();
            // 요청된 타입(IN/OUT)에 맞는 데이터만 필터링 후 기본 설정이 위로 오도록 정렬
            const filtered = data.filter(s => s.shipmentType === type);
            const sorted = filtered.sort((a, b) => {
                if (a.isDefault === 'Y' && b.isDefault !== 'Y') return -1;
                if (a.isDefault !== 'Y' && b.isDefault === 'Y') return 1;
                return 0;
            });
            setShipments(sorted);
        } catch (error) {
            message.error('배송지 목록을 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (visible) {
            fetchShipments();
        }
    }, [visible, type]);

    useEffect(() => {
        if (editModalVisible) {
            if (editingShipment) {
                form.setFieldsValue(editingShipment);
            } else {
                form.resetFields();
                form.setFieldsValue({
                    shipmentType: type,
                    deliveryIslandYn: 'Y',
                    isDefault: 'N',
                    shippingFee: 0,
                    returnFee: 0,
                    exchangeFee: 0,
                    deliveryIslandFee: 0
                });
            }
        }
    }, [editModalVisible, editingShipment, type, form]);

    const handleAdd = () => {
        setEditingShipment(null);
        setEditModalVisible(true);
    };

    const handleEdit = (record: Shipment) => {
        setEditingShipment(record);
        setEditModalVisible(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await shipmentService.deleteShipment(id);
            message.success('삭제되었습니다.');
            fetchShipments();
        } catch (error) {
            message.error('삭제에 실패했습니다.');
        }
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            if (editingShipment) {
                await shipmentService.updateShipment(editingShipment.id, values);
                message.success('수정되었습니다.');
            } else {
                await shipmentService.createShipment(values);
                message.success('등록되었습니다.');
            }
            setEditModalVisible(false);
            fetchShipments();
        } catch (error) {
            console.error('Validate Failed:', error);
        }
    };

    const handleAddressComplete = (data: { zipcode: string; address: string }) => {
        form.setFieldsValue({
            zipcode: data.zipcode,
            address: data.address
        });
    };

    const columns = [
        {
            title: '출고지 명칭',
            dataIndex: 'shipmentName',
            key: 'shipmentName',
            render: (text: string, record: Shipment) => (
                <Space>
                    {text}
                    {record.isDefault === 'Y' && <span style={{ fontSize: '11px', color: '#1890ff', border: '1px solid #1890ff', padding: '0 4px', borderRadius: '2px' }}>기본</span>}
                </Space>
            )
        },
        { title: '코드', dataIndex: 'shipmentCode', key: 'shipmentCode', width: 120 },
        { title: '공급자', dataIndex: 'supplierName', key: 'supplierName' },
        { title: '주소', key: 'fullAddress', render: (_: any, record: Shipment) => `(${record.zipcode}) ${record.address} ${record.addressDetail}` },
        { title: '연락처', dataIndex: 'phone', key: 'phone' },
        {
            title: '관리',
            key: 'action',
            width: 140,
            render: (_: any, record: Shipment) => (
                <Space size="small">
                    <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>수정</Button>
                    <Popconfirm title="삭제하시겠습니까?" onConfirm={() => handleDelete(record.id)}>
                        <Button icon={<DeleteOutlined />} size="small" danger>삭제</Button>
                    </Popconfirm>
                </Space>
            ),
        },
        {
            title: '선택',
            key: 'select',
            width: 70,
            render: (_: any, record: Shipment) => (
                <Button type="primary" size="small" onClick={() => onSelect(record)}>선택</Button>
            ),
        },
    ];

    return (
        <>
            <Modal
                title={`${type === 'OUT' ? '출고지' : '입고지'} 검색 및 관리`}
                open={visible}
                onCancel={onCancel}
                width={1000}
                footer={[
                    <Button key="add" type="dashed" icon={<PlusOutlined />} onClick={handleAdd} style={{ float: 'left' }}>
                        신규 등록
                    </Button>,
                    <Button key="close" onClick={onCancel}>닫기</Button>
                ]}
            >
                <Table
                    columns={columns}
                    dataSource={shipments}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 5 }}
                    size="small"
                />
            </Modal>

            <Modal
                title={`${editingShipment ? '정보 수정' : '신규 등록'}`}
                open={editModalVisible}
                onCancel={() => setEditModalVisible(false)}
                onOk={handleSave}
                width={600}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="shipmentType" hidden>
                        <Input />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="isDefault" label="기본 설정" rules={[{ required: true, message: '기본 설정 여부를 선택하세요' }]}>
                                <Radio.Group>
                                    <Radio value="Y">기본</Radio>
                                    <Radio value="N">일반</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="shipmentName" label="명칭" rules={[{ required: true, message: '명칭을 입력하세요' }]}>
                                <Input placeholder="예: 서울 제1창고" maxLength={100} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="supplierName" label="공급자명" rules={[{ required: true, message: '공급자명을 입력하세요' }]}>
                        <Input placeholder="공급사 또는 화주사명" maxLength={50} />
                    </Form.Item>

                    <Form.Item label="우편번호" required style={{ marginBottom: 8 }}>
                        <Space.Compact style={{ width: '100%' }}>
                            <Form.Item name="zipcode" noStyle rules={[{ required: true, message: '우편번호를 입력하세요' }]}>
                                <Input readOnly style={{ width: '120px' }} />
                            </Form.Item>
                            <Button icon={<SearchOutlined />} onClick={() => setAddressModalVisible(true)}>주소 검색</Button>
                        </Space.Compact>
                    </Form.Item>
                    <Form.Item name="address" label="주소" rules={[{ required: true, message: '주소를 입력하세요' }]}>
                        <Input readOnly onClick={() => setAddressModalVisible(true)} placeholder="주소 검색 버튼을 이용해 주세요" maxLength={200} />
                    </Form.Item>
                    <Form.Item name="addressDetail" label="상세주소" rules={[{ required: true, message: '상세주소를 입력하세요' }]}>
                        <Input maxLength={200} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="phone" label="전화번호" rules={[{ required: true, message: '전화번호를 입력하세요' }]}>
                                <Input placeholder="02-123-4567" maxLength={45} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="mobile" label="휴대전화">
                                <Input placeholder="010-1234-5678" maxLength={45} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        {type === 'OUT' && (
                            <>
                                <Col span={8}>
                                    <Form.Item name="shippingFee" label="기본 배송비">
                                        <InputNumber formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: '100%' }} />
                                    </Form.Item>
                                </Col>
                            </>
                        )}
                        {type === 'IN' && (
                            <>
                                <Col span={8}>
                                    <Form.Item name="returnFee" label="반품 배송비">
                                        <InputNumber formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: '100%' }} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item name="exchangeFee" label="교환 배송비">
                                        <InputNumber formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: '100%' }} />
                                    </Form.Item>
                                </Col>
                            </>
                        )}
                    </Row>
                    {type === 'OUT' && (
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="deliveryIslandYn" label="도서산간 배송">
                                    <Select options={[{ label: '가능', value: 'Y' }, { label: '불가', value: 'N' }]} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="deliveryIslandFee" label="추가 배송비">
                                    <InputNumber formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: '100%' }} />
                                </Form.Item>
                            </Col>
                        </Row>
                    )}
                </Form>
            </Modal>

            <AddressSearchModal
                open={addressModalVisible}
                onCancel={() => setAddressModalVisible(false)}
                onComplete={handleAddressComplete}
            />
        </>
    );
};

export default ShipmentSearchModal;
