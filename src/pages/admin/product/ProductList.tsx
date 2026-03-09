import React, { useState } from 'react';
import { Card, Tag, Image, App, Button, Select, Input, TreeSelect, Modal, Tabs, Switch, InputNumber, Space, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';

import PageHeader from '@/components/common/PageHeader';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import ActionButtons from '@/components/common/ActionButtons';
import SiteTab from '@/components/common/SiteTab';
import { getProducts, deleteProduct, updateProductStatus, updateProductSitePrice } from '@/services/admin/product/productService';
import { getCategoryTree } from '@/services/admin/product/categoryService';
import { useAuthStore } from '@/store/useAuthStore';
import type { Product, ProductSearchDTO, ProductSitePrice } from '@/services/admin/product/productService';
import type { ProductCategory } from '@/services/admin/product/categoryService';

const ProductList: React.FC = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { member } = useAuthStore();
    const [searchParams, setSearchParams] = useState<ProductSearchDTO>({
        page: 1,
        size: 10,
        // ADMIN은 로그인 시 자신의 siteCd만 조회. MASTER/SCM은 초기화 없음('')
        siteCd: member?.role === 'ROLE_ADMIN' ? member.siteCd : ''
    });

    // 가격 상세 Modal 상태
    const [isPriceModalVisible, setIsPriceModalVisible] = useState(false);
    const [selectedProductPrices, setSelectedProductPrices] = useState<ProductSitePrice[]>([]);
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    // 가격 설정 에디터 폼 상태
    const [editMode, setEditMode] = useState<Record<string, boolean>>({}); // siteCd별 편집 모드
    const [editData, setEditData] = useState<Record<string, { viewYn: string; aPrice: number; bPrice: number; cPrice: number; options: Record<number, { aExtraPrice: number; bExtraPrice: number; cExtraPrice: number; }> }>>({});


    const { data, isLoading } = useQuery({
        queryKey: ['products', searchParams],
        queryFn: () => getProducts(searchParams),
    });

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategoryTree,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteProduct(id, searchParams.siteCd!),
        onSuccess: () => {
            message.success('선택된 사이트에서 상품이 제외되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
        onError: (error: any) => {
            message.error(`삭제 실패: ${error.message || '오류가 발생했습니다.'}`);
        }
    });

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: number; status: string }) => updateProductStatus(id, status),
        onSuccess: () => {
            message.success('상태가 변경되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
        onError: (error: any) => {
            message.error(`상태 변경 실패: ${error.message || '오류가 발생했습니다.'}`);
        }
    });

    const updatePriceMutation = useMutation({
        mutationFn: ({ productId, siteCd, data }: { productId: number; siteCd: string; data: any }) => updateProductSitePrice(productId, siteCd, data),
        onSuccess: () => {
            message.success('가격 정보가 수정되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsPriceModalVisible(false); // 재조회 대기를 위해 닫음
        },
        onError: (error: any) => {
            message.error(`가격 수정 실패: ${error.message || '오류가 발생했습니다.'}`);
        }
    });

    const handleSearch = (values: any) => {
        setSearchParams({ ...searchParams, ...values, page: 1 });
    };

    const handleDelete = (id: number) => {
        if (!searchParams.siteCd) {
            message.warning('목록에서 제외하려면 상단 탭에서 특정 사이트를 먼저 선택해주세요. (전체 사이트 영구 삭제는 상품 수정 화면에서 가능합니다)');
            return;
        }
        deleteMutation.mutate(id);
    };

    const handleStatusChange = (id: number, status: string) => {
        statusMutation.mutate({ id, status });
    };

    const columns: ColumnsType<Product> = [
        {
            title: '상품',
            dataIndex: 'thumbnailUrl',
            key: 'thumbnailUrl',
            width: 80,
            render: (url: string) => <Image src={url} width={50} height={50} fallback="https://via.placeholder.com/50" />,
        },
        {
            title: '카테고리',
            dataIndex: 'categoryName',
            key: 'categoryName',
            width: 150,
        },
        {
            title: '상품명',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: Product) => (
                <a onClick={() => navigate(`/admin/products/${record.id}`)}>{text}</a>
            ),
        },
        {
            title: '소비자가',
            dataIndex: 'standardPrice',
            key: 'standardPrice',
            width: 160,
            align: 'right',
            render: (price: number, record: Product) => (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                    <span>{price != null ? `${price.toLocaleString()}원` : '-'}</span>
                    <Button
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProductId(record.id);
                            setSelectedProductPrices(record.sitePrices || []);
                            setEditMode({});
                            setEditData({});
                            setIsPriceModalVisible(true);
                        }}
                    >
                        가격 상세
                    </Button>
                </div>
            ),
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
        },
        {
            title: '상태',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string, record: Product) => (
                <Select
                    defaultValue={status}
                    style={{ width: 100 }}
                    onChange={(value) => handleStatusChange(record.id, value)}
                    onClick={(e) => e.stopPropagation()}
                    size="small"
                >
                    <Select.Option value="SALE">
                        <Tag color="success">판매중</Tag>
                    </Select.Option>
                    <Select.Option value="STOP">
                        <Tag color="error">판매중지</Tag>
                    </Select.Option>
                    <Select.Option value="SOLD_OUT">
                        <Tag color="warning">품절</Tag>
                    </Select.Option>
                </Select>
            ),
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_: any, record: Product) => (
                <ActionButtons
                    onEdit={() => navigate(`/admin/products/${record.id}`)}
                    onDelete={() => handleDelete(record.id)}
                    deleteMessage="해당 사이트의 목록에서 이 상품을 제외하시겠습니까?"
                />
            ),
        },
    ];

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
                title="상품 목록"
                extra={
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/products/new')}>
                        상품 등록
                    </Button>
                }
            />

            <SiteTab
                value={searchParams.siteCd}
                onChange={(siteCd) => handleSearch({ siteCd })}
            />

            <SearchFilterBar
                onSearch={() => handleSearch(searchParams)}
                onReset={() => setSearchParams({ page: 1, size: 10 })}
                pageSize={searchParams.size}
                onPageSizeChange={(size) => setSearchParams({ ...searchParams, size, page: 1 })}
            >
                <TreeSelect
                    treeData={categories ? renderCategoryTree(categories) : []}
                    placeholder="카테고리 전체"
                    treeDefaultExpandAll
                    treeCheckable={true}
                    style={{ width: 250 }}
                    onChange={(value) => setSearchParams({ ...searchParams, categoryIds: value })}
                    allowClear
                    maxTagCount="responsive"
                />
                <Select
                    defaultValue="NAME"
                    style={{ width: 120 }}
                    onChange={(value) => setSearchParams({ ...searchParams, searchType: value })}
                >
                    <Select.Option value="NAME">상품명</Select.Option>
                    <Select.Option value="CODE">상품코드</Select.Option>
                </Select>
                <Input
                    placeholder="검색어를 입력하세요"
                    style={{ width: 200 }}
                    value={searchParams.searchKeyword}
                    onChange={(e) => setSearchParams({ ...searchParams, searchKeyword: e.target.value })}
                    onPressEnter={() => handleSearch(searchParams)}
                />
                <Select
                    placeholder="상태"
                    style={{ width: 120 }}
                    allowClear
                    onChange={(value) => setSearchParams({ ...searchParams, status: value })}
                >
                    <Select.Option value="SALE">판매중</Select.Option>
                    <Select.Option value="STOP">판매중지</Select.Option>
                    <Select.Option value="SOLD_OUT">품절</Select.Option>
                </Select>
            </SearchFilterBar>

            <Card>
                <CommonTable<Product>
                    columns={columns}
                    dataSource={data?.productList || []}
                    loading={isLoading}
                    currentPage={searchParams.page || 1}
                    pageSize={searchParams.size || 10}
                    totalCount={data?.totalCount || 0}
                    onPageChange={(page: number) => setSearchParams({ ...searchParams, page })}
                    rowKey="id"
                />
            </Card>

            <Modal
                title="사이트별 가격 상세표"
                open={isPriceModalVisible}
                onCancel={() => setIsPriceModalVisible(false)}
                footer={null}
                width={1000}
                destroyOnClose
            >
                {selectedProductPrices && selectedProductPrices.length > 0 ? (
                    <Tabs
                        defaultActiveKey={selectedProductPrices[0]?.siteCd || 'UNKNOWN'}
                        items={Object.entries(
                            selectedProductPrices.reduce((acc, curr) => {
                                const key = curr.siteCd || 'UNKNOWN';
                                if (!acc[key]) acc[key] = [];
                                acc[key].push(curr);
                                return acc;
                            }, {} as Record<string, typeof selectedProductPrices>)
                        ).map(([siteCd, prices]) => {
                            const isEditing = editMode[siteCd] || false;

                            // Edit 초기화 함수
                            const startEditing = () => {
                                const siteBasePrice = prices[0];
                                const initialData = {
                                    viewYn: siteBasePrice?.viewYn || 'N',
                                    aPrice: siteBasePrice?.aPrice || 0,
                                    bPrice: siteBasePrice?.bPrice || 0,
                                    cPrice: siteBasePrice?.cPrice || 0,
                                    options: {} as Record<number, any>
                                };
                                prices.forEach(p => {
                                    if (p.optionId) {
                                        initialData.options[p.optionId] = {
                                            aExtraPrice: p.aExtraPrice || 0,
                                            bExtraPrice: p.bExtraPrice || 0,
                                            cExtraPrice: p.cExtraPrice || 0
                                        };
                                    }
                                });
                                setEditData(prev => ({ ...prev, [siteCd]: initialData }));
                                setEditMode(prev => ({ ...prev, [siteCd]: true }));
                            };

                            const handleSave = () => {
                                if (!selectedProductId) return;
                                const currentEditData = editData[siteCd];
                                if (!currentEditData) return;

                                const dtoList = Object.entries(currentEditData.options).map(([optionId, vals]: [string, any]) => ({
                                    optionId: Number(optionId),
                                    aExtraPrice: vals.aExtraPrice,
                                    bExtraPrice: vals.bExtraPrice,
                                    cExtraPrice: vals.cExtraPrice
                                }));

                                updatePriceMutation.mutate({
                                    productId: selectedProductId,
                                    siteCd,
                                    data: {
                                        viewYn: currentEditData.viewYn,
                                        aPrice: currentEditData.aPrice,
                                        bPrice: currentEditData.bPrice,
                                        cPrice: currentEditData.cPrice,
                                        dtoList
                                    }
                                });
                            };

                            return {
                                label: siteCd === 'UNKNOWN' ? '알 수 없음' : siteCd,
                                key: siteCd,
                                children: (
                                    <div style={{ overflowX: 'auto', paddingTop: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px', alignItems: 'center' }}>
                                            <span style={{ fontSize: '12px', color: '#888' }}>
                                                노출 (view_yn):
                                            </span>
                                            <Switch
                                                checked={isEditing ? editData[siteCd]?.viewYn === 'Y' : prices[0]?.viewYn === 'Y'}
                                                onChange={(checked) => {
                                                    if (isEditing) {
                                                        setEditData(prev => ({ ...prev, [siteCd]: { ...prev[siteCd], viewYn: checked ? 'Y' : 'N' } }));
                                                    } else {
                                                        message.info("가격 설정 모드에서 변경 후 저장해주세요.");
                                                    }
                                                }}
                                                disabled={!isEditing}
                                                size="small"
                                            />
                                            {isEditing ? (
                                                <>
                                                    <Button size="small" onClick={() => setEditMode(prev => ({ ...prev, [siteCd]: false }))}>취소</Button>
                                                    <Button size="small" type="primary" loading={updatePriceMutation.isPending} onClick={handleSave}>저장</Button>
                                                </>
                                            ) : (
                                                <Button size="small" onClick={startEditing}>가격 설정</Button>
                                            )}
                                        </div>
                                        <Spin spinning={updatePriceMutation.isPending}>
                                            <table style={{ width: '100%', minWidth: '800px', textAlign: 'center', borderCollapse: 'collapse', fontSize: '13px' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '1px solid #e8e8e8', backgroundColor: '#fafafa' }}>
                                                        <th style={{ padding: '12px 8px' }}>옵션명</th>
                                                        <th style={{ padding: '12px 8px' }}>판매기준가</th>
                                                        <th style={{ padding: '12px 8px', color: '#1890ff' }}>
                                                            기업회원가 (A)
                                                            {isEditing && (
                                                                <div style={{ marginTop: '4px' }}>
                                                                    <InputNumber size="small" value={editData[siteCd]?.aPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], aPrice: val || 0 } }))} placeholder="기본가" />
                                                                </div>
                                                            )}
                                                        </th>
                                                        <th style={{ padding: '12px 8px', color: '#52c41a' }}>
                                                            일반회원가 (B)
                                                            {isEditing && (
                                                                <div style={{ marginTop: '4px' }}>
                                                                    <InputNumber size="small" value={editData[siteCd]?.bPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], bPrice: val || 0 } }))} placeholder="기본가" />
                                                                </div>
                                                            )}
                                                        </th>
                                                        <th style={{ padding: '12px 8px', color: '#faad14' }}>
                                                            보훈회원가 (C)
                                                            {isEditing && (
                                                                <div style={{ marginTop: '4px' }}>
                                                                    <InputNumber size="small" value={editData[siteCd]?.cPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], cPrice: val || 0 } }))} placeholder="기본가" />
                                                                </div>
                                                            )}
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {prices.map((sp, idx) => {
                                                        const optName = [sp.optionName1, sp.optionName2, sp.optionName3].filter(Boolean).join(' / ');
                                                        return (
                                                            <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0', backgroundColor: '#fff' }}>
                                                                <td style={{ padding: '12px 8px' }}>{optName || '기본 (옵션 없음)'}</td>
                                                                <td style={{ padding: '12px 8px' }}>{sp.standardPrice?.toLocaleString() || 0}원</td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: 'bold' }}>
                                                                                최종: {((editData[siteCd]?.aPrice || 0) + (editData[siteCd]?.options[sp.optionId!]?.aExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <InputNumber
                                                                                size="small"
                                                                                style={{ width: '100%' }}
                                                                                // prefix="옵션추가금:"
                                                                                value={editData[siteCd]?.options[sp.optionId!]?.aExtraPrice}
                                                                                onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], options: { ...p[siteCd].options, [sp.optionId!]: { ...p[siteCd].options[sp.optionId!], aExtraPrice: val || 0 } } } }))}
                                                                            />
                                                                        </Space>
                                                                    ) : (
                                                                        <div style={{ textAlign: 'right', paddingRight: '10px' }}>
                                                                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#1890ff' }}>
                                                                                {((sp.aPrice || 0) + (sp.aExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                                                                                기본 {sp.aPrice?.toLocaleString() || 0}
                                                                                {sp.aExtraPrice ? ` + 옵션 ${sp.aExtraPrice.toLocaleString()}` : ''}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#52c41a', fontWeight: 'bold' }}>
                                                                                최종: {((editData[siteCd]?.bPrice || 0) + (editData[siteCd]?.options[sp.optionId!]?.bExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <InputNumber
                                                                                size="small"
                                                                                style={{ width: '100%' }}
                                                                                // prefix="옵션추가금:"
                                                                                value={editData[siteCd]?.options[sp.optionId!]?.bExtraPrice}
                                                                                onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], options: { ...p[siteCd].options, [sp.optionId!]: { ...p[siteCd].options[sp.optionId!], bExtraPrice: val || 0 } } } }))}
                                                                            />
                                                                        </Space>
                                                                    ) : (
                                                                        <div style={{ textAlign: 'right', paddingRight: '10px' }}>
                                                                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#52c41a' }}>
                                                                                {((sp.bPrice || 0) + (sp.bExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                                                                                기본 {sp.bPrice?.toLocaleString() || 0}
                                                                                {sp.bExtraPrice ? ` + 옵션 ${sp.bExtraPrice.toLocaleString()}` : ''}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#faad14', fontWeight: 'bold' }}>
                                                                                최종: {((editData[siteCd]?.cPrice || 0) + (editData[siteCd]?.options[sp.optionId!]?.cExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <InputNumber
                                                                                size="small"
                                                                                style={{ width: '100%' }}
                                                                                // prefix="옵션추가금:"
                                                                                value={editData[siteCd]?.options[sp.optionId!]?.cExtraPrice}
                                                                                onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], options: { ...p[siteCd].options, [sp.optionId!]: { ...p[siteCd].options[sp.optionId!], cExtraPrice: val || 0 } } } }))}
                                                                            />
                                                                        </Space>
                                                                    ) : (
                                                                        <div style={{ textAlign: 'right', paddingRight: '10px' }}>
                                                                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#faad14' }}>
                                                                                {((sp.cPrice || 0) + (sp.cExtraPrice || 0)).toLocaleString()}원
                                                                            </span>
                                                                            <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                                                                                기본 {sp.cPrice?.toLocaleString() || 0}
                                                                                {sp.cExtraPrice ? ` + 옵션 ${sp.cExtraPrice.toLocaleString()}` : ''}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </Spin>
                                    </div>
                                ),
                            };
                        })}
                    />
                ) : (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#888' }}>
                        가격 상세 정보가 없습니다.
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ProductList;
