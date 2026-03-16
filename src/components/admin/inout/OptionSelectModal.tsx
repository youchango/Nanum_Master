import React from 'react';
import { Modal, Table, Button, Typography } from 'antd';
import type { InoutProductResponse } from '@/services/admin/inout/inoutService';

const { Text } = Typography;

interface OptionSelectModalProps {
  open: boolean;
  product: InoutProductResponse | null;
  onCancel: () => void;
  onSelect: (option: InoutProductResponse.OptionResponse) => void;
  addedOptionIds: number[];
}

/**
 * 옵션 선택 모달
 */
const OptionSelectModal: React.FC<OptionSelectModalProps> = ({ open, product, onCancel, onSelect, addedOptionIds }) => {
  if (!product) return null;

  const columns = [
    {
      title: '옵션명',
      key: 'optionName',
      render: (_: any, record: InoutProductResponse.OptionResponse) => {
        const names = [record.name1, record.name2, record.name3].filter(Boolean);
        return names.join(' / ');
      },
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
      title: '선택',
      key: 'action',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: InoutProductResponse.OptionResponse) => {
        const isAdded = addedOptionIds.includes(Number(record.optionId));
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
      title={`옵션 선택 - ${product.productName}`}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={600}
    >
      <Table
        size="small"
        columns={columns}
        dataSource={product.options || []}
        rowKey="optionId"
        pagination={false}
      />
    </Modal>
  );
};

export default OptionSelectModal;
