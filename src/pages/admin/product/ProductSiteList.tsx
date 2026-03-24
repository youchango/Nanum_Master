import React, { useState } from 'react';
import { Card, Tag, Image, App, Button, Select, Input, TreeSelect, Modal, Tabs, Switch, InputNumber, Space, Spin, Checkbox, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';


import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import { getProducts, updateProductSitePrice, createBulkProductSites, deleteProduct } from '@/services/admin/product/productService';
import { getCategoryTree } from '@/services/admin/product/categoryService';
import { shopService } from '@/services/admin/shop/shopService';
import type { Product, ProductSearchDTO, ProductSitePrice } from '@/services/admin/product/productService';
import type { ProductCategory } from '@/services/admin/product/categoryService';

// 타입 확장에 따른 임시 정의: 실제 getShops 응답 구조에 맞출 것
interface Shop {
    siteCd: string;
    shopName: string;
    status: string;
}

const ProductSiteList: React.FC = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const { Title } = Typography;

    const [searchParams, setSearchParams] = useState<ProductSearchDTO>({
        page: 1,
        size: 10,
        siteCd: '' // MASTER 전용이므로 전체 조회
    });

    // --- 가격 설정 (Bulk Insert) Modal 상태 ---
    const [isBulkModalVisible, setIsBulkModalVisible] = useState(false);
    const [selectedProductForBulk, setSelectedProductForBulk] = useState<Product | null>(null);
    const [selectedSiteCds, setSelectedSiteCds] = useState<string[]>([]);
    const [bulkPrices, setBulkPrices] = useState<Record<string, { aPrice: number; bPrice: number; cPrice: number; pointRate: number }>>({});

    // --- 개별 가격 상세 수정 Modal 상태 (ProductList 기존 모달 재사용) ---
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [selectedProductPrices, setSelectedProductPrices] = useState<ProductSitePrice[]>([]);
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
    const [editMode, setEditMode] = useState<Record<string, boolean>>({});
    const [editData, setEditData] = useState<Record<string, any>>({});

    // Queries
    const { data, isLoading } = useQuery({
        queryKey: ['products', searchParams],
        queryFn: () => getProducts(searchParams),
    });

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategoryTree,
    });

    const { data: shopsData } = useQuery({
        queryKey: ['shops'],
        queryFn: () => shopService.getList(),
    });
    // apiClient.get returns AxiosResponse, so the array is usually in shopsData?.data?.data (due to ApiResponse wrapper)
    const shops: Shop[] = Array.isArray(shopsData) ? shopsData : (shopsData?.data?.data || shopsData?.data || []);

    // Mutations
    const bulkCreateMutation = useMutation({
        mutationFn: (data: { productId: number; data: any }) => createBulkProductSites(data.productId, data.data),
        onSuccess: () => {
            message.success('선택된 사이트에 가격 정보가 일괄 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsBulkModalVisible(false);
        },
        onError: (error: any) => {
            message.error(`일괄 등록 실패: ${error.message}`);
        }
    });

    const updatePriceMutation = useMutation({
        mutationFn: ({ productId, siteCd, data }: { productId: number; siteCd: string; data: any }) => updateProductSitePrice(productId, siteCd, data),
        onSuccess: () => {
            message.success('가격 정보가 수정되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsDetailModalVisible(false); // 창 닫기 후 재조회 
        },
        onError: (error: any) => {
            message.error(`가격 수정 실패: ${error.message}`);
        }
    });

    const deleteSiteMutation = useMutation({
        mutationFn: ({ id, siteCd }: { id: number, siteCd: string }) => deleteProduct(id, siteCd),
        onSuccess: () => {
            message.success('해당 사이트의 가격 정보가 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsDetailModalVisible(false);
        },
        onError: (error: any) => message.error(`삭제 실패: ${error.message}`)
    });

    // Handlers
    const handleSearch = (values: any) => {
        setSearchParams({ ...searchParams, ...values, page: 1 });
    };

    const handleOpenBulkModal = (product: Product) => {
        setSelectedProductForBulk(product);
        setSelectedSiteCds([]);
        setBulkPrices({}); // 초기화 시 빈 객체
        setIsBulkModalVisible(true);
    };

    const handleSaveBulk = () => {
        if (!selectedProductForBulk || selectedSiteCds.length === 0) {
            message.warning("적용할 사이트를 하나 이상 선택하세요.");
            return;
        }
        bulkCreateMutation.mutate({
            productId: selectedProductForBulk.id,
            data: {
                sitePrices: selectedSiteCds.map(siteCd => ({
                    siteCd,
                    aPrice: bulkPrices[siteCd]?.aPrice || 0,
                    bPrice: bulkPrices[siteCd]?.bPrice || 0,
                    cPrice: bulkPrices[siteCd]?.cPrice || 0,
                    pointRate: (bulkPrices[siteCd]?.pointRate || 0) / 100, // % -> 소수점 
                }))
            }
        });
    };

    const handleOpenDetailModal = (record: Product) => {
        if (!record.sitePrices || record.sitePrices.length === 0) {
            message.warning("현재 상품이 설정된 사이트가 없습니다.");
            return;
        }
        setSelectedProductId(record.id);
        setSelectedProductPrices(record.sitePrices || []);
        setEditMode({});
        setEditData({});
        setIsDetailModalVisible(true);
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
            dataIndex: 'categoryFullName',
            key: 'categoryFullName',
            width: 250,
            render: (text: string) => text || '-',
        },
        {
            title: '상품명',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: Product) => (
                <a onClick={() => handleOpenDetailModal(record)}>{text}</a>
            ),
        },
        {
            title: '관리상태',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status: string) => {
                if (status === 'SALE') return <Tag color="success">판매중</Tag>;
                if (status === 'STOP') return <Tag color="error">판매중지</Tag>;
                if (status === 'SOLD_OUT') return <Tag color="warning">품절</Tag>;
                return <Tag>{status}</Tag>;
            }
        },
        {
            title: '승인여부',
            dataIndex: 'applyYn',
            key: 'applyYn',
            width: 100,
            align: 'center',
            render: (applyYn: string) => (
                <Tag color={applyYn === 'Y' ? 'blue' : 'default'}>{applyYn === 'Y' ? '승인' : '미승인'}</Tag>
            )
        },
        {
            title: '가격 설정 내역',
            key: 'sitePrices',
            render: (_, record: Product) => {
                const uniqueSites = Array.from(new Set((record.sitePrices || []).map(p => p.siteCd)));
                return (
                    <div>
                        {uniqueSites.length > 0
                            ? <Tag color="processing">{uniqueSites.length}개 사이트 등록됨</Tag>
                            : <span style={{ color: '#999' }}>미등록</span>
                        }
                    </div>
                )
            }
        },
        {
            title: '권장판매가',
            dataIndex: 'suggestedPrice',
            key: 'suggestedPrice',
            width: 120,
            align: 'right',
            render: (val) => val?.toLocaleString() + '원'
        },
        {
            title: '사이트별 관리',
            key: 'action',
            width: 120,
            align: 'center',
            render: (_, record: Product) => (
                <Button size="small" type="primary" onClick={() => handleOpenBulkModal(record)}>
                    가격 설정
                </Button>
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
        <Card
            title={<Title level={2} style={{ margin: 0 }}>상품 가격 관리</Title>}
        >
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                <SearchFilterBar
                    onSearch={() => handleSearch(searchParams)}
                    onReset={() => setSearchParams({ page: 1, size: 10, siteCd: '' })}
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
                        placeholder="승인 여부"
                        style={{ width: 120 }}
                        allowClear
                        onChange={(value) => setSearchParams({ ...searchParams, applyYn: value })}
                    >
                        <Select.Option value="Y">승인</Select.Option>
                        <Select.Option value="N">미승인</Select.Option>
                    </Select>
                </SearchFilterBar>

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
            </Space>

            {/* 가격 설정(Bulk) Modal */}
            <Modal
                title={`[${selectedProductForBulk?.name}] 일괄 가격 설정`}
                open={isBulkModalVisible}
                onCancel={() => setIsBulkModalVisible(false)}
                onOk={handleSaveBulk}
                confirmLoading={bulkCreateMutation.isPending}
                width={700}
                okText="일괄 설정 저장"
            >
                <div style={{ marginBottom: 16 }}>
                    <h4 style={{ marginBottom: 8 }}>1. 적용할 사이트 선택</h4>
                    <p style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>※ 이미 가격 정보가 등록된 사이트는 비활성화됩니다. 해당 사이트의 수정은 상품명을 클릭하여 개별 수정 가능합니다.</p>
                    <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #f0f0f0', padding: 12, borderRadius: 4 }}>
                        <Checkbox.Group
                            style={{ width: '100%' }}
                            onChange={(checkedValues) => {
                                const newCds = checkedValues as string[];
                                setSelectedSiteCds(newCds);
                                setBulkPrices(prev => {
                                    const next = { ...prev };
                                    newCds.forEach(cd => {
                                        if (!next[cd]) {
                                                next[cd] = {
                                                    aPrice: selectedProductForBulk?.suggestedPrice || 0,
                                                    bPrice: selectedProductForBulk?.suggestedPrice || 0,
                                                    cPrice: selectedProductForBulk?.suggestedPrice || 0,
                                                    pointRate: 0,
                                                };
                                        }
                                    });
                                    return next;
                                });
                            }}
                            value={selectedSiteCds}
                        >
                            <Space orientation="vertical" style={{ width: '100%' }}>
                                {shops?.map(shop => {
                                    // 현재 상품에 이미 등록된 사이트인지 여부 파악
                                    const isAlreadyRegistered = selectedProductForBulk?.sitePrices?.some(p => p.siteCd === shop.siteCd);

                                    return (
                                        <div key={shop.siteCd} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f9f9f9' }}>
                                            <Checkbox value={shop.siteCd} disabled={isAlreadyRegistered}>
                                                {shop.shopName} ({shop.siteCd})
                                            </Checkbox>
                                            {isAlreadyRegistered && <span style={{ fontSize: 12, color: '#f5222d' }}>기등록됨</span>}
                                        </div>
                                    )
                                })}
                            </Space>
                        </Checkbox.Group>
                    </div>
                </div>

                <div style={{ padding: '16px', backgroundColor: '#fafafa', borderRadius: 4, marginTop: 16 }}>
                    <h4 style={{ marginBottom: 16 }}>2. 사이트별 가격 정보 (초기값: 상품 권장판매가)</h4>
                    {selectedSiteCds.length === 0 ? (
                        <div style={{ color: '#888', textAlign: 'center', padding: '10px 0' }}>사이트를 먼저 선택해주세요.</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', minWidth: '500px', textAlign: 'center', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #e8e8e8' }}>
                                        <th style={{ padding: '8px' }}>사이트</th>
                                        <th style={{ padding: '8px', color: '#1890ff' }}>기업회원(A)</th>
                                        <th style={{ padding: '8px', color: '#52c41a' }}>일반회원(B)</th>
                                        <th style={{ padding: '8px', color: '#faad14' }}>보훈회원(C)</th>
                                        <th style={{ padding: '8px', color: '#722ed1' }}>적립률 (%)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedSiteCds.map(siteCd => {
                                        const shop = shops.find(s => s.siteCd === siteCd);
                                        return (
                                            <tr key={siteCd} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                                <td style={{ padding: '8px', fontWeight: 'bold' }}>{shop?.shopName || siteCd}</td>
                                                <td style={{ padding: '8px' }}>
                                                    <InputNumber size="small" style={{ width: '100%' }} value={bulkPrices[siteCd]?.aPrice} onChange={(val) => setBulkPrices(p => ({ ...p, [siteCd]: { ...p[siteCd], aPrice: val || 0 } }))} />
                                                </td>
                                                <td style={{ padding: '8px' }}>
                                                    <InputNumber size="small" style={{ width: '100%' }} value={bulkPrices[siteCd]?.bPrice} onChange={(val) => setBulkPrices(p => ({ ...p, [siteCd]: { ...p[siteCd], bPrice: val || 0 } }))} />
                                                </td>
                                                <td style={{ padding: '8px' }}>
                                                    <InputNumber size="small" style={{ width: '100%' }} value={bulkPrices[siteCd]?.cPrice} onChange={(val) => setBulkPrices(p => ({ ...p, [siteCd]: { ...p[siteCd], cPrice: val || 0 } }))} />
                                                </td>
                                                <td style={{ padding: '8px' }}>
                                                    <InputNumber 
                                                        size="small" 
                                                        style={{ width: '100%' }} 
                                                        value={bulkPrices[siteCd]?.pointRate} 
                                                        min={0}
                                                        max={100}
                                                        step={0.0001}
                                                        formatter={v => `${v}%`}
                                                        parser={v => v?.replace('%', '') as any}
                                                        onChange={(val) => setBulkPrices(p => ({ ...p, [siteCd]: { ...p[siteCd], pointRate: val || 0 } }))} 
                                                    />
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </Modal>

            {/* 기등록된 가격 상세 정보/개별수정/삭제 View Modal (from ProductList) */}
            <Modal
                title="사이트별 가격 상세표 및 개별 수정"
                open={isDetailModalVisible}
                onCancel={() => setIsDetailModalVisible(false)}
                footer={null}
                width={1000}
                destroyOnHidden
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
                            const shop = shops.find(s => s.siteCd === siteCd);
                            const tabLabel = shop ? shop.shopName : siteCd;

                            const startEditing = () => {
                                const siteBasePrice = prices[0];
                                const initialData = {
                                    viewYn: siteBasePrice?.viewYn || 'N',
                                    aPrice: siteBasePrice?.aPrice || 0,
                                    bPrice: siteBasePrice?.bPrice || 0,
                                    cPrice: siteBasePrice?.cPrice || 0,
                                    pointRate: (siteBasePrice?.pointRate || 0) * 100, // 소수점 -> %
                                    options: {} as Record<number, any>
                                };
                                prices.forEach(p => {
                                    if (p.optionId) {
                                        initialData.options[p.optionId] = {
                                            extraPrice: p.extraPrice || 0
                                        };
                                    }
                                });
                                setEditData(prev => ({ ...prev, [siteCd]: initialData }));
                                setEditMode(prev => ({ ...prev, [siteCd]: true }));
                            };

                            const handleSaveDetail = () => {
                                if (!selectedProductId) return;
                                const currentEditData = editData[siteCd];
                                if (!currentEditData) return;

                                const dtoList = Object.entries(currentEditData.options).map(([optionId, vals]: [string, any]) => ({
                                    optionId: Number(optionId),
                                    extraPrice: vals.extraPrice
                                }));

                                const updateData = {
                                    viewYn: currentEditData.viewYn,
                                    aPrice: currentEditData.aPrice,
                                    bPrice: currentEditData.bPrice,
                                    cPrice: currentEditData.cPrice,
                                    pointRate: (currentEditData.pointRate || 0) / 100, // % -> 소수점 
                                };
                                updatePriceMutation.mutate({
                                    productId: selectedProductId,
                                    siteCd,
                                    data: {
                                        ...updateData,
                                        dtoList
                                    }
                                });
                            };

                            return {
                                label: React.createElement("div", null, [
                                    React.createElement("span", { key: "label" }, tabLabel),
                                    React.createElement(Button, {
                                        key: "del",
                                        type: "text",
                                        danger: true,
                                        size: "small",
                                        style: { marginLeft: 8, padding: 0 },
                                        onClick: (e: any) => {
                                            e.stopPropagation();
                                            Modal.confirm({
                                                title: '삭제 경고',
                                                content: `정말로 이 사이트(${tabLabel})의 가격 설정을 삭제하시겠습니까?`,
                                                onOk: () => deleteSiteMutation.mutate({ id: selectedProductId!, siteCd })
                                            });
                                        }
                                    }, "삭제")
                                ]),
                                key: siteCd,
                                children: (
                                    <div style={{ overflowX: 'auto', paddingTop: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px', alignItems: 'center' }}>
                                            <span style={{ fontSize: '12px', color: '#888' }}>노출 (view_yn):</span>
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
                                                    <Button size="small" type="primary" loading={updatePriceMutation.isPending} onClick={handleSaveDetail}>저장</Button>
                                                </>
                                            ) : (
                                                <Button size="small" onClick={startEditing}>가격 개별 수정</Button>
                                            )}
                                        </div>
                                        <Spin spinning={updatePriceMutation.isPending}>
                                            <table style={{ width: '100%', minWidth: '800px', textAlign: 'center', borderCollapse: 'collapse', fontSize: '13px' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '1px solid #e8e8e8', backgroundColor: '#fafafa' }}>
                                                        <th style={{ padding: '12px 8px' }}>옵션명</th>
                                                        <th style={{ padding: '12px 8px', color: '#1890ff' }}>기업회원가(A)<br />{isEditing && <InputNumber size="small" value={editData[siteCd]?.aPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], aPrice: val || 0 } }))} />}</th>
                                                        <th style={{ padding: '12px 8px', color: '#52c41a' }}>일반회원가(B)<br />{isEditing && <InputNumber size="small" value={editData[siteCd]?.bPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], bPrice: val || 0 } }))} />}</th>
                                                        <th style={{ padding: '12px 8px', color: '#faad14' }}>보훈회원가(C)<br />{isEditing && <InputNumber size="small" value={editData[siteCd]?.cPrice} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], cPrice: val || 0 } }))} />}</th>
                                                        <th style={{ padding: '12px 8px', color: '#722ed1' }}>적립률(%)<br />{isEditing && <InputNumber size="small" value={editData[siteCd]?.pointRate} step={0.0001} min={0} max={100} onChange={(val) => setEditData(p => ({ ...p, [siteCd]: { ...p[siteCd], pointRate: val || 0 } }))} />}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {prices.map((sp, idx) => {
                                                        const optName = [sp.optionName1, sp.optionName2, sp.optionName3].filter(Boolean).join(' / ');
                                                        return (
                                                            <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0', backgroundColor: '#fff' }}>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {optName || '기본 (옵션 없음)'} <span style={{ color: '#888', fontSize: '11px', whiteSpace: 'nowrap' }}>(재고: {sp.stockQuantity || 0})</span>
                                                                </td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: 'bold' }}>최종: {((editData[siteCd]?.aPrice || 0) + (sp.extraPrice || 0)).toLocaleString()}원</span>
                                                                            <div style={{ fontSize: '11px', color: '#888' }}>(추가: +{sp.extraPrice.toLocaleString()}원)</div>
                                                                        </Space>
                                                                    ) : (
                                                                        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span>{sp.aPrice?.toLocaleString() || '-'}원</span>
                                                                            {idx === 0 && <span style={{ fontSize: '11px', color: '#722ed1' }}>({(sp.pointRate * 100).toFixed(4)}%)</span>}
                                                                        </Space>
                                                                    )}
                                                                </td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: 'bold' }}>최종: {((editData[siteCd]?.bPrice || 0) + (sp.extraPrice || 0)).toLocaleString()}원</span>
                                                                            <div style={{ fontSize: '11px', color: '#888' }}>(추가: +{sp.extraPrice.toLocaleString()}원)</div>
                                                                        </Space>
                                                                    ) : <span>{sp.bPrice?.toLocaleString() || '-'}원</span>}
                                                                </td>
                                                                <td style={{ padding: '12px 8px' }}>
                                                                    {isEditing && sp.optionId ? (
                                                                        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                                                                            <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: 'bold' }}>최종: {((editData[siteCd]?.cPrice || 0) + (sp.extraPrice || 0)).toLocaleString()}원</span>
                                                                            <div style={{ fontSize: '11px', color: '#888' }}>(추가: +{sp.extraPrice.toLocaleString()}원)</div>
                                                                        </Space>
                                                                    ) : <span>{sp.cPrice?.toLocaleString() || '-'}원</span>}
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
                        상품이 사이트별로 설정되지 않았습니다.
                    </div>
                )}
            </Modal>
        </Card>
    );
};

export default ProductSiteList;
