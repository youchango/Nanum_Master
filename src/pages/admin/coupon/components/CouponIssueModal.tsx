import React, { useState } from 'react';
import { Card, Button, Space, Typography, Divider, App, Tag, Flex } from 'antd';
import { SearchOutlined, UserOutlined, DeleteOutlined } from '@ant-design/icons';
import CommonModalForm from '@/components/common/CommonModalForm';
import { couponService, type CouponResponse } from '@/services/admin/coupon/couponService';
import MemberDetailModal from '@/components/admin/member/MemberDetailModal';
import type { MemberDTO } from '@/services/admin/member/memberService';

const { Text, Title } = Typography;

interface Props {
  visible: boolean;
  coupon: CouponResponse;
  onCancel: () => void;
  onSuccess: () => void;
}

const CouponIssueModal: React.FC<Props> = ({ visible, coupon, onCancel, onSuccess }) => {
  const { message, modal } = App.useApp();
  const [selectedMembers, setSelectedMembers] = useState<MemberDTO[]>([]);
  const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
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
    if (selectedMembers.length === 0) {
      message.warning('발급할 회원을 선택해 주세요.');
      return;
    }
    const codes = selectedMembers.map(m => m.memberCode).filter(Boolean) as string[];
    
    setLoading(true);
    try {
      await couponService.issueCoupon(coupon.id, {
        memberCodes: codes,
        bulkIssueByGrade: false
      });
      message.success(`${codes.length}명의 회원에게 쿠폰 지급이 완료되었습니다.`);
      setSelectedMembers([]);
      onSuccess();
    } catch (error: any) {
      message.error(error.response?.data?.message || '쿠폰 수동 발급 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  /** 등급 기준 회원 전체 일괄 발급 */
  const handleBulkIssue = async () => {
    modal.confirm({
      title: '전체 등급 회원 일괄 발급',
      content: `현재 대상 등급(${getTargetLabel(coupon.targetMemberType)})의 모든 회원에게 쿠폰을 일괄 발급하시겠습니까?`,
      okText: '발급 시작',
      cancelText: '취소',
      okType: 'danger',
      onOk: async () => {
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
      }
    });
  };

  const removeMember = (code: string | undefined) => {
    if (!code) return;
    setSelectedMembers(selectedMembers.filter(m => m.memberCode !== code));
  };

  return (
    <>
      <CommonModalForm
        title="쿠폰 지급/발급 처리"
        open={visible}
        onCancel={onCancel}
        onOk={onCancel}
        width={700}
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
          <Text type="secondary">검색 모달에서 여러 명의 회원을 지정하여 한 번에 발급할 수 있습니다.</Text>
          
          <div style={{ marginTop: 12 }}>
            <Button 
                type="dashed" 
                block 
                icon={<SearchOutlined />} 
                onClick={() => setIsMemberModalVisible(true)}
                style={{ height: 40 }}
            >
                발급 대상 회원 검색 및 추가
            </Button>
          </div>

          {selectedMembers.length > 0 && (
            <div style={{ marginTop: 16 }}>
                <Title level={5} style={{ fontSize: 14 }}>선택된 회원 ({selectedMembers.length}명)</Title>
                <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: 8, padding: 8 }}>
                    <Flex vertical gap="small">
                        {selectedMembers.map(item => (
                            <Flex key={item.memberCode} justify="space-between" align="center" style={{ padding: '4px 8px', borderBottom: '1px solid #f0f0f0' }}>
                                <Space>
                                    <UserOutlined />
                                    <Text>{item.memberName}</Text>
                                    <Text type="secondary" style={{ fontSize: 12 }}>({item.memberId})</Text>
                                    <Tag color={item.memberType === 'U' ? 'blue' : item.memberType === 'B' ? 'orange' : 'purple'}>
                                        {item.memberType === 'U' ? '일반' : item.memberType === 'B' ? '기업' : '보훈'}
                                    </Tag>
                                </Space>
                                <Button 
                                    type="text" 
                                    danger 
                                    icon={<DeleteOutlined />} 
                                    size="small" 
                                    onClick={() => removeMember(item.memberCode)} 
                                />
                            </Flex>
                        ))}
                    </Flex>
                </div>
                <div style={{ marginTop: 12, textAlign: 'right' }}>
                    <Button 
                        type="primary" 
                        onClick={handleManualIssue} 
                        loading={loading}
                        disabled={selectedMembers.length === 0}
                    >
                        선택된 {selectedMembers.length}명에게 쿠폰 발급 실행
                    </Button>
                </div>
            </div>
          )}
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
                  전체 등급 회원 일괄 발급
              </Button>
          </div>
        </div>
      </CommonModalForm>

      <MemberDetailModal 
          open={isMemberModalVisible}
          onCancel={() => setIsMemberModalVisible(false)}
          onSelect={(members) => {
              // 중복 제거하여 합치기
              const newMembers = [...selectedMembers];
              members.forEach(m => {
                  if (!newMembers.find(nm => nm.memberCode === m.memberCode)) {
                      newMembers.push(m);
                  }
              });
              setSelectedMembers(newMembers);
          }}
          selectedMemberCodes={selectedMembers.map(m => m.memberCode!).filter(Boolean)}
      />
    </>
  );
};

export default CouponIssueModal;
