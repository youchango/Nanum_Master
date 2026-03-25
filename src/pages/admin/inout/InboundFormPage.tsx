import React, { useState } from 'react';
import { Card, Space, Typography, Form, Select, Button, Table, InputNumber, Input, App } from 'antd';
import { DeleteOutlined, PlusOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import ProductSearchModal from '@/components/admin/inout/ProductSearchModal';
import OptionSelectModal from '@/components/admin/inout/OptionSelectModal';
import inoutService from '@/services/admin/inout/inoutService';
import type { InoutProductResponse, InboundItem, InboundRequest } from '@/services/admin/inout/inoutService';
import { useAuthStore } from '@/store/useAuthStore';

const { Title, Text } = Typography;
const { Option } = Select;

interface SelectedItem extends InboundItem {
  key: string; // productId + optionId
  currentStock: number;
}

/**
 * 입고 등록 페이지
 */
const InboundFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const { member } = useAuthStore();

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<InoutProductResponse | null>(null);

  // 상품 선택 시 처리
  const handleProductSelect = (product: InoutProductResponse) => {
    if (product.optionYn === 'Y') {
      setCurrentProduct(product);
      setOptionModalOpen(true);
    } else {
      const newItem: SelectedItem = {
        key: `p${product.productId}`,
        productId: Number(product.productId),
        productName: product.productName,
        brandName: product.brandName,
        currentStock: product.stockQuantity || 0,
        qty: 1,
      };
      setSelectedItems([...selectedItems, newItem]);
    }
  };

  // 옵션 선택 시 처리
  const handleOptionSelect = (option: InoutProductResponse.OptionResponse) => {
    if (!currentProduct) return;

    const newItem: SelectedItem = {
      key: `p${currentProduct.productId}o${option.optionId}`,
      productId: Number(currentProduct.productId),
      productName: currentProduct.productName,
      optionId: Number(option.optionId),
      optionName: [option.name1, option.name2, option.name3].filter(Boolean).join(' / '),
      brandName: currentProduct.brandName,
      currentStock: option.stockQuantity || 0,
      qty: 1,
    };
    setSelectedItems([...selectedItems, newItem]);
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
      item.key === key ? { ...item, memo } : item
    ));
  };

  // 등록 처리
  const onFinish = async (values: any) => {
    if (selectedItems.length === 0) {
      message.error('입고할 상품을 선택해주세요.');
      return;
    }

    try {
      const request: InboundRequest = {
        ioCategory: values.ioCategory,
        managerCode: member?.managerCode || '',
        items: selectedItems.map(({ key, currentStock, ...rest }) => ({
          ...rest,
          memo: rest.memo || values.memo // 개별 메모가 없으면 기본 비고 사용 가능 (필요시)
        })),
      };

      await inoutService.registerInbound(request);
      message.success('입고 등록이 완료되었습니다.');
      navigate('/admin/inout/inbound');
    } catch (error: any) {
      message.error('입고 등록 중 오류가 발생했습니다.');
    }
  };

  const columns = [
    {
      title: '상품명',
      key: 'productName',
      render: (_: any, record: SelectedItem) => (
        <div>
          <Text strong>{record.productName}</Text>
          {record.optionName && <div style={{ fontSize: 12, color: '#888' }}>[{record.optionName}]</div>}
        </div>
      ),
    },
    {
      title: '브랜드',
      dataIndex: 'brandName',
      key: 'brandName',
    },
    {
      title: '현재 재고',
      dataIndex: 'currentStock',
      key: 'currentStock',
      align: 'right' as const,
      render: (val: number) => val.toLocaleString(),
    },
    {
      title: '입고 수량',
      key: 'qty',
      width: 120,
      render: (_: any, record: SelectedItem) => (
        <InputNumber
          min={1}
          value={record.qty}
          onChange={(val) => updateQty(record.key, val)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '메모',
      key: 'memo',
      width: 200,
      render: (_: any, record: SelectedItem) => (
        <Input
          placeholder="메모 입력"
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
          <Title level={4} style={{ margin: 0 }}>입고 등록</Title>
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
            label="입고 유형"
            name="ioCategory"
            rules={[{ required: true, message: '입고 유형을 선택해주세요.' }]}
            initialValue="일반 입고"
          >
            <Select style={{ width: 200 }}>
              <Option value="일반 입고">일반 입고</Option>
              <Option value="생산 입고">생산 입고</Option>
              <Option value="반품 입고">반품 입고</Option>
            </Select>
          </Form.Item>
        </Card>

        <Card
          title="입고 상품 목록"
          size="small"
          extra={
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={() => setSearchModalOpen(true)}
            >
              상품 추가
            </Button>
          }
          style={{ marginTop: 24 }}
        >
          <Table
            columns={columns}
            dataSource={selectedItems}
            rowKey="key"
            pagination={false}
            locale={{ emptyText: '선택된 상품이 없습니다.' }}
          />
        </Card>
      </Form>

      <ProductSearchModal
        open={searchModalOpen}
        onCancel={() => setSearchModalOpen(false)}
        onSelect={handleProductSelect}
        pageSize={10}
        addedProductIds={selectedItems.filter(i => !i.optionId).map(i => i.productId)}
      />

      <OptionSelectModal
        open={optionModalOpen}
        product={currentProduct}
        onCancel={() => setOptionModalOpen(false)}
        onSelect={handleOptionSelect}
        addedOptionIds={selectedItems.filter(i => i.optionId).map(i => i.optionId!)}
      />
    </Space>
  );
};

export default InboundFormPage;
