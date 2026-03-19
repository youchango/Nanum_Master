import React, { useState } from 'react';
import { Card, Input, Select, Button, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutSearchDTO, InoutStatusResponse } from '@/services/admin/inout/inoutService';
import InoutDetailModal from '@/components/admin/inout/InoutDetailModal';
import dayjs from 'dayjs';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { Title, Text } = Typography;
const { Option } = Select;

/**
 * 입출고 현황 페이지
 * 입고/출고 내역의 통합 현황 조회 및 상세 모달을 제공합니다.
 */
const InoutStatusPage: React.FC = () => {
    // 검색 입력 상태
    const [inputIoType, setInputIoType] = useState<string | undefined>(undefined);
    const [inputSearchType, setInputSearchType] = useState('all');
    const [inputKeyword, setInputKeyword] = useState('');

    // 실제 쿼리 적용 상태
    const [params, setParams] = useState<InoutSearchDTO>({
        page: 1,
        pageSize: 10,
        searchType: 'all',
        searchKeyword: '',
    });

    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedIoCode, setSelectedIoCode] = useState<string | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['inoutStatus', params],
        queryFn: () => inoutService.getInoutStatus(params),
    });

    const { data: detailData, isLoading: detailLoading } = useQuery({
        queryKey: ['inoutDetail', selectedIoCode],
        queryFn: () =>
            selectedIoCode ? inoutService.getInoutDetails(selectedIoCode) : Promise.resolve(null),
        enabled: !!selectedIoCode && detailModalOpen,
    });

    const list = data?.content || [];
    const total = data?.totalElements || 0;

    /** 상세 모달 열기 */
    const showDetails = (ioCode: string) => {
        setSelectedIoCode(ioCode);
        setDetailModalOpen(true);
    };

    /** 검색 버튼 핸들러 */
    const handleSearch = () => {
        setParams({
            ...params,
            page: 1,
            ioType: inputIoType,
            searchType: inputSearchType,
            searchKeyword: inputKeyword,
        });
    };

    /** 초기화 버튼 핸들러 */
    const handleReset = () => {
        setInputIoType(undefined);
        setInputSearchType('all');
        setInputKeyword('');
        setParams({ page: 1, pageSize: 10, searchType: 'all', searchKeyword: '' });
    };

    const columns: ColumnsType<InoutStatusResponse> = [
        {
            title: '번호',
            dataIndex: 'rowNum',
            key: 'rowNum',
            width: 70,
            align: 'center',
        },
        {
            title: '입출고 코드',
            dataIndex: 'ioCode',
            key: 'ioCode',
            width: 150,
            render: (text: string, record: any) => (
                <Button type="link" onClick={() => showDetails(record.ioCode)} style={{ padding: 0 }}>
                    {text}
                </Button>
            ),
        },
        {
            title: '유형',
            dataIndex: 'ioType',
            key: 'ioType',
            width: 80,
            render: (type: string) => (
                <Tag color={type === 'IN' ? 'blue' : 'orange'}>
                    {type === 'IN' ? '입고' : '출고'}
                </Tag>
            ),
        },
        {
            title: '구분',
            dataIndex: 'ioCategory',
            key: 'ioCategory',
            width: 100,
        },
        {
            title: '브랜드',
            dataIndex: 'brandName',
            key: 'brandName',
            width: 120,
        },
        {
            title: '상품명',
            dataIndex: 'productName',
            key: 'productName',
            render: (name: string) => <Text strong>{name}</Text>,
        },
        {
            title: '공급자',
            dataIndex: 'supplierName',
            key: 'supplierName',
            width: 150,
        },
        {
            title: '일자',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
        },
        {
            title: '상세',
            key: 'action',
            width: 80,
            align: 'center',
            render: (_: any, record: any) => (
                <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => showDetails(record.ioCode)}
                />
            ),
        },
    ];

    return (
        <Card title={<Title level={2} style={{ margin: 0 }}>입출고 현황</Title>}>
            <SearchFilterBar
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={params.pageSize || 10}
                onPageSizeChange={(size) => setParams({ ...params, pageSize: size, page: 1 })}
            >
                {/* 입/출고 유형 필터 */}
                <Select
                    value={inputIoType}
                    placeholder="유형 전체"
                    style={{ width: 110 }}
                    onChange={(val) => setInputIoType(val)}
                    allowClear
                >
                    <Option value="IN">입고</Option>
                    <Option value="OUT">출고</Option>
                </Select>

                {/* 검색 기준 */}
                <Select
                    value={inputSearchType}
                    style={{ width: 120 }}
                    onChange={(val) => setInputSearchType(val)}
                >
                    <Option value="all">전체</Option>
                    <Option value="productName">상품명</Option>
                    <Option value="brandName">브랜드</Option>
                    <Option value="ioCode">코드</Option>
                </Select>

                <Input
                    placeholder="검색어를 입력하세요"
                    style={{ width: 250 }}
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    allowClear
                />
            </SearchFilterBar>

            <CommonTable<InoutStatusResponse>
                columns={columns}
                dataSource={list}
                rowKey={(record) => record.ioCode}
                loading={isLoading}
                currentPage={params.page || 1}
                pageSize={params.pageSize || 10}
                totalCount={total}
                onPageChange={(page) => setParams({ ...params, page })}
            />

            <InoutDetailModal
                open={detailModalOpen}
                ioCode={selectedIoCode}
                onCancel={() => setDetailModalOpen(false)}
                details={detailData || []}
                loading={detailLoading}
            />
        </Card>
    );
};

export default InoutStatusPage;
