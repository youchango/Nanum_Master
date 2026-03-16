import React, { useState } from 'react';
import { Table, Card, Input, Select, Button, Space, Typography, Tag, DatePicker } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutSearchDTO, InoutDetailResponse } from '@/services/admin/inout/inoutService';
import InoutDetailModal from '@/components/admin/inout/InoutDetailModal';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

/**
 * 입출고 현황 페이지
 */
const InoutStatusPage: React.FC = () => {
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
    queryFn: () => selectedIoCode ? inoutService.getInoutDetails(selectedIoCode) : Promise.resolve(null),
    enabled: !!selectedIoCode && detailModalOpen,
  });

  const list = data?.data?.content || [];
  const total = data?.data?.totalElements || 0;

  const showDetails = (ioCode: string) => {
    setSelectedIoCode(ioCode);
    setDetailModalOpen(true);
  };

  const columns = [
    {
      title: '번호',
      dataIndex: 'rowNum',
      key: 'rowNum',
      width: 70,
      align: 'center' as const,
    },
    {
      title: '입출고 코드',
      dataIndex: 'displayIoCode',
      key: 'displayIoCode',
      width: 150,
      render: (text: string, record: InoutDetailResponse) => (
        <Button type="link" onClick={() => showDetails(record.ioCode)} style={{ padding: 0 }}>
          {text}
        </Button>
      )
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
      title: '일자',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '상세',
      key: 'action',
      width: 60,
      align: 'center' as const,
      render: (_: any, record: InoutDetailResponse) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => showDetails(record.ioCode)}
        />
      ),
    },
  ];

  const onSearch = () => {
    setParams({ ...params, page: 1 });
  };

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <Title level={4} style={{ margin: 0 }}>입출고 현황</Title>

      <Card size="small">
        <Space wrap>
          <Select
            value={params.ioType}
            placeholder="전체 유형"
            style={{ width: 100 }}
            onChange={(val) => setParams({ ...params, ioType: val })}
            allowClear
          >
            <Option value="IN">입고</Option>
            <Option value="OUT">출고</Option>
          </Select>
          <Select
            value={params.searchType}
            style={{ width: 120 }}
            onChange={(val) => setParams({ ...params, searchType: val })}
          >
            <Option value="all">전체</Option>
            <Option value="productName">상품명</Option>
            <Option value="brandName">브랜드</Option>
            <Option value="ioCode">코드</Option>
          </Select>
          <Input.Search
            placeholder="검색어 입력"
            style={{ width: 250 }}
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

      <InoutDetailModal
        open={detailModalOpen}
        ioCode={selectedIoCode}
        onCancel={() => setDetailModalOpen(false)}
        details={detailData?.data || []}
        loading={detailLoading}
      />
    </Space>
  );
};

export default InoutStatusPage;
