import React, { useState } from 'react';
import { Modal, Table, Input, Space, Button, Typography, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutProductResponse } from '@/services/admin/inout/inoutService';

const { Text } = Typography;

interface ProductSearchModalProps {
  open: boolean;
  onCancel: () => void;
  onSelect: (product: InoutProductResponse) => void;
  addedProductIds: number[];
  pageSize?: number;
}

/**
 * 입출고용 상품 검색 모달
 */
const ProductSearchModal: React.FC<ProductSearchModalProps> = ({ open, onCancel, onSelect, addedProductIds, pageSize = 10 }) => {
  const [params, setParams] = useState({
    page: 1,
    pageSize: pageSize,
    searchType: 'all',
    searchKeyword: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['inoutProductSearch', params],
    queryFn: () => inoutService.searchProducts(params),
    enabled: open,
  });

  const list = data?.content || [];
  const total = data?.totalElements || 0;

  const columns = [
    {
      title: '브랜드',
      dataIndex: 'brandName',
      key: 'brandName',
    },
    {
      title: '상품명',
      dataIndex: 'productName',
      key: 'productName',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '재고',
      dataIndex: 'stockQuantity',
      key: 'stockQuantity',
      align: 'right' as const,
      render: (val: number) => val?.toLocaleString() || 0,
    },
    {
      title: '실재고',
      dataIndex: 'realStock',
      key: 'realStock',
      align: 'right' as const,
      render: (val: number) => <Text type="success">{val?.toLocaleString() || 0}</Text>,
    },
    {
      title: '상태',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        let text = status;
        if (status === 'SALE') { color = 'green'; text = '판매중'; }
        else if (status === 'STOP') { color = 'red'; text = '판매중지'; }
        else if (status === 'SOLD_OUT') { color = 'orange'; text = '품절'; }
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '재고 상태',
      key: 'stockStatus',
      align: 'center' as const,
      render: (_: any, record: InoutProductResponse) => {
        const safety = record.safetyStock || 0;
        const current = record.realStock || 0;
        if (current < safety) {
          return <Tag color="error">재고 부족</Tag>;
        }
        return <Tag color="success">정상</Tag>;
      },
    },
    {
      title: '선택',
      key: 'action',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: InoutProductResponse) => {
        const isAdded = addedProductIds.includes(Number(record.productId));
        return (
          <Button
            type="primary"
            size="small"
            disabled={isAdded}
            onClick={() => onSelect(record)}
          >
            {isAdded ? '추가됨' : '추가'}
          </Button>
        );
      },
    },
  ];

  return (
    <Modal
      title="상품 검색"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <Space orientation="vertical" style={{ width: '100%' }} size="middle">
        <Space>
          <Input
            placeholder="상품명 또는 브랜드명 검색"
            style={{ width: 300 }}
            onChange={(e) => setParams({ ...params, searchKeyword: e.target.value })}
            onPressEnter={() => setParams({ ...params, page: 1 })}
          />
          <Button type="primary" icon={<SearchOutlined />} onClick={() => setParams({ ...params, page: 1 })}>
            검색
          </Button>
        </Space>

        <Table
          size="small"
          columns={columns}
          dataSource={list}
          rowKey="productId"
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

export default ProductSearchModal;
