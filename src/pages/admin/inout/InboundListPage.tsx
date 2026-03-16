import React, { useState } from 'react';
import { Table, Card, Input, Select, Button, Space, Typography, Tag, message } from 'antd';
import { SearchOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutSearchDTO, InoutDetailResponse } from '@/services/admin/inout/inoutService';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text } = Typography;

/**
 * 입고 관리 페이지
 * 입고 내역 조회 및 검색 기능을 제공합니다.
 */
const InboundListPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useState<InoutSearchDTO>({
    page: 1,
    pageSize: 10,
    searchType: 'all',
    searchKeyword: '',
  });

  // 데이터 조회
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['inboundList', params],
    queryFn: () => inoutService.getInboundList(params),
  });

  const list = data?.data?.content || [];
  const total = data?.data?.totalElements || 0;

  // 검색 핸들러
  const handleSearch = () => {
    setParams({ ...params, page: 1 });
  };

  // 삭제 핸들러 (준비중)
  const handleDelete = (ioCode: string, no: number) => {
    message.info(`${ioCode}-${no} 삭제 기능은 준비중입니다.`);
  };

  // 컬럼 정의
  const columns = [
    {
      title: '번호',
      dataIndex: 'rowNum',
      key: 'rowNum',
      width: 70,
      align: 'center' as const,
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
      render: (type: string) => (
        <Tag color="blue">{type === 'IN' ? '입고' : type}</Tag>
      ),
    },
    {
      title: '공급사',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      title: '상품명',
      dataIndex: 'productName',
      key: 'productName',
      render: (name: string, record: InoutDetailResponse) => (
        <div>
          <div>{name}</div>
          {record.optionName && <Text type="secondary" style={{ fontSize: 12 }}>[{record.optionName}]</Text>}
        </div>
      ),
    },
    {
      title: '수량',
      dataIndex: 'qty',
      key: 'qty',
      align: 'right' as const,
      render: (qty: number) => <Text strong>{qty.toLocaleString()}</Text>,
    },
    {
      title: '입고일자',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '관리',
      key: 'action',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: InoutDetailResponse) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.ioCode, record.no)}
        >
          삭제
        </Button>
      ),
    },
  ];

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>입고 관리</Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/inout/inbound/new')}
        >
          입고 등록
        </Button>
      </div>

      <Card size="small">
        <Space wrap>
          <Select
            defaultValue="all"
            style={{ width: 120 }}
            onChange={(val) => setParams({ ...params, searchType: val })}
          >
            <Option value="all">전체</Option>
            <Option value="ioCode">입고코드</Option>
            <Option value="productName">상품명</Option>
            <Option value="brandName">브랜드명</Option>
          </Select>
          <Input.Search
            placeholder="검색어를 입력하세요"
            style={{ width: 300 }}
            onSearch={handleSearch}
            onChange={(e) => setParams({ ...params, searchKeyword: e.target.value })}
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
          onChange: (page) => setParams({ ...params, page }),
          showSizeChanger: false,
          placement: ['bottomCenter'],
        }}
        bordered
      />
    </Space>
  );
};

export default InboundListPage;
