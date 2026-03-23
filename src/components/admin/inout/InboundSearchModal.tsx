import React, { useState } from 'react';
import { Modal, Table, Input, Space, Button, Typography, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutDetailResponse } from '@/services/admin/inout/inoutService';
import dayjs from 'dayjs';

const { Text } = Typography;

interface InboundSearchModalProps {
  open: boolean;
  onCancel: () => void;
  onSelect: (inbound: InoutDetailResponse) => void;
  addedInboundKeys: string[]; // ioCode-no
}

/**
 * 출고용 입고 내역 검색 모달
 */
const InboundSearchModal: React.FC<InboundSearchModalProps> = ({ open, onCancel, onSelect, addedInboundKeys }) => {
  const [params, setParams] = useState({
    page: 1,
    pageSize: 5,
    searchType: 'productName',
    searchKeyword: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['availableInboundSearch', params],
    queryFn: () => inoutService.getAvailableInbound(params),
    enabled: open,
  });

  const list = data?.content || [];
  const total = data?.totalElements || 0;

  const columns = [
    {
      title: '입고 코드',
      dataIndex: 'displayIoCode',
      key: 'displayIoCode',
      width: 150,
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
      title: '잔량',
      dataIndex: 'realQty',
      key: 'realQty',
      align: 'right' as const,
      render: (val: number) => <Text type="success" strong>{val.toLocaleString()}</Text>,
    },
    {
      title: '입고일',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '선택',
      key: 'action',
      width: 80,
      align: 'center' as const,
      render: (_: any, record: InoutDetailResponse) => {
        const key = `${record.ioCode}-${record.no}`;
        const isAdded = addedInboundKeys.includes(key);
        return (
          <Button
            type="primary"
            size="small"
            disabled={isAdded}
            onClick={() => onSelect(record)}
          >
            {isAdded ? '추가됨' : '선택'}
          </Button>
        );
      },
    },
  ];

  return (
    <Modal
      title="출고 가능 입고 내역 검색"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <Space orientation="vertical" style={{ width: '100%' }} size="middle">
        <Space wrap>
          <Input.Search
            placeholder="상품명, 브랜드명, 입고코드 검색"
            style={{ width: 400 }}
            onChange={(e) => setParams({ ...params, searchKeyword: e.target.value })}
            onSearch={() => setParams({ ...params, page: 1 })}
            enterButton
          />
        </Space>

        <Table
          size="small"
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
        />
      </Space>
    </Modal>
  );
};

export default InboundSearchModal;
