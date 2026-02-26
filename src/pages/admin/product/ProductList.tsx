import React, { useState } from 'react';
import { Card, Tag, Image, message, Button, Select, Input } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';

import PageHeader from '../../../components/common/PageHeader';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';
import ActionButtons from '../../../components/common/ActionButtons';
import { getProducts, deleteProduct, updateProductStatus } from '../../../services/admin/product/productService';
import type { Product, ProductSearchDTO } from '../../../services/admin/product/productService';

const ProductList: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useState<ProductSearchDTO>({ page: 1, size: 10 });

    const { data, isLoading } = useQuery({
        queryKey: ['products', searchParams],
        queryFn: () => getProducts(searchParams),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteProduct,
        onSuccess: () => {
            message.success('상품이 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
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
            title: '판매가',
            dataIndex: 'salePrice',
            key: 'salePrice',
            width: 120,
            render: (price: number) => `${price.toLocaleString()}원`,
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
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_: any, record: Product) => (
                <ActionButtons
                    onEdit={() => navigate(`/admin/products/${record.id}`)}
                    onDelete={() => handleDelete(record.id)}
                    deleteMessage="정말 상품을 삭제하시겠습니까? (복구 불가)"
                />
            ),
        },
    ];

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

            <SearchFilterBar
                onSearch={() => handleSearch(searchParams)}
                onReset={() => setSearchParams({ page: 1, size: 10 })}
                pageSize={searchParams.size}
                onPageSizeChange={(size) => setSearchParams({ ...searchParams, size, page: 1 })}
            >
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
                    dataSource={data?.content || []}
                    loading={isLoading}
                    currentPage={searchParams.page || 1}
                    pageSize={searchParams.size || 10}
                    totalCount={data?.totalElements || 0}
                    onPageChange={(page: number) => setSearchParams({ ...searchParams, page })}
                    rowKey="id"
                />
            </Card>
        </div>
    );
};

export default ProductList;
