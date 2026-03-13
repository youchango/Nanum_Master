import React, { useState } from 'react';
import { Button, Space, Tag, Card, Typography } from 'antd';
import CommonTable from '@/components/common/CommonTable';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { shopService } from '@/services/admin/shop/shopService';
import type { ColumnsType } from 'antd/es/table';
import type { ShopDTO } from '@/services/admin/shop/shopService';

const ShopListPage: React.FC = () => {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const { Title } = Typography;
    const pageSize = 10; // Default page size

    const { data: shopList, isLoading, isError } = useQuery({
        queryKey: ['shops'],
        queryFn: async () => {
            const res = await shopService.getList();
            return res.data?.data?.data || res.data?.data || res.data; // Hande ApiResponse wrapper
        },
    });

    const columns: ColumnsType<ShopDTO> = [
        {
            title: '사이트 코드',
            dataIndex: 'siteCd',
            key: 'siteCd',
        },
        {
            title: '상점명',
            dataIndex: 'shopName',
            key: 'shopName',
        },
        {
            title: '도메인',
            dataIndex: 'shopDomain',
            key: 'shopDomain',
        },
        {
            title: '운영 모드',
            dataIndex: 'shopMode',
            key: 'shopMode',
            render: (mode: string) => (
                <Tag color={mode === 'RUN' ? 'green' : 'orange'}>{mode}</Tag>
            ), // Assuming RUN / DEV or similar
        },
        {
            title: '상태',
            dataIndex: 'shopStatus',
            key: 'shopStatus',
            render: (status: string) => (
                <Tag color={status === 'OK' ? 'blue' : 'red'}>{status}</Tag>
            ),
        },
        {
            title: '관리',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => navigate(`/admin/shops/${record.shopKey}`)}
                    >
                        수정
                    </Button>
                </Space>
            ),
        },
    ];

    if (isError) {
        return <div>Error loading shops</div>;
    }

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>상점 관리</Title>}
            extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/shops/new')}>
                    상점 등록
                </Button>
            }
        >
            <CommonTable
                columns={columns}
                dataSource={shopList || []}
                rowKey="shopKey"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={shopList?.length || 0}
                onPageChange={(page) => setCurrentPage(page)}
            />
        </Card>
    );
};

export default ShopListPage;
