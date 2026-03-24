import React, { useState } from 'react';
import { Card, Button, Input, Space, Typography, Divider, App } from 'antd';
import CommonModalForm from '@/components/common/CommonModalForm';
import { couponService, type CouponResponse } from '@/services/admin/coupon/couponService';

const { Text, Title } = Typography;

interface Props {
  visible: boolean;
  coupon: CouponResponse;
  onCancel: () => void;
  onSuccess: () => void;
}

const CouponIssueModal: React.FC<Props> = ({ visible, coupon, onCancel, onSuccess }) => {
  const { message } = App.useApp();
  const [memberCodesInput, setMemberCodesInput] = useState('');
  const [loading, setLoading] = useState(false);

  const getTargetLabel = (type: string) => {
    switch(type) {
      case 'ALL': return '전체 회원방 등급';
      case 'U': return '일반 등급 회원방';
      case 'B': return '기업 등급 회원방';
      case 'V': return '보훈 등급 회원방';
      default: return type;
    }
  };

  /** 단일/선택 회원 수동 개별 발급 */
  const handleManualIssue = async () => {
    if (!memberCodesInput.trim()) {
      message.warning('회원 코드를 입력해주세요.');
      return;
    }
    const codes = memberCodesInput.split(',').map(c => c.trim()).filter(Boolean);
    
    setLoading(true);
    try {
      await couponService.issueCoupon(coupon.id, {
        memberCodes: codes,
        bulkIssueByGrade: false
      });
      message.success(`${codes.length}명의 회원에게 쿠폰 지급이 완료되었습니다.`);
      onSuccess();
    } catch (error: any) {
      message.error(error.response?.data?.message || '쿠폰 수동 발급 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  /** 등급 기준 회원 전체 일괄 발급 */
  const handleBulkIssue = async () => {
    setLoading(true);
    try {
      await couponService.issueCoupon(coupon.id, {
        bulkIssueByGrade: true
      });
      message.success(`대상 등급 전체 회원에게 일괄 지급 작업이 완료되었습니다!`);
      onSuccess();
    } catch (error: any) {
      message.error(error.response?.data?.message || '일괄 발급 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CommonModalForm
      title="쿠폰 지급/발급 처리"
      open={visible}
      onCancel={onCancel}
      onOk={onCancel}
      width={600}
    >
      <Card size="small" style={{ marginBottom: 20, background: '#fafafa' }}>
         <Text type="secondary">선택된 쿠폰: </Text><Text strong>{coupon.name}</Text><br/>
         <Text type="secondary">대상 등급: </Text><Text strong type="danger">{getTargetLabel(coupon.targetMemberType)}</Text><br/>
         <Text type="secondary">잔여 수량: </Text>
         <Text strong>
             {coupon.issueLimit ? `${coupon.issueLimit - coupon.issueCount}장 (총 ${coupon.issueLimit}장)` : '무제한'}
         </Text>
      </Card>

      <div style={{ marginBottom: 24 }}>
        <Title level={5}>1. 수동 회원 지정 발급</Title>
        <Text type="secondary">콤마(,)로 구분하여 회원 코드를 넣고 전송하세요. (예: M123, B456)</Text>
        <Space.Compact style={{ width: '100%', marginTop: 8 }}>
          <Input 
            placeholder="회원 코드 입력" 
            value={memberCodesInput} 
            onChange={e => setMemberCodesInput(e.target.value)} 
            onPressEnter={handleManualIssue}
          />
          <Button type="primary" onClick={handleManualIssue} loading={loading}>수동 지급 실행</Button>
        </Space.Compact>
      </div>

      <Divider />

      <div>
        <Title level={5}>2. 지정 등급 회원 대상 일괄 발급 (Bulk API)</Title>
        <Text type="secondary">
            현재 <b>{getTargetLabel(coupon.targetMemberType)}</b> 전체을 대상으로 자동 반복 발급을 즉각 실행합니다.<br/>
            이미 인당 최대 한도({coupon.memberIssueLimit}장)까지 발급된 회원 및 잔여 한도에 도달하면 안전하게 처리스킵 됩니다.
        </Text>
        <div style={{ marginTop: 12, textAlign: 'center' }}>
            <Button 
              type="primary" 
              danger 
              size="large" 
              onClick={handleBulkIssue} 
              loading={loading}
              style={{ width: '100%' }}
            >
                {getTargetLabel(coupon.targetMemberType)} 전체 회원 일괄 발급 시작
            </Button>
        </div>
      </div>
    </CommonModalForm>
  );
};

export default CouponIssueModal;
