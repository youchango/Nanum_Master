import React, { useState } from 'react';
import { Card, Input, Select, Button, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutSearchDTO, InoutDetailResponse } from '@/services/admin/inout/inoutService';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { Option } = Select;
const { Title, Text } = Typography;

/**
 * 입고 관리 페이지
 * 입고 내역 조회 및 검색 기능을 제공합니다.
 */
const InboundListPage: React.FC = () => {
    const navigate = useNavigate();

    // 검색 입력 상태
    const [inputSearchType, setInputSearchType] = useState('all');
    const [inputKeyword, setInputKeyword] = useState('');

    // 실제 쿼리 적용 상태
    const [params, setParams] = useState<InoutSearchDTO>({
        page: 1,
        pageSize: 10,
        searchType: 'all',
        searchKeyword: '',
    });

    // 데이터 조회
    const { data, isLoading } = useQuery({
        queryKey: ['inboundList', params],
        queryFn: () => inoutService.getInboundList(params),
    });

    const list = data?.content || [];
    const total = data?.totalElements || 0;

    /** 검색 버튼 핸들러 */
    const handleSearch = () => {
        setParams({
            ...params,
            page: 1,
            searchType: inputSearchType,
            searchKeyword: inputKeyword,
        });
    };

    /** 초기화 버튼 핸들러 */
    const handleReset = () => {
        setInputSearchType('all');
        setInputKeyword('');
        setParams({ page: 1, pageSize: 10, searchType: 'all', searchKeyword: '' });
    };

    const columns: ColumnsType<InoutDetailResponse> = [
        {
            title: '번호',
            dataIndex: 'rowNum',
            key: 'rowNum',
            width: 70,
            align: 'center',
        },
        {
            title: '입고 코드',
            dataIndex: 'displayIoCode',
            key: 'displayIoCode',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: '유형',
            dataIndex: 'ioType',
            key: 'ioType',
            width: 80,
            render: (type: string) => (
                <Tag color="blue">{type === 'IN' ? '입고' : type}</Tag>
            ),
        },
        {
            title: '공급사',
            dataIndex: 'supplierName',
            key: 'supplierName',
            width: 150,
        },
        {
            title: '상품명',
            dataIndex: 'productName',
            key: 'productName',
            render: (name: string, record: InoutDetailResponse) => (
                <div>
                    <div>{name}</div>
                    {record.optionName && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            [{record.optionName}]
                        </Text>
                    )}
                </div>
            ),
        },
        {
            title: '수량',
            dataIndex: 'qty',
            key: 'qty',
            width: 90,
            align: 'right',
            render: (qty: number) => <Text strong>{(qty || 0).toLocaleString()}</Text>,
        },
        {
            title: '입고일자',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
        },
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>입고 관리</Title>}
            extra={
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => navigate('/admin/inout/inbound/new')}
                >
                    입고 등록
                </Button>
            }
        >
            <SearchFilterBar
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={params.pageSize || 10}
                onPageSizeChange={(size) => setParams({ ...params, pageSize: size, page: 1 })}
            >
                <Select
                    value={inputSearchType}
                    style={{ width: 120 }}
                    onChange={(val) => setInputSearchType(val)}
                >
                    <Option value="all">전체</Option>
                    <Option value="ioCode">입고코드</Option>
                    <Option value="productName">상품명</Option>
                    <Option value="brandName">브랜드명</Option>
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

            <CommonTable<InoutDetailResponse>
                columns={columns}
                dataSource={list}
                rowKey={(record) => `${record.ioCode}-${record.no}`}
                loading={isLoading}
                currentPage={params.page || 1}
                pageSize={params.pageSize || 10}
                totalCount={total}
                onPageChange={(page) => setParams({ ...params, page })}
            />
        </Card>
    );
};

export default InboundListPage;
