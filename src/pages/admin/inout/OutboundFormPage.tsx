import React, { useState } from 'react';
import { Card, Space, Typography, Form, Select, Button, Table, InputNumber, Input, message } from 'antd';
import { DeleteOutlined, PlusOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import InboundSearchModal from '@/components/admin/inout/InboundSearchModal';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutDetailResponse, OutboundItem, OutboundRequest } from '@/services/admin/inout/inoutService';
import { useAuthStore } from '@/store/useAuthStore';

const { Title, Text } = Typography;
const { Option } = Select;

interface SelectedItem extends OutboundItem {
  key: string; // ioCode-no
  availableStock: number;
}

/**
 * 출고 등록 페이지
 */
const OutboundFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { member } = useAuthStore();

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [inboundModalOpen, setInboundModalOpen] = useState(false);

  // 입고 내역 선택 시 처리
  const handleInboundSelect = (inbound: InoutDetailResponse) => {
    const key = `${inbound.ioCode}-${inbound.no}`;

    const newItem: SelectedItem = {
      key: key,
      inIoCode: inbound.ioCode,
      inNo: inbound.no,
      productId: Number(inbound.productId), // String -> Number 변환 확인 (타입 불일치 대비)
      productName: inbound.productName,
      optionName: inbound.optionName,
      brandName: inbound.brandName,
      availableStock: inbound.realQty || 0,
      qty: 1,
      memo: '',
    };
    setSelectedItems([...selectedItems, newItem]);
    setInboundModalOpen(false);
  };

  // 항목 삭제
  const removeItem = (key: string) => {
    setSelectedItems(selectedItems.filter(item => item.key !== key));
  };

  // 수량 변경
  const updateQty = (key: string, qty: number | null) => {
    setSelectedItems(selectedItems.map(item =>
      item.key === key ? { ...item, qty: qty || 1 } : item
    ));
  };

  // 메모 변경
  const updateMemo = (key: string, memo: string) => {
    setSelectedItems(selectedItems.map(item =>
      item.key === key ? { ...item, memo: memo } : item
    ));
  };

  // 등록 처리
  const onFinish = async (values: any) => {
    if (selectedItems.length === 0) {
      message.error('출고할 항목을 선택해주세요.');
      return;
    }

    // 수량 검증
    const invalidItem = selectedItems.find(item => item.qty > item.availableStock);
    if (invalidItem) {
      message.error(`${invalidItem.productName}의 출고 수량이 재고 잔량을 초과했습니다.`);
      return;
    }

    try {
      const request: OutboundRequest = {
        ioCategory: values.ioCategory,
        managerCode: member?.managerCode || '',
        items: selectedItems.map(({ key, availableStock, ...rest }) => rest),
      };

      await inoutService.registerOutbound(request);
      message.success('출고 등록이 완료되었습니다.');
      navigate('/admin/inout/outbound');
    } catch (error: any) {
      message.error('출고 등록 중 오류가 발생했습니다.');
    }
  };

  const columns = [
    {
      title: '상품명 (입고정보)',
      key: 'productName',
      render: (_: any, record: SelectedItem) => (
        <div>
          <Text strong>{record.productName}</Text>
          {record.optionName && <div style={{ fontSize: 11, color: '#888' }}>[{record.optionName}]</div>}
          <div style={{ fontSize: 11, color: '#1890ff' }}>{record.inIoCode}-{record.inNo}</div>
        </div>
      ),
    },
    {
      title: '브랜드',
      dataIndex: 'brandName',
      key: 'brandName',
      width: 100,
    },
    {
      title: '가용 재고',
      dataIndex: 'availableStock',
      key: 'availableStock',
      width: 100,
      align: 'right' as const,
      render: (val: number) => <Text style={{ color: val > 0 ? '#52c41a' : '#f5222d' }}>{val.toLocaleString()}</Text>,
    },
    {
      title: '출고 수량',
      key: 'qty',
      width: 120,
      render: (_: any, record: SelectedItem) => (
        <InputNumber
          min={1}
          max={record.availableStock}
          value={record.qty}
          onChange={(val) => updateQty(record.key, val)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '메모',
      key: 'memo',
      render: (_: any, record: SelectedItem) => (
        <Input
          placeholder="참고 사항"
          value={record.memo}
          onChange={(e) => updateMemo(record.key, e.target.value)}
        />
      ),
    },
    {
      title: '삭제',
      key: 'action',
      width: 60,
      align: 'center' as const,
      render: (_: any, record: SelectedItem) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.key)}
        />
      ),
    },
  ];

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} />
          <Title level={4} style={{ margin: 0 }}>출고 등록</Title>
        </Space>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={() => form.submit()}
        >
          저장하기
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Card title="기본 정보" size="small">
          <Form.Item
            label="출고 유형"
            name="ioCategory"
            rules={[{ required: true, message: '출고 유형을 선택해주세요.' }]}
            initialValue="일반 출고"
          >
            <Select style={{ width: 220 }}>
              <Option value="일반 출고">일반 출고</Option>
              <Option value="생산 출고">생산 출고</Option>
              <Option value="반환 출고">반환 출고</Option>
              <Option value="폐기/손실 출고">폐기/손실 출고</Option>
            </Select>
          </Form.Item>
        </Card>

        <Card
          title="출고 대상 목록 (입고 내역 선택)"
          size="small"
          extra={
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={() => setInboundModalOpen(true)}
            >
              입고 내역 추가
            </Button>
          }
          style={{ marginTop: 24 }}
        >
          <Table
            columns={columns}
            dataSource={selectedItems}
            rowKey="key"
            pagination={false}
            locale={{ emptyText: '선택된 출고 대상이 없습니다.' }}
          />
        </Card>
      </Form>

      <InboundSearchModal
        open={inboundModalOpen}
        onCancel={() => setInboundModalOpen(false)}
        onSelect={handleInboundSelect}
        addedInboundKeys={selectedItems.map(i => i.key)}
      />
    </Space>
  );
};

export default OutboundFormPage;
