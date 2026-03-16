import React, { useState } from 'react';
import { Table, Card, Input, Select, Button, Space, Typography, Tag, message } from 'antd';
import { SearchOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutSearchDTO, InoutDetailResponse } from '@/services/admin/inout/inoutService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

/**
 * 출고 관리 목록 페이지
 */
const OutboundListPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useState<InoutSearchDTO>({
    page: 1,
    pageSize: 10,
    ioType: 'OUT',
    searchType: 'all',
    searchKeyword: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['outboundList', params],
    queryFn: () => inoutService.getOutboundList(params),
  });

  const list = data?.data?.content || [];
  const total = data?.data?.totalElements || 0;

  const columns = [
    {
      title: '번호',
      dataIndex: 'rowNum',
      key: 'rowNum',
      width: 70,
      align: 'center' as const,
    },
    {
      title: '출고 코드',
      dataIndex: 'displayIoCode',
      key: 'displayIoCode',
      width: 150,
    },
    {
      title: '유형',
      dataIndex: 'ioType',
      key: 'ioType',
      width: 80,
      render: (type: string) => <Tag color="orange">{type === 'OUT' ? '출고' : type}</Tag>,
    },
    {
      title: '공급사',
      dataIndex: 'supplierName',
      key: 'supplierName',
      width: 120,
    },
    {
      title: '상품명',
      dataIndex: 'productName',
      key: 'productName',
      render: (name: string, record: InoutDetailResponse) => (
        <div>
          <Text strong>{name}</Text>
          {record.optionName && <div style={{ fontSize: 12, color: '#888' }}>[{record.optionName}]</div>}
        </div>
      ),
    },
    {
      title: '수량',
      dataIndex: 'qty',
      key: 'qty',
      width: 80,
      align: 'right' as const,
      render: (qty: number) => qty.toLocaleString(),
    },
    {
      title: '출고일자',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '관리',
      key: 'action',
      width: 80,
      align: 'center' as const,
      render: (_: any, record: InoutDetailResponse) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => message.warning('삭제 기능은 준비 중입니다.')}
        />
      ),
    },
  ];

  const onSearch = () => {
    setParams({ ...params, page: 1 });
  };

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>출고 관리</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/inout/outbound/new')}
        >
          출고 등록
        </Button>
      </div>

      <Card size="small">
        <Space wrap>
          <Select
            value={params.searchType}
            style={{ width: 120 }}
            onChange={(val) => setParams({ ...params, searchType: val })}
          >
            <Option value="all">전체</Option>
            <Option value="productName">상품명</Option>
            <Option value="brandName">브랜드</Option>
            <Option value="ioCode">출고코드</Option>
          </Select>
          <Input.Search
            placeholder="검색어를 입력하세요"
            style={{ width: 300 }}
            value={params.searchKeyword}
            onChange={(e) => setParams({ ...params, searchKeyword: e.target.value })}
            onSearch={onSearch}
            enterButton
          />
        </Space>
      </Card>

      <Table
        columns={columns}
        dataSource={list}
        rowKey={(record) => `${record.ioCode}-${record.no}`}
        loading={isLoading}
        pagination={{
          current: params.page,
          pageSize: params.pageSize,
          total: total,
          showSizeChanger: true,
          placement: ['bottomCenter'],
        }}
      />
    </Space>
  );
};

export default OutboundListPage;
