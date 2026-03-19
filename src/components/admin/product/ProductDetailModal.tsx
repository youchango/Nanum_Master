import React from 'react';
import { Modal, Descriptions, Tag, Carousel, Image, Divider, Spin, Empty, Typography, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { getProduct } from '@/services/admin/product/productService';
import dayjs from 'dayjs';

interface ProductDetailModalProps {
    visible: boolean;
    onCancel: () => void;
    productId: number | null;
}

const { Title, Text } = Typography;

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ visible, onCancel, productId }) => {
    const { data: product, isLoading, isError } = useQuery({
        queryKey: ['adminProductDetail', productId],
        queryFn: () => getProduct(productId!),
        enabled: visible && !!productId,
    });

    const renderPrice = (label: string, value?: number) => (
        <Descriptions.Item label={label} key={label}>
            {value !== undefined ? (
                <Text strong style={{ fontSize: '1.1em' }}>
                    {value.toLocaleString()}원
                </Text>
            ) : '-'}
        </Descriptions.Item>
    );

    return (
        <Modal
            title="상품 상세 정보 (사용자 화면 미리보기)"
            open={visible}
            onCancel={onCancel}
            footer={null}
            width={800}
            centered
            styles={{ body: { maxHeight: '80vh', overflowY: 'auto', padding: '24px' } }}
        >
            {isLoading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" description="상품 정보를 불러오는 중..." />
                </div>
            ) : isError || !product ? (
                <Empty description="상품 정보를 찾을 수 없습니다." />
            ) : (
                <div className="product-user-view">
                    {/* 이미지 캐러셀 */}
                    <div style={{ marginBottom: 32, textAlign: 'center', background: '#f5f5f5', borderRadius: 8, padding: 16 }}>
                        {product.images && product.images.length > 0 ? (
                            <Carousel autoplay effect="fade">
                                {product.images
                                    .sort((a, b) => a.displayOrder - b.displayOrder)
                                    .map((img, index) => (
                                        <div key={index}>
                                            <Image
                                                src={img.imageUrl}
                                                alt={`Product ${index}`}
                                                style={{ maxHeight: 400, objectFit: 'contain' }}
                                                fallback="https://via.placeholder.com/400?text=No+Image"
                                            />
                                        </div>
                                    ))}
                            </Carousel>
                        ) : (
                            <Image
                                src={product.thumbnailUrl}
                                width={300}
                                fallback="https://via.placeholder.com/400?text=No+Image"
                            />
                        )}
                    </div>

                    {/* 기본 정보 */}
                    <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                        <Tag color="blue">{product.categoryFullName || product.categoryName || '카테고리 없음'}</Tag>
                        <Title level={3} style={{ marginTop: 8 }}>{product.name}</Title>
                        <Text type="secondary" style={{ fontSize: '1.1em' }}>{product.brandName}</Text>
                    </Space>

                    <Divider />

                    {/* 가격 및 상태 */}
                    <Descriptions column={2} bordered size="small">
                        {renderPrice('소비자가', product.retailPrice)}
                        {renderPrice('판매가', product.suggestedPrice)}
                        <Descriptions.Item label="판매 상태" key="status">
                            <Tag color={product.status === 'SALE' ? 'success' : 'error'}>
                                {product.status === 'SALE' ? '판매중' : product.status === 'STOP' ? '판매중지' : '품절'}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="재고" key="stock">
                            {product.optionYn === 'Y' ? '옵션별 상이' : `${product.stockQuantity || 0}개`}
                        </Descriptions.Item>
                    </Descriptions>

                    <Divider titlePlacement="left">옵션 정보</Divider>
                    {product.optionYn === 'Y' && product.options && product.options.length > 0 ? (
                        <div style={{ background: '#fafafa', padding: 12, borderRadius: 4 }}>
                            {product.options.map((opt, idx) => (
                                <div key={idx} style={{ padding: '4px 0', borderBottom: idx < product.options!.length - 1 ? '1px dashed #eee' : 'none' }}>
                                    <Text>
                                        {[opt.name1, opt.name2, opt.name3].filter(Boolean).join(' / ')}
                                        {opt.extraPrice > 0 && <Text type="danger"> (+{opt.extraPrice.toLocaleString()}원)</Text>}
                                        <Text type="secondary" style={{ float: 'right' }}>재고: {opt.stockQuantity}개</Text>
                                    </Text>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Text type="secondary">선택 가능한 옵션이 없습니다.</Text>
                    )}

                    <Divider titlePlacement="left" styles={{ content: { margin: 0 } }}>상품 상세 설명</Divider>
                    <div
                        style={{ padding: '0 12px' }}
                        dangerouslySetInnerHTML={{ __html: product.description || '<p>상세 설명이 없습니다.</p>' }}
                    />

                    <Divider />
                    <div style={{ textAlign: 'right' }}>
                        <Text type="secondary" style={{ fontSize: '0.85em' }}>
                            등록일: {dayjs(product.createdAt).format('YYYY-MM-DD HH:mm')}
                        </Text>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default ProductDetailModal;
