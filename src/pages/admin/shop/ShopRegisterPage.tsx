import React, { useEffect } from 'react';
import { Form, Input, Button, Select, Card, message, Row, Col, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shopService } from '@/services/admin/shop/shopService';
import type { ShopDTO } from '@/services/admin/shop/shopService';
import { DeleteOutlined } from '@ant-design/icons';

const { Option } = Select;

const ShopRegisterPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const queryClient = useQueryClient();
    const { Title } = Typography;

    const { data: shopData } = useQuery({
        queryKey: ['shop', id],
        queryFn: async () => {
            const res = await shopService.getDetail(Number(id));
            return res.data?.data?.data || res.data?.data || res.data; // Handle ApiResponse wrapper from ResponseEntity
        },
        enabled: isEditMode
    });

    useEffect(() => {
        if (shopData) {
            form.setFieldsValue(shopData);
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

    const deleteMutation = useMutation({
        mutationFn: () => shopService.delete(Number(id)),
        onSuccess: () => {
            message.success('상점이 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['shops'] });
            navigate('/admin/shops');
        },
        onError: () => {
            message.error('상점 삭제에 실패했습니다.');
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
        <Card
            title={<Title level={2} style={{ margin: 0 }}>{isEditMode ? '상점 수정' : '상점 등록'}</Title>}
            variant="borderless"
        >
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

                {/* 기본 상점 연락처 & 주소 정보 */}
                <h3>상점 연락처 및 주소 정보</h3>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item name="shopPhone" label="대표 전화번호">
                            <Input placeholder="02-1234-5678" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopFax" label="대표 팩스번호">
                            <Input placeholder="02-1234-5679" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopZipcode" label="우편번호">
                            <Input placeholder="12345" />
                        </Form.Item>
                    </Col>
                    <Col span={16}>
                        <Form.Item name="shopAddr1" label="기본 주소">
                            <Input placeholder="서울특별시 강남구 테헤란로 123" />
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                        <Form.Item name="shopAddr2" label="상세 주소">
                            <Input placeholder="건물명, 층 등 상세 주소" />
                        </Form.Item>
                    </Col>
                </Row>

                {/* 사업자 정보 */}
                <h3 style={{ marginTop: 24 }}>사업자 정보</h3>
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item name="shopCorp" label="법인명/상호">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopBsn" label="사업자등록번호">
                            <Input placeholder="123-45-67890" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopPsn" label="통신판매업신고번호">
                            <Input placeholder="제2026-서울강남-1234호" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopUptae" label="업태">
                            <Input placeholder="도소매" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopUpjong" label="업종">
                            <Input placeholder="전자상거래" />
                        </Form.Item>
                    </Col>
                </Row>

                {/* 담당자 정보 */}
                <h3 style={{ marginTop: 24 }}>상점 담당자 정보</h3>
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item name="shopDamName" label="담당자명">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopDamPosition" label="담당자 직급">
                            <Input placeholder="과장, 팀장 등" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopDamPhone" label="담당자 연락처">
                            <Input placeholder="010-1234-5678" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopDamEmail" label="담당자 이메일" rules={[{ type: 'email' }]}>
                            <Input placeholder="example@email.com" />
                        </Form.Item>
                    </Col>
                </Row>

                {/* 정산 계좌 정보 */}
                <h3 style={{ marginTop: 24 }}>정산 계좌 정보</h3>
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item name="shopBankName" label="은행명">
                            <Input placeholder="국민은행" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopBankAccountName" label="예금주">
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="shopBankAccountNum" label="계좌번호">
                            <Input placeholder="- 없이 숫자만 입력" />
                        </Form.Item>
                    </Col>
                </Row>

                {/* 포인트 정책 정보 */}
                <h3 style={{ marginTop: 24 }}>포인트 정책 설정</h3>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item name="shopSetProductUseMaxPoint" label="상품별 최대 사용 가능 포인트 (Max)">
                            <Input type="number" placeholder="0" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="shopSetProductAccPoint" label="상품 적립 가능 포인트">
                            <Input type="number" placeholder="0" />
                        </Form.Item>
                    </Col>
                </Row>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
                    <div>
                        {isEditMode && (
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => {
                                    if (window.confirm('정말 이 상점을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) {
                                        deleteMutation.mutate();
                                    }
                                }}
                                loading={deleteMutation.isPending}
                            >
                                상점 삭제
                            </Button>
                        )}
                    </div>
                    <div>
                        <Button onClick={() => navigate('/admin/shops')} style={{ marginRight: 8 }}>
                            목록으로
                        </Button>
                        <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                            {isEditMode ? '수정 사항 저장' : '새 상점 등록'}
                        </Button>
                    </div>
                </div>
            </Form>
        </Card>
    );
};

export default ShopRegisterPage;
