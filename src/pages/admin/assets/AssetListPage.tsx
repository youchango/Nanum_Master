import React, { useState } from 'react';
import { Card, Button, Input, Space, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AuditOutlined, EditOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { getAssetList, type AssetMasterDTO } from '../../../services/adminService';
import { useNavigate } from 'react-router-dom';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';

const AssetListPage: React.FC = () => {
    const navigate = useNavigate();
    // UI States
    const [inputKeyword, setInputKeyword] = useState('');
    // Query States
    const [queryKeyword, setQueryKeyword] = useState('');

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    const { data: assetData, isLoading } = useQuery({
        queryKey: ['assetList', queryKeyword, currentPage, pageSize],
        queryFn: () => getAssetList({ 
            keyword: queryKeyword,
            page: currentPage,
            recordSize: pageSize
        }),
        select: (res) => res.data.data // Map to list
    });

    // 검색 및 초기화 핸들러
    // 검색 및 초기화 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
    };

    const handleReset = () => {
        setInputKeyword('');
        setQueryKeyword('');
        setCurrentPage(1);
    };

    const columns: ColumnsType<AssetMasterDTO> = [
        {
            title: 'No',
            dataIndex: 'assetMasterId',
            key: 'assetMasterId',
            width: 70,
        },
        {
            title: '회원(ID)',
            key: 'memberName',
            render: (_, record) => `${record.memberName || ''} (${record.memberId})`
        },
        {
            title: '건물 유형',
            dataIndex: 'buildingTypeName', // Now available in DTO
            key: 'buildingTypeName',
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        {
            title: '건물명',
            dataIndex: 'buildingName',
            key: 'buildingName',
            render: (text) => text || '-'
        },
        {
            title: '주소',
            dataIndex: 'buildingAddress',
            key: 'buildingAddress',
            render: (text, record) => `${text} ${record.buildingAddressDetail || ''}`
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text) => text ? text.substring(0, 10) : '-'
        },
        {
            title: '관리',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button 
                        size="small"
                        icon={<AuditOutlined />}
                        onClick={() => navigate(`/admin/assets/${record.assetMasterId}/facilities`)}
                    >
                        시설 관리
                    </Button>
                    <Button 
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => navigate(`/admin/assets/new?assetId=${record.assetMasterId}`)} // Assuming new page handles edit mode logic yet to be implemented or reusing similar form
                    >
                        수정
                    </Button>
                </Space>
            ),
        }
    ];

    return (
        <Card title="계약/시설 관리" extra={<Button type="primary" onClick={() => navigate('/admin/assets/new')}>계약 등록</Button>}>
            <SearchFilterBar 
                onSearch={handleSearch} 
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Input 
                    placeholder="회원명/주소 검색" 
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }} 
                    allowClear
                />
            </SearchFilterBar>
            
            <CommonTable 
                columns={columns} 
                dataSource={assetData?.assetList || []} 
                rowKey="assetMasterId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={assetData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />
        </Card>
    );
};

export default AssetListPage;
