import React, { useEffect } from 'react';
import { Form, Input, InputNumber, Button, Select, Card, Tabs, message, Space, TreeSelect } from 'antd';
import { SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import PageHeader from '../../../components/common/PageHeader';
import OptionManager from '../../../components/common/OptionManager';
import ImageUploader from '../../../components/common/ImageUploader';
import TextEditor from '../../../components/common/TextEditor';

import { createProduct, updateProduct, getProduct } from '../../../services/admin/product/productService';
import { getCategoryTree } from '../../../services/admin/product/categoryService';
import type { ProductCategory } from '../../../services/admin/product/categoryService';

const { TabPane } = Tabs;

const ProductForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEdit = !!id;
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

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
            // Transform images for Uploader
            const images = productData.images?.map((img: any) => ({
                uid: img.imageUrl, // just unique
                name: 'image',
                status: 'done',
                url: img.imageUrl,
                type: img.type,
                displayOrder: img.displayOrder
            })) || [];

            // Transform thumbnail
            const thumbnail = productData.thumbnailUrl ? [{
                uid: 'thumb',
                name: 'thumbnail',
                status: 'done',
                url: productData.thumbnailUrl
            }] : [];

            form.setFieldsValue({
                ...productData,
                thumbnail: thumbnail,
                images: images,
            });
        }
    }, [productData, form]);

    const mutation = useMutation({
        mutationFn: (values: any) => {
            if (isEdit) return updateProduct(Number(id), values);
            return createProduct(values).then(() => { });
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

    const onFinish = (values: any) => {
        // Transform Data for API
        const payload = {
            ...values,
            thumbnailUrl: values.thumbnail?.[0]?.url || '',
            images: values.images?.map((img: any, index: number) => ({
                imageUrl: img.url || img.response?.url, // Adapt based on actual upload response
                type: index === 0 ? 'MAIN' : 'DETAIL', // Logic needed: or use manual type selection
                displayOrder: index
            })) || [],
            // Options are already in correct format from OptionManager
        };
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
        <div style={{ padding: '24px' }}>
            <PageHeader
                title={isEdit ? "상품 수정" : "상품 등록"}
                extra={
                    <Space>
                        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/products')}>
                            목록으로
                        </Button>
                        <Button type="primary" icon={<SaveOutlined />} onClick={form.submit} loading={mutation.isPending}>
                            저장
                        </Button>
                    </Space>
                }
            />

            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{ status: 'SALE', price: 0, salePrice: 0 }}
            >
                <Tabs defaultActiveKey="1" type="card">
                    <TabPane tab="기본 정보" key="1">
                        <Card>
                            <Form.Item
                                name="categoryId"
                                label="카테고리"
                                rules={[{ required: true, message: '카테고리를 선택하세요' }]}
                            >
                                <TreeSelect
                                    treeData={categories ? renderCategoryTree(categories) : []}
                                    placeholder="카테고리 선택"
                                    treeDefaultExpandAll
                                />
                            </Form.Item>

                            <Form.Item
                                name="name"
                                label="상품명"
                                rules={[{ required: true, message: '상품명을 입력하세요' }]}
                            >
                                <Input />
                            </Form.Item>

                            <Space>
                                <Form.Item
                                    name="price"
                                    label="정상가"
                                    rules={[{ required: true }]}
                                >
                                    <InputNumber
                                        formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                        parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                        style={{ width: 200 }}
                                    />
                                </Form.Item>
                                <Form.Item
                                    name="salePrice"
                                    label="판매가"
                                    rules={[{ required: true }]}
                                >
                                    <InputNumber
                                        formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                        parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                        style={{ width: 200 }}
                                    />
                                </Form.Item>
                            </Space>

                            <Form.Item
                                name="status"
                                label="판매 상태"
                                rules={[{ required: true }]}
                            >
                                <Select>
                                    <Select.Option value="SALE">판매중</Select.Option>
                                    <Select.Option value="STOP">판매중지</Select.Option>
                                    <Select.Option value="SOLD_OUT">품절</Select.Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="thumbnail"
                                label="대표 이미지 (썸네일)"
                                valuePropName="fileList"
                                getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}
                            >
                                <ImageUploader maxCount={1} />
                            </Form.Item>
                        </Card>
                    </TabPane>

                    <TabPane tab="옵션 / 재고" key="2">
                        <Card title="옵션 목록">
                            <OptionManager />
                        </Card>
                    </TabPane>

                    <TabPane tab="상세 설명" key="3">
                        <Card>
                            <Form.Item name="description">
                                <TextEditor />
                            </Form.Item>
                        </Card>
                        <Card title="상세 이미지" style={{ marginTop: 16 }}>
                            <Form.Item
                                name="images"
                                valuePropName="fileList"
                                getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}
                            >
                                <ImageUploader maxCount={10} />
                            </Form.Item>
                        </Card>
                    </TabPane>
                </Tabs>
            </Form>
        </div>
    );
};

export default ProductForm;
