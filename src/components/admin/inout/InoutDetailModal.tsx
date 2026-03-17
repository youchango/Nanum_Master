import React, { useState } from 'react';
import { Modal, Table, Typography, Descriptions, Tag, Divider } from 'antd';
import type { InoutDetailResponse } from '@/services/admin/inout/inoutService';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

interface InoutDetailModalProps {
  open: boolean;
  ioCode: string | null;
  onCancel: () => void;
  details: InoutDetailResponse[];
  loading: boolean;
}

/**
 * 입출고 상세 내역 모달
 */
const InoutDetailModal: React.FC<InoutDetailModalProps> = ({ open, ioCode, onCancel, details, loading }) => {
  if (!ioCode && !loading) return null;

  const masterInfo = details.length > 0 ? details[0] : null;

  const columns = [
    {
      title: 'No',
      dataIndex: 'no',
      key: 'no',
      width: 60,
      align: 'center' as const,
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
      title: '브랜드',
      dataIndex: 'brandName',
      key: 'brandName',
      width: 120,
    },
    {
      title: '수량',
      dataIndex: 'qty',
      key: 'qty',
      width: 100,
      align: 'right' as const,
      render: (val: number) => val.toLocaleString(),
    },
    {
      title: '메모',
      dataIndex: 'memo',
      key: 'memo',
    }
  ];

  return (
    <Modal
      title="입출고 상세 정보"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={900}
    >
      {masterInfo && (
        <Descriptions bordered size="small" column={2}>
          <Descriptions.Item label="입출고 코드">{masterInfo.ioCode}</Descriptions.Item>
          <Descriptions.Item label="유형">
            <Tag color={masterInfo.ioType === 'IN' ? 'blue' : 'orange'}>
              {masterInfo.ioType === 'IN' ? '입고' : '출고'} ({masterInfo.ioCategory})
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="등록자">{masterInfo.supplierName || '-'}</Descriptions.Item>
          <Descriptions.Item label="등록일시">{dayjs(masterInfo.createdAt).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
        </Descriptions>
      )}

      <Divider titlePlacement="left">상세 품목 목록</Divider>

      <Table
        size="small"
        columns={columns}
        dataSource={details}
        rowKey="no"
        loading={loading}
        pagination={false}
      />
    </Modal>
  );
};

export default InoutDetailModal;
