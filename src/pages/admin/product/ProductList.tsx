import React, { useState } from 'react';
import { Card, Tag, Image, App, Button, Select, Input, TreeSelect, Typography, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';

import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import ActionButtons from '@/components/common/ActionButtons';
import { getProducts, deleteProduct, updateProductStatus } from '@/services/admin/product/productService';
import { getCategoryTree } from '@/services/admin/product/categoryService';
import { useAuthStore } from '@/store/useAuthStore';
import type { Product, ProductSearchDTO } from '@/services/admin/product/productService';
import type { ProductCategory } from '@/services/admin/product/categoryService';

const ProductList: React.FC = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { member } = useAuthStore();
    const { Title } = Typography;
    const [searchParams, setSearchParams] = useState<ProductSearchDTO>({
        page: 1,
        size: 10,
        // ADMIN은 로그인 시 자신의 siteCd만 조회. MASTER/SCM은 초기화 없음('')
        siteCd: member?.role === 'ROLE_ADMIN' ? member.siteCd : '',
        searchType: 'ALL'
    });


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
            dataIndex: 'categoryId',
            key: 'categoryId',
            width: 200,
            render: (categoryIdList: number[], record: Product) => {
                if (!categories || !categoryIdList || categoryIdList.length === 0) return record.categoryName || '-';

                // Helper function to find a category path
                const findCategoryPath = (nodes: ProductCategory[], targetId: number, currentPath: string[] = []): string[] | null => {
                    for (const node of nodes) {
                        const path = [...currentPath, node.categoryName];
                        if (node.categoryId === targetId) {
                            return path;
                        }
                        if (node.children && node.children.length > 0) {
                            const found = findCategoryPath(node.children, targetId, path);
                            if (found) return found;
                        }
                    }
                    return null;
                };

                // Assume the last ID in the list is the most specific leaf node
                const targetCategoryId = categoryIdList[categoryIdList.length - 1];
                const basePath = findCategoryPath(categories, targetCategoryId);

                if (basePath && basePath.length > 0) {
                    return basePath.join(' > ');
                }

                return record.categoryName || '-';
            }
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
            title: '재고 상태',
            key: 'stockStatus',
            width: 120,
            align: 'center',
            render: (_: any, record: Product) => {
                const safety = record.safetyStock || 0;
                let isLow = false;

                if (record.optionYn === 'N') {
                    // 단일 상품
                    const qty = record.stockQuantity || 0;
                    isLow = qty < safety;
                } else {
                    // 옵션 상품 (옵션 중 하나라도 기준치 미만이면 재고 부족)
                    if (record.options && record.options.length > 0) {
                        isLow = record.options.some(opt => (opt.stockQuantity || 0) < safety);
                    }
                }

                if (isLow) {
                    return <Tag color="error">재고 부족</Tag>;
                }
                return <Tag color="success">정상</Tag>;
            }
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
        <Card
            title={<Title level={2} style={{ margin: 0 }}>상품 목록</Title>}
            extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/products/new')}>
                    상품 등록
                </Button>
            }
        >
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                <SearchFilterBar
                    onSearch={() => handleSearch(searchParams)}
                    onReset={() => setSearchParams({ page: 1, size: 10, searchType: 'ALL' })}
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
                        defaultValue="ALL"
                        value={searchParams.searchType || 'ALL'}
                        style={{ width: 120 }}
                        onChange={(value) => setSearchParams({ ...searchParams, searchType: value })}
                    >
                        <Select.Option value="ALL">전체</Select.Option>
                        <Select.Option value="NAME">상품명</Select.Option>
                        <Select.Option value="BRAND">브랜드명</Select.Option>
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
        </Card>
    );
};

export default ProductList;
