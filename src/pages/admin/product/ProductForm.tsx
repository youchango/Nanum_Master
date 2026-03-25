import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Button, Select, Card, Tabs, App, Space, TreeSelect, Popconfirm, Typography, Row, Col, Radio, Tooltip, Divider } from 'antd';
import { SaveOutlined, ArrowLeftOutlined, DeleteOutlined, SearchOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';


import * as shipmentService from '@/services/admin/product/shipmentService';
import ShipmentSearchModal from './components/ShipmentSearchModal';
import type { Shipment } from '@/services/admin/product/shipmentService';

import OptionManager from '@/components/common/OptionManager';
import StockManagerModal from './components/StockManagerModal';
import ImageUploader from '@/components/common/ImageUploader';
import TextEditor from '@/components/common/TextEditor';

import { deleteMasterProduct, createProduct, updateProduct, getProduct } from '@/services/admin/product/productService';
import { getCategoryTree } from '@/services/admin/product/categoryService';
import type { ProductCategory } from '@/services/admin/product/categoryService';

const { Title } = Typography;

const ProductForm: React.FC = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEdit = !!id;
    const [form] = Form.useForm();
    const [isStockModalVisible, setIsStockModalVisible] = useState(false);
    const queryClient = useQueryClient();
    const optionYn = Form.useWatch('optionYn', form);
    const bundleShippingYn = Form.useWatch('bundleShippingYn', form);
    const deliveryType = Form.useWatch('deliveryType', form);
    const deliveryIslandYn = Form.useWatch('deliveryIslandYn', form);

    // 주소 표시용 상태
    const [outboundAddress, setOutboundAddress] = useState<string>('');
    const [inboundAddress, setInboundAddress] = useState<string>('');
    const [shipmentModalVisible, setShipmentModalVisible] = useState(false);
    const [shipmentModalType, setShipmentModalType] = useState<'IN' | 'OUT'>('OUT');

    // Fetch Categories
    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategoryTree,
    });

    // Fetch Product if Edit
    const { data: productData } = useQuery({
        queryKey: ['product', id],
        queryFn: () => getProduct(Number(id)),
        enabled: isEdit,
    });

    useEffect(() => {
        if (productData) {
            const mainImage = productData.images?.find((img: any) => img.type === 'MAIN');
            const detailImages = productData.images?.filter((img: any) => img.type === 'DETAIL') || [];

            const thumbnail = mainImage ? [{
                uid: mainImage.fileId,
                name: 'thumbnail',
                status: 'done',
                url: mainImage.imageUrl,
            }] : [];

            const images = detailImages.map((img: any) => ({
                uid: img.fileId,
                name: img.imageUrl.split('/').pop(),
                status: 'done',
                url: img.imageUrl,
            }));

            form.setFieldsValue({
                ...productData,
                categoryIds: productData.categoryId,
                thumbnail: thumbnail,
                images: images,
            });

            // Set addresses for display if available in productData
            if (productData.outboundShipment) {
                setOutboundAddress(`[${productData.outboundShipment.shipmentName}] ${productData.outboundShipment.address} ${productData.outboundShipment.addressDetail}`);
            }
            if (productData.inboundShipment) {
                setInboundAddress(`[${productData.inboundShipment.shipmentName}] ${productData.inboundShipment.address} ${productData.inboundShipment.addressDetail}`);
            }
        }
    }, [productData, form]);

    useEffect(() => {
        if (!isEdit) {
            // 신규 등록 시 기본 배송지/입고지 자동 로드
            const loadDefaults = async () => {
                try {
                    const outDefault = await shipmentService.getDefaultShipment('OUT');
                    if (outDefault) {
                        form.setFieldsValue({
                            outboundShipmentCode: outDefault.shipmentCode,
                            // 출고지에서는 배송 관련 정보만 우선 로드
                            deliveryFee: outDefault.shippingFee,
                            deliveryIslandYn: outDefault.deliveryIslandYn,
                            deliveryIslandFee: outDefault.deliveryIslandFee
                        });
                        setOutboundAddress(`[${outDefault.shipmentName}] ${outDefault.address} ${outDefault.addressDetail}`);
                    }
                    const inDefault = await shipmentService.getDefaultShipment('IN');
                    if (inDefault) {
                        form.setFieldsValue({
                            inboundShipmentCode: inDefault.shipmentCode,
                            // 입고지에서는 반품/교환 관련 정보만 우선 로드
                            returnFee: inDefault.returnFee,
                            exchangeFee: inDefault.exchangeFee
                        });
                        setInboundAddress(`[${inDefault.shipmentName}] ${inDefault.address} ${inDefault.addressDetail}`);
                    }
                } catch (error) {
                    console.error('기본 배송지 로드 실패:', error);
                }
            };
            loadDefaults();
        }
    }, [isEdit, form]);

    const mutation = useMutation<number | void, Error, any>({
        mutationFn: async (values: any) => {
            if (isEdit) {
                await updateProduct(Number(id), values);
                return;
            }
            return await createProduct(values);
        },
        onSuccess: () => {
            message.success(isEdit ? '상품이 수정되었습니다.' : '상품이 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            navigate('/admin/products');
        },
        onError: (error: any) => {
            message.error(`저장 실패: ${error.message}`);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteMasterProduct(Number(id)),
        onSuccess: () => {
            message.success('상품 원본이 영구 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            navigate('/admin/products');
        },
        onError: (error: any) => {
            message.error(`삭제 실패: ${error.message || '오류가 발생했습니다.'}`);
        },
    });

    const handleDelete = () => {
        deleteMutation.mutate();
    };

    const openShipmentModal = (type: 'IN' | 'OUT') => {
        setShipmentModalType(type);
        setShipmentModalVisible(true);
    };

    const handleShipmentSelect = (shipment: Shipment) => {
        const addressText = `[${shipment.shipmentName}] ${shipment.address} ${shipment.addressDetail}`;
        if (shipmentModalType === 'OUT') {
            form.setFieldsValue({ outboundShipmentCode: shipment.shipmentCode });
            setOutboundAddress(addressText);
        } else {
            form.setFieldsValue({ inboundShipmentCode: shipment.shipmentCode });
            setInboundAddress(addressText);
        }
        setShipmentModalVisible(false);
    };

    const applyShipmentPolicy = async (type: 'IN' | 'OUT') => {
        const code = form.getFieldValue(type === 'OUT' ? 'outboundShipmentCode' : 'inboundShipmentCode');
        if (!code) {
            message.warning(`${type === 'OUT' ? '출고지' : '입고지'}를 먼저 선택해 주세요.`);
            return;
        }

        try {
            const shipments = await shipmentService.getShipments();
            const shipment = shipments.find(s => s.shipmentCode === code);

            if (shipment) {
                if (type === 'OUT') {
                    form.setFieldsValue({
                        deliveryFee: shipment.shippingFee,
                        deliveryIslandYn: shipment.deliveryIslandYn,
                        deliveryIslandFee: shipment.deliveryIslandFee
                    });
                    message.success('출고지 배송 정책이 반영되었습니다.');
                } else {
                    form.setFieldsValue({
                        returnFee: shipment.returnFee,
                        exchangeFee: shipment.exchangeFee
                    });
                    message.success('입고지 반품/교환 정책이 반영되었습니다.');
                }
            }
        } catch (error) {
            message.error('정책을 가져오는 중 오류가 발생했습니다.');
        }
    };

    const onFinish = (values: any) => {
        const thumbnailPayload = values.thumbnail?.[0] ? {
            fileId: values.thumbnail[0].uid.startsWith('rc-upload') ? null : values.thumbnail[0].uid,
            imageUrl: values.thumbnail[0].url || values.thumbnail[0].response?.url,
            type: 'MAIN',
            displayOrder: 0
        } : null;

        const detailImagesPayload = values.images?.map((img: any, index: number) => ({
            fileId: img.uid.startsWith('rc-upload') ? null : img.uid,
            imageUrl: img.url || img.response?.url,
            type: 'DETAIL',
            displayOrder: index + 1
        })) || [];

        const apiImages = [];
        if (thumbnailPayload) apiImages.push(thumbnailPayload);
        apiImages.push(...detailImagesPayload);

        // 숫자 필드 정제 (콤마 제거 및 숫자로 변환)
        const sanitizeNumber = (val: any) => {
            if (val === null || val === undefined || val === '') return null;
            if (typeof val === 'number') return val;
            const sanitized = val.toString().replace(/,/g, '');
            return isNaN(Number(sanitized)) ? 0 : Number(sanitized);
        };

        const payload = {
            ...values,
            deliveryMinOrderFee: sanitizeNumber(values.deliveryMinOrderFee),
            deliveryFee: sanitizeNumber(values.deliveryFee),
            returnFee: sanitizeNumber(values.returnFee),
            exchangeFee: sanitizeNumber(values.exchangeFee),
            deliveryIslandFee: sanitizeNumber(values.deliveryIslandFee),
            deliveryRules: values.deliveryRules?.map((rule: any) => ({
                ...rule,
                deliveryFee: sanitizeNumber(rule.deliveryFee)
            })),
            images: apiImages,
            optionYn: values.optionYn || 'N',
        };
        delete payload.thumbnail;
        mutation.mutate(payload);
    };

    const renderCategoryTree = (nodes: ProductCategory[]): any[] => {
        return nodes.map(node => ({
            value: node.categoryId,
            title: node.categoryName,
            children: node.children ? renderCategoryTree(node.children) : undefined,
        }));
    };

    return (
        <div>
            <Card
                title={<Title level={2} style={{ margin: 0 }}>{isEdit ? "상품 수정" : "상품 등록"}</Title>}
                extra={
                    <Space>
                        {isEdit && (
                            <Popconfirm
                                title="상품 마스터 영구 삭제"
                                description="이 상품을 삭제하면 모든 관리 사이트에서 완전히 삭제됩니다. 진행하시겠습니까?"
                                onConfirm={handleDelete}
                                okText="삭제"
                                cancelText="취소"
                                okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
                            >
                                <Button danger icon={<DeleteOutlined />}>
                                    상품 원본 완전 삭제
                                </Button>
                            </Popconfirm>
                        )}
                        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/products')}>
                            목록으로
                        </Button>
                        <Button type="primary" icon={<SaveOutlined />} onClick={form.submit} loading={mutation.isPending}>
                            저장
                        </Button>
                    </Space>
                }
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{ status: 'SALE', mapPrice: 0, supplyPrice: 0, optionYn: 'N', safetyStock: 0, reviewYn: 'Y', deliveryWay: '택배', deliveryArea: '전국', deliveryType: 'FREE', bundleShippingYn: 'Y', deliveryPolicyType: 'MAX', deliveryIslandYn: 'Y' }}
                >
                    <Tabs
                        defaultActiveKey="1"
                        type="card"
                        items={[
                            {
                                key: '1',
                                label: '기본 정보',
                                children: (
                                    <Card>
                                        <Form.Item name="categoryIds" label="카테고리" rules={[{ required: true, message: '카테고리를 선택하세요' }]}>
                                            <TreeSelect
                                                treeData={categories ? renderCategoryTree(categories) : []}
                                                placeholder="카테고리 다중 선택"
                                                treeDefaultExpandAll
                                                treeCheckable={true}
                                            />
                                        </Form.Item>
                                        <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                            <Form.Item name="name" label="상품명" rules={[{ required: true, message: '상품명을 입력하세요' }]} style={{ flex: 1, minWidth: 300 }}>
                                                <Input />
                                            </Form.Item>
                                            <Form.Item name="brandName" label="브랜드명" rules={[{ required: true, message: '브랜드명을 입력하세요' }]}>
                                                <Input placeholder="브랜드명 입력" />
                                            </Form.Item>
                                        </Space>
                                        <Space wrap>
                                            <Form.Item name="supplyPrice" label="공급가" rules={[{ required: true }]}>
                                                <InputNumber formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value!.replace(/\₩\s?|(,*)/g, '')} style={{ width: 140 }} />
                                            </Form.Item>
                                            <Form.Item name="mapPrice" label="최저판매가(지도가)" rules={[{ required: true }]}>
                                                <InputNumber formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value!.replace(/\₩\s?|(,*)/g, '')} style={{ width: 140 }} />
                                            </Form.Item>
                                            <Form.Item name="retailPrice" label="소비자가" rules={[{ required: true }]}>
                                                <InputNumber formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value!.replace(/\₩\s?|(,*)/g, '')} style={{ width: 140 }} />
                                            </Form.Item>
                                            <Form.Item name="suggestedPrice" label="권장판매가" rules={[{ required: true }]}>
                                                <InputNumber formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value!.replace(/\₩\s?|(,*)/g, '')} style={{ width: 140 }} />
                                            </Form.Item>
                                        </Space>
                                        <Form.Item name="status" label="판매 상태" rules={[{ required: true }]}>
                                            <Select>
                                                <Select.Option value="SALE">판매중</Select.Option>
                                                <Select.Option value="STOP">판매중지</Select.Option>
                                                <Select.Option value="SOLD_OUT">품절</Select.Option>
                                            </Select>
                                        </Form.Item>
                                        <Form.Item name="thumbnail" label="대표 이미지 (썸네일)" getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}>
                                            <ImageUploader maxCount={1} referenceId={id || 'TEMP'} referenceType="PRODUCT" />
                                        </Form.Item>
                                        <Form.Item name="images" label="상세 이미지" getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}>
                                            <ImageUploader maxCount={10} referenceId={id || 'TEMP'} referenceType="PRODUCT" />
                                        </Form.Item>
                                    </Card>
                                )
                            },
                            {
                                key: '2',
                                label: '옵션 / 재고',
                                children: (
                                    <>
                                        <Card title="옵션 설정">
                                            <Form.Item name="optionYn" label="옵션 사용 여부">
                                                <Select style={{ width: 120 }}>
                                                    <Select.Option value="Y">사용</Select.Option>
                                                    <Select.Option value="N">사용 안함</Select.Option>
                                                </Select>
                                            </Form.Item>
                                            {optionYn === 'Y' && (
                                                <Card title="옵션 목록" style={{ marginTop: 16 }}>
                                                    <OptionManager />
                                                </Card>
                                            )}
                                        </Card>
                                        <Card title="재고 관리" extra={isEdit && <Button type="primary" onClick={() => setIsStockModalVisible(true)}>재고 관리</Button>} style={{ marginTop: 16 }}>
                                            <Space wrap size="large">
                                                {optionYn === 'N' && (
                                                    <Form.Item name="stockQuantity" label="현재 재고">
                                                        <InputNumber disabled formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: 140 }} />
                                                    </Form.Item>
                                                )}
                                                <Form.Item name="safetyStock" label="안전 재고" rules={[{ required: true, message: '안전 재고를 입력하세요' }]}>
                                                    <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} style={{ width: 140 }} />
                                                </Form.Item>
                                            </Space>
                                        </Card>
                                    </>
                                )
                            },
                            {
                                key: '3',
                                label: '출고지/배송/리뷰 설정',
                                children: (
                                    <>
                                        <Card title="출고지/입고지 설정" size="small" style={{ marginBottom: 16 }}>
                                            <Row gutter={16}>
                                                <Col span={12}>
                                                    <Form.Item label="출고지 (배송지)" required>
                                                        <Form.Item name="outboundShipmentCode" rules={[{ required: true, message: '출고지를 선택하세요' }]} style={{ marginBottom: 0 }}>
                                                            <Input type="hidden" />
                                                        </Form.Item>
                                                        <Space.Compact style={{ width: '100%' }}>
                                                            <Input value={outboundAddress} placeholder="출고지를 검색해 주세요" readOnly />
                                                            <Button icon={<SearchOutlined />} onClick={() => openShipmentModal('OUT')}>검색</Button>
                                                            <Button onClick={() => applyShipmentPolicy('OUT')} title="해당 출고지의 배송정책 적용">정책적용</Button>
                                                        </Space.Compact>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={12}>
                                                    <Form.Item label="입고지 (반품지)" required>
                                                        <Form.Item name="inboundShipmentCode" rules={[{ required: true, message: '입고지를 선택하세요' }]} style={{ marginBottom: 0 }}>
                                                            <Input type="hidden" />
                                                        </Form.Item>
                                                        <Space.Compact style={{ width: '100%' }}>
                                                            <Input value={inboundAddress} placeholder="입고지를 검색해 주세요" readOnly />
                                                            <Button icon={<SearchOutlined />} onClick={() => openShipmentModal('IN')}>검색</Button>
                                                            <Button onClick={() => applyShipmentPolicy('IN')} title="해당 입고지의 반품정책 적용">정책적용</Button>
                                                        </Space.Compact>
                                                    </Form.Item>
                                                </Col>
                                            </Row>
                                        </Card>
                                        <Card title="배송 정책" size="small" style={{ marginBottom: 16 }}>
                                            <Divider titlePlacement="left" style={{ marginTop: 0 }}>배송 기본 정보</Divider>
                                            <Row gutter={24}>
                                                <Col span={12}>
                                                    <Form.Item name="deliveryWay" label="배송방법" rules={[{ required: true, message: '배송방법을 선택하세요' }]}>
                                                        <Select options={[{ label: '택배', value: '택배' }, { label: '우편(소포/등기)', value: '우편' }, { label: '직접전달(화물)', value: '직접전달' }, { label: '퀵서비스', value: '퀵서비스' }, { label: '배송필요없음', value: '배송필요없음' }, { label: '상담예약', value: '상담예약' }]} />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={12}>
                                                    <Form.Item name="deliveryArea" label="배송지역" rules={[{ required: true, message: '배송지역을 선택하세요' }]}>
                                                        <Select options={[
                                                            { label: '전국', value: '전국' },
                                                            { label: '전국(제주/도서 제외)', value: '전국(제주/도서산간지역 제외)' }, { label: '서울/경기', value: '서울/경기' },
                                                            { label: '서울', value: '서울' }, { label: '인천', value: '인천' }, { label: '광주', value: '광주' }, { label: '대구', value: '대구' }, { label: '부산', value: '부산' }, { label: '울산', value: '울산' },
                                                            { label: '경기', value: '경기' }, { label: '강원', value: '강원' }, { label: '충남', value: '충남' }, { label: '충북', value: '충북' }, { label: '경남', value: '경남' }, { label: '경북', value: '경북' },
                                                            { label: '전남', value: '전남' }, { label: '전북', value: '전북' }, { label: '제주', value: '제주' }
                                                        ]} />
                                                    </Form.Item>
                                                </Col>
                                            </Row>

                                            <Divider titlePlacement="left">배송비 정책 설정</Divider>
                                            <div style={{ padding: '16px', background: '#f9f9f9', borderRadius: '8px', marginBottom: 24 }}>
                                                <Row gutter={24}>
                                                    <Col span={12}>
                                                        <Form.Item name="deliveryType" label={<Typography.Text strong>기본 배송비 정책</Typography.Text>} rules={[{ required: true, message: '배송비정책을 선택하세요' }]}>
                                                            <Select size="large" options={[
                                                                { label: '무료', value: 'FREE' },
                                                                { label: '유료', value: 'PAY' },
                                                                { label: '조건부 무료', value: 'COND' },
                                                                { label: '수량별 반복', value: 'REPEAT' },
                                                                { label: '수량별 구간', value: 'SECTION' }
                                                            ]} />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={12}>
                                                        {deliveryType === 'COND' && (
                                                            <Form.Item name="deliveryMinOrderFee" label="조건부 무료 최소 주문 금액" rules={[{ required: true, message: '금액을 입력하세요' }]}>
                                                                <Space.Compact style={{ width: '100%' }}>
                                                                    <InputNumber size="large" min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} style={{ width: '100%' }} />
                                                                    <Button size="large" disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원 이상 무료</Button>
                                                                </Space.Compact>
                                                            </Form.Item>
                                                        )}
                                                    </Col>
                                                </Row>

                                                {(deliveryType === 'REPEAT' || deliveryType === 'SECTION') && (
                                                    <div style={{ marginTop: 8, padding: '16px', background: '#fff', border: '1px solid #eee', borderRadius: '8px' }}>
                                                        <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
                                                            {deliveryType === 'REPEAT' ? '※ 설정한 수량 단위마다 배송비가 반복해서 부과됩니다.' : '※ 주문 수량 구간에 따라 다른 배송비를 설정할 수 있습니다.'}
                                                        </Typography.Text>
                                                        <Form.List name="deliveryRules">
                                                            {(fields, { add, remove }) => (
                                                                <>
                                                                    {fields.map(({ key, name, ...restField }) => (
                                                                        <Space key={key} style={{ display: 'flex', marginBottom: 12 }} align="baseline">
                                                                            <Form.Item
                                                                                {...restField}
                                                                                name={[name, 'minQuantity']}
                                                                                label={deliveryType === 'REPEAT' ? '반복 단위' : '최소 수량'}
                                                                                rules={[{ required: true, message: '필수' }]}
                                                                            >
                                                                                <Space.Compact>
                                                                                    <InputNumber min={1} />
                                                                                    <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>개</Button>
                                                                                </Space.Compact>
                                                                            </Form.Item>
                                                                            {deliveryType === 'SECTION' && (
                                                                                <Form.Item
                                                                                    {...restField}
                                                                                    name={[name, 'maxQuantity']}
                                                                                    label="최대 수량"
                                                                                >
                                                                                    <Space.Compact>
                                                                                        <InputNumber min={1} placeholder="무제한" />
                                                                                        <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>개</Button>
                                                                                    </Space.Compact>
                                                                                </Form.Item>
                                                                            )}
                                                                            <Form.Item
                                                                                {...restField}
                                                                                name={[name, 'deliveryFee']}
                                                                                label="배송비"
                                                                                rules={[{ required: true, message: '필수' }]}
                                                                            >
                                                                                <Space.Compact>
                                                                                    <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} />
                                                                                    <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원</Button>
                                                                                </Space.Compact>
                                                                            </Form.Item>
                                                                            {deliveryType === 'SECTION' && (
                                                                                <Button type="text" danger onClick={() => remove(name)} icon={<DeleteOutlined />} />
                                                                            )}
                                                                        </Space>
                                                                    ))}
                                                                    {deliveryType === 'SECTION' && (
                                                                        <Button type="dashed" onClick={() => add()} block icon={<SearchOutlined />} style={{ marginTop: 8 }}>
                                                                            수량 구간 추가
                                                                        </Button>
                                                                    )}
                                                                    {deliveryType === 'REPEAT' && fields.length === 0 && (
                                                                        <Button type="dashed" onClick={() => add()} block icon={<SearchOutlined />} style={{ marginTop: 8 }}>
                                                                            반복 단위 설정 추가
                                                                        </Button>
                                                                    )}
                                                                </>
                                                            )}
                                                        </Form.List>
                                                    </div>
                                                )}
                                            </div>

                                            <Row gutter={24}>
                                                <Col span={8}>
                                                    <Form.Item name="bundleShippingYn" label="묶음배송 가능 여부">
                                                        <Radio.Group optionType="button" buttonStyle="solid">
                                                            <Radio value="Y">가능</Radio>
                                                            <Radio value="N">불가</Radio>
                                                        </Radio.Group>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={8}>
                                                    <Form.Item
                                                        name="deliveryPolicyType"
                                                        label={
                                                            <Space>
                                                                묶음배송 계산 기준
                                                                <Tooltip title="여러 상품 주문 시, 배송비가 가장 높은 상품의 기준을 따르거나 낮은 기준을 따르도록 설정합니다.">
                                                                    <QuestionCircleOutlined />
                                                                </Tooltip>
                                                            </Space>
                                                        }
                                                    >
                                                        <Select
                                                            disabled={bundleShippingYn !== 'Y'}
                                                            options={[{ label: '최대값 (MAX)', value: 'MAX' }, { label: '최소값 (MIN)', value: 'MIN' }]}
                                                            placeholder="묶음배송 시 활성화"
                                                        />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={8}>
                                                    {bundleShippingYn === 'Y' && (
                                                        <div style={{ marginTop: 30, color: '#fa8c16' }}>
                                                            <Typography.Text type="warning" style={{ fontSize: '12px' }}>* 선택한 기준(MAX/MIN)으로 배송비가 1회 부과됩니다.</Typography.Text>
                                                        </div>
                                                    )}
                                                </Col>
                                            </Row>

                                            <Divider titlePlacement="left">배송비 및 CS 비용 상세</Divider>
                                            <Row gutter={24}>
                                                <Col span={8}>
                                                    <Form.Item name="deliveryFee" label="기본 배송비" extra="일반 배송 시 적용되는 금액입니다.">
                                                        <Space.Compact style={{ width: '100%' }}>
                                                            <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} style={{ width: '100%' }} />
                                                            <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원</Button>
                                                        </Space.Compact>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={8}>
                                                    <Form.Item name="returnFee" label="반품 배송비(편도)">
                                                        <Space.Compact style={{ width: '100%' }}>
                                                            <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} style={{ width: '100%' }} />
                                                            <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원</Button>
                                                        </Space.Compact>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={8}>
                                                    <Form.Item name="exchangeFee" label="교환 배송비(왕복)">
                                                        <Space.Compact style={{ width: '100%' }}>
                                                            <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} style={{ width: '100%' }} />
                                                            <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원</Button>
                                                        </Space.Compact>
                                                    </Form.Item>
                                                </Col>
                                            </Row>

                                            <Divider titlePlacement="left">지역별 추가 배송비</Divider>
                                            <Row gutter={24} align="middle">
                                                <Col span={8}>
                                                    <Form.Item name="deliveryIslandYn" label="제주/도서산간 배송 가능 여부" style={{ marginBottom: 0 }}>
                                                        <Radio.Group optionType="button" buttonStyle="solid">
                                                            <Radio value="Y">가능</Radio>
                                                            <Radio value="N">불가</Radio>
                                                        </Radio.Group>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={10}>
                                                    {deliveryIslandYn === 'Y' && (
                                                        <Form.Item name="deliveryIslandFee" label="제주/도서산간 추가 배송비" style={{ marginBottom: 0 }}>
                                                            <Space.Compact style={{ width: '100%' }}>
                                                                <InputNumber min={0} formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value?.replace(/,/g, '') as any} style={{ width: '100%' }} />
                                                                <Button disabled style={{ color: 'rgba(0, 0, 0, 0.45)', cursor: 'default', background: '#f5f5f5' }}>원</Button>
                                                            </Space.Compact>
                                                        </Form.Item>
                                                    )}
                                                </Col>
                                            </Row>
                                        </Card>
                                        <Card title="리뷰 정책" size="small">
                                            <Form.Item name="reviewYn" label="리뷰 작성 가능 여부">
                                                <Radio.Group><Radio value="Y">가능</Radio><Radio value="N">불가</Radio></Radio.Group>
                                            </Form.Item>
                                        </Card>
                                    </>
                                )
                            },
                            {
                                key: '4',
                                label: '상세 설명',
                                children: (
                                    <Card>
                                        <Form.Item name="description" initialValue="">
                                            <TextEditor />
                                        </Form.Item>
                                    </Card>
                                )
                            }
                        ]}
                    />
                </Form>
            </Card>

            <ShipmentSearchModal
                visible={shipmentModalVisible}
                type={shipmentModalType}
                onCancel={() => setShipmentModalVisible(false)}
                onSelect={handleShipmentSelect}
            />

            {isEdit && (
                <StockManagerModal
                    open={isStockModalVisible}
                    onClose={() => setIsStockModalVisible(false)}
                    productId={Number(id)}
                    productName={form.getFieldValue('name')}
                    brandName={form.getFieldValue('brandName')}
                    optionYn={optionYn}
                    stockQuantity={productData?.stockQuantity || 0}
                    options={productData?.options}
                />
            )}
        </div>
    );
};

export default ProductForm;
