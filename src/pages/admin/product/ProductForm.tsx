import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Button, Select, Card, Tabs, App, Space, TreeSelect, Popconfirm, Typography } from 'antd';
import { SaveOutlined, ArrowLeftOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';


import OptionManager from '@/components/common/OptionManager';
import StockManagerModal from './components/StockManagerModal';
import ImageUploader from '@/components/common/ImageUploader';
import TextEditor from '@/components/common/TextEditor';

import { deleteMasterProduct, createProduct, updateProduct, getProduct } from '@/services/admin/product/productService';
import { getCategoryTree } from '@/services/admin/product/categoryService';
import type { ProductCategory } from '@/services/admin/product/categoryService';

const ProductForm: React.FC = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEdit = !!id;
    const [form] = Form.useForm();
    const [isStockModalVisible, setIsStockModalVisible] = useState(false);
    const queryClient = useQueryClient();
    const { Title } = Typography;
    const optionYn = Form.useWatch('optionYn', form);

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
            // 백엔드의 images 리스트(MAIN, DETAIL)를 형태에 맞게 분리
            const mainImage = productData.images?.find((img: any) => img.type === 'MAIN');
            const detailImages = productData.images?.filter((img: any) => img.type === 'DETAIL') || [];

            const thumbnail = mainImage ? [{
                uid: mainImage.fileId, // fileId 보존
                name: 'thumbnail',
                status: 'done',
                url: mainImage.imageUrl,
                type: mainImage.type,
                displayOrder: mainImage.displayOrder
            }] : [];

            // Transform images for Uploader
            const images = detailImages.map((img: any) => ({
                uid: img.fileId, // fileId를 uid로 보존
                name: img.imageUrl.split('/').pop(),
                status: 'done',
                url: img.imageUrl,
                type: img.type,
                displayOrder: img.displayOrder
            }));

            form.setFieldsValue({
                ...productData,
                categoryIds: productData.categoryId, // 백엔드 응답(List<Long>)을 폼 필드와 매핑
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

    const onFinish = (values: any) => {
        // Transform Data for API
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

        // 두 이미지 배열을 하나로 합침
        const apiImages = [];
        if (thumbnailPayload) apiImages.push(thumbnailPayload);
        apiImages.push(...detailImagesPayload);

        const payload = {
            ...values,
            images: apiImages,
            optionYn: values.optionYn || 'N',
            options: values.options?.map((opt: any) => {
                const newOpt = { ...opt };
                delete newOpt.stockQuantity; // 옵션 재고 보호
                return newOpt;
            })
        };
        // 불필요한 필드 제거
        delete payload.thumbnail;
        delete payload.thumbnailUrl;
        delete payload.stockQuantity; // 단품 재고 보호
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
                initialValues={{ status: 'SALE', mapPrice: 0, supplyPrice: 0, optionYn: 'N', safetyStock: 0 }}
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
                                    <Form.Item
                                        name="categoryIds"
                                        label="카테고리"
                                        rules={[{ required: true, message: '카테고리를 선택하세요' }]}
                                    >
                                        <TreeSelect
                                            treeData={categories ? renderCategoryTree(categories) : []}
                                            placeholder="카테고리 다중 선택"
                                            treeDefaultExpandAll
                                            treeCheckable={true}
                                        />
                                    </Form.Item>

                                    <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                        <Form.Item
                                            name="name"
                                            label="상품명"
                                            rules={[{ required: true, message: '상품명을 입력하세요' }]}
                                            style={{ flex: 1, minWidth: 300 }}
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name="brandName"
                                            label="브랜드명"
                                            rules={[{ required: true, message: '브랜드명을 입력하세요' }]}
                                        >
                                            <Input placeholder="브랜드명 입력" />
                                        </Form.Item>
                                    </Space>

                                    <Space wrap>
                                        <Form.Item name="supplyPrice" label="공급가" rules={[{ required: true }]}>
                                            <InputNumber
                                                formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                                style={{ width: 140 }}
                                            />
                                        </Form.Item>
                                        <Form.Item name="mapPrice" label="최저판매가(지도가)" rules={[{ required: true }]}>
                                            <InputNumber
                                                formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                                style={{ width: 140 }}
                                            />
                                        </Form.Item>
                                        <Form.Item name="retailPrice" label="소비자가" rules={[{ required: true }]}>
                                            <InputNumber
                                                formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                                style={{ width: 140 }}
                                            />
                                        </Form.Item>
                                        <Form.Item name="suggestedPrice" label="권장판매가" rules={[{ required: true }]}>
                                            <InputNumber
                                                formatter={value => `₩ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                parser={value => value!.replace(/\₩\s?|(,*)/g, '')}
                                                style={{ width: 140 }}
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
                                        getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}
                                    >
                                        <ImageUploader
                                            maxCount={1}
                                            referenceId={id || 'TEMP'}
                                            referenceType="PRODUCT"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="images"
                                        label="상세 이미지"
                                        getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}
                                    >
                                        <ImageUploader
                                            maxCount={10}
                                            referenceId={id || 'TEMP'}
                                            referenceType="PRODUCT"
                                        />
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
                                    </Card>

                                    <Card
                                        title="재고 관리"
                                        extra={isEdit && <Button type="primary" onClick={() => setIsStockModalVisible(true)}>재고 관리</Button>}
                                        style={{ marginTop: 16 }}
                                    >
                                        <Space wrap size="large">
                                            <Form.Item
                                                noStyle
                                                shouldUpdate={(prevValues, currentValues) => prevValues.optionYn !== currentValues.optionYn}
                                            >
                                                {({ getFieldValue }) =>
                                                    getFieldValue('optionYn') === 'N' && (
                                                        <Form.Item name="stockQuantity" label="현재 재고">
                                                            <InputNumber
                                                                disabled
                                                                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                                style={{ width: 140 }}
                                                            />
                                                        </Form.Item>
                                                    )
                                                }
                                            </Form.Item>
                                            <Form.Item
                                                name="safetyStock"
                                                label="안전 재고"
                                                rules={[{ required: true, message: '안전 재고를 입력하세요' }]}
                                            >
                                                <InputNumber
                                                    min={0}
                                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                    style={{ width: 140 }}
                                                />
                                            </Form.Item>
                                        </Space>
                                    </Card>
                                    <Form.Item
                                        noStyle
                                        shouldUpdate={(prevValues, currentValues) => prevValues.optionYn !== currentValues.optionYn}
                                    >
                                        {({ getFieldValue }) =>
                                            getFieldValue('optionYn') === 'Y' && (
                                                <Card title="옵션 목록" style={{ marginTop: 16 }}>
                                                    <OptionManager />
                                                </Card>
                                            )
                                        }
                                    </Form.Item>

                                </>
                            )
                        },
                        {
                            key: '3',
                            label: '상세 설명',
                            forceRender: true,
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
        </Card>
    );
};

export default ProductForm;
