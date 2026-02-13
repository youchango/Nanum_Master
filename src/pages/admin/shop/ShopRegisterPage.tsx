import React, { useEffect } from 'react';
import { Form, Input, Button, Select, Card, message, Row, Col } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shopService } from '../../../services/admin/shop/shopService';
import type { ShopDTO } from '../../../services/admin/shop/shopService';

const { Option } = Select;

const ShopRegisterPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: shopData } = useQuery({
        queryKey: ['shop', id],
        queryFn: () => shopService.getDetail(Number(id)),
        enabled: isEditMode
    });

    useEffect(() => {
        if (shopData?.data) {
            form.setFieldsValue(shopData.data);
        }
    }, [shopData, form]);

    const createMutation = useMutation({
        mutationFn: (data: ShopDTO) => shopService.create(data),
        onSuccess: () => {
            message.success('상점이 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['shops'] });
            navigate('/admin/shops');
        },
        onError: () => {
            message.error('상점 등록에 실패했습니다.');
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: ShopDTO) => shopService.update(Number(id), data),
        onSuccess: () => {
            message.success('상점이 수정되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['shops'] });
            navigate('/admin/shops');
        },
        onError: () => {
            message.error('상점 수정에 실패했습니다.');
        }
    });

    const onFinish = (values: any) => {
        if (isEditMode) {
            updateMutation.mutate(values);
        } else {
            createMutation.mutate(values);
        }
    };

    return (
        <Card title={isEditMode ? '상점 수정' : '상점 등록'} bordered={false}>
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{
                    shopStatus: 'OK',
                    shopMode: 'RUN',
                    shopType: 'MALL'
                }}
            >
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item name="siteCd" label="사이트 코드" rules={[{ required: true }]}>
                            <Input disabled={isEditMode} placeholder="예: SITECD000001" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopName" label="상점명" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopType" label="상점 타입" rules={[{ required: true }]}>
                            <Select>
                                <Option value="MALL">쇼핑몰</Option>
                                <Option value="PARTNER">파트너</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopStatus" label="상태" rules={[{ required: true }]}>
                            <Select>
                                <Option value="OK">정상</Option>
                                <Option value="STOP">정지</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopMode" label="운영 모드" rules={[{ required: true }]}>
                            <Select>
                                <Option value="RUN">운영</Option>
                                <Option value="DEV">개발</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopDomain" label="도메인">
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                {/* Additional Fields (Optional for MVP, but matching DTO) */}
                <h3>사업자 정보</h3>
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item name="shopCorp" label="법인명/상호">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopBsn" label="사업자등록번호">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopDamName" label="담당자명">
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <Button onClick={() => navigate('/admin/shops')} style={{ marginRight: 8 }}>
                        취소
                    </Button>
                    <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                        {isEditMode ? '수정' : '등록'}
                    </Button>
                </div>
            </Form>
        </Card>
    );
};

export default ShopRegisterPage;
