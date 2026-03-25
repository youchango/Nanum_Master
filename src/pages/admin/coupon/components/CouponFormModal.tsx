import React, { useState } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Radio, App, Button, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import CommonModalForm from '@/components/common/CommonModalForm';
import { couponService } from '@/services/admin/coupon/couponService';
import ProductSearchModal from '@/components/admin/inout/ProductSearchModal';

const { Option } = Select;

interface Props {
  visible: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  siteCd: string | undefined;
}

const CouponFormModal: React.FC<Props> = ({ visible, onCancel, onSuccess, siteCd }) => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const discountType = Form.useWatch('discountType', form) || 'FIXED';
  
  // Product Search State
  const [isProductModalVisible, setIsProductModalVisible] = useState(false);
  const [selectedProductName, setSelectedProductName] = useState('');

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        ...values,
        siteCd: siteCd,
        validStartDate: values.validDates[0].format('YYYY-MM-DDTHH:mm:ss'),
        validEndDate: values.validDates[1].format('YYYY-MM-DDTHH:mm:ss'),
      };
      delete payload.validDates;

      await couponService.createCoupon(payload);
      message.success('쿠폰 혜택 정책이 성공적으로 등록되었습니다.');
      form.resetFields();
      setSelectedProductName('');
      onSuccess();
    } catch (error) {
      message.error('쿠폰 등록 중 오류가 발생했습니다.');
    }
  };

  return (
    <CommonModalForm
      title="신규 쿠폰 등록"
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      width={700}
      form={form}
      initialValues={{
        targetMemberType: 'ALL',
        discountType: 'FIXED',
        memberIssueLimit: 1,
        minOrderPrice: 0,
      }}
    >
      <Form.Item name="name" label="쿠폰명" rules={[{ required: true, message: '비워둘 수 없습니다.' }]}>
        <Input placeholder="예: 봄맞이 신규가입 축하 쿠폰" />
      </Form.Item>

      <Form.Item name="validDates" label="이용가능 기간" rules={[{ required: true, message: '기간을 선택하세요.' }]}>
        <DatePicker.RangePicker showTime style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item name="targetMemberType" label="지급 대상 등급" rules={[{ required: true }]}>
        <Radio.Group buttonStyle="solid">
          <Radio.Button value="ALL">전체 회원</Radio.Button>
          <Radio.Button value="U">일반 (U)</Radio.Button>
          <Radio.Button value="B">기업 (B)</Radio.Button>
          <Radio.Button value="V">보훈 (V)</Radio.Button>
        </Radio.Group>
      </Form.Item>

      <Form.Item label="특정 적용 상품 (선택)" tooltip="선택하면 해당 상품에만 적용됩니다. 비워두면 전체 상품 적용 가능.">
        <Space.Compact style={{ width: '100%' }}>
          <Form.Item name="targetProductId" noStyle>
            <Input 
              placeholder="상품을 검색해 주세요" 
              readOnly 
              value={selectedProductName ? `${selectedProductName} (ID: ${form.getFieldValue('targetProductId')})` : ''} 
            />
          </Form.Item>
          <Button 
              type="primary" 
              icon={<SearchOutlined />} 
              onClick={() => setIsProductModalVisible(true)}
          >
              상품 검색
          </Button>
          {form.getFieldValue('targetProductId') && (
              <Button onClick={() => {
                  form.setFieldsValue({ targetProductId: null });
                  setSelectedProductName('');
              }}>
                  초기화
              </Button>
          )}
        </Space.Compact>
        {selectedProductName && (
            <div style={{ marginTop: 4 }}>
                선택됨: <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{selectedProductName}</span>
            </div>
        )}
      </Form.Item>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="discountType" label="할인 방식" style={{ flex: 1 }}>
          <Select>
            <Option value="FIXED">정액 할인 (원)</Option>
            <Option value="RATE">정률 할인 (%)</Option>
          </Select>
        </Form.Item>

        <Form.Item name="discountValue" label="할인 금액/비율" rules={[{ required: true, message: '필수 입력' }]} style={{ flex: 1 }}>
          <InputNumber min={1} style={{ width: '100%' }} />
        </Form.Item>
      </div>

      {discountType === 'RATE' && (
        <Form.Item name="maxDiscount" label="최대 할인 금액 (원)">
          <InputNumber min={0} placeholder="예: 5000" style={{ width: '100%' }} />
        </Form.Item>
      )}

      <Form.Item name="minOrderPrice" label="상시 적용: 최소 주문 결제 금액 (원)">
        <InputNumber min={0} style={{ width: '100%' }} />
      </Form.Item>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="issueLimit" label="총 발행 한도수 (선택)" tooltip="미입력 시 무제한 발행" style={{ flex: 1 }}>
          <InputNumber min={1} placeholder="예: 1000" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="memberIssueLimit" label="1인당 지급/발전 제한 수량" rules={[{ required: true }]} style={{ flex: 1 }}>
          <InputNumber min={1} max={10} style={{ width: '100%' }} />
        </Form.Item>
      </div>

      <ProductSearchModal 
          open={isProductModalVisible}
          onCancel={() => setIsProductModalVisible(false)}
          onSelect={(product) => {
              form.setFieldsValue({ targetProductId: product.productId });
              setSelectedProductName(product.productName);
              setIsProductModalVisible(false);
          }}
          addedProductIds={form.getFieldValue('targetProductId') ? [form.getFieldValue('targetProductId')] : []}
          pageSize={10}
      />
    </CommonModalForm>
  );
};

export default CouponFormModal;
