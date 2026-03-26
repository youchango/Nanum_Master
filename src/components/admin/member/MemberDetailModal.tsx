import React from 'react';
import { Modal, Descriptions, Tag, Typography, Divider, Button } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { memberService } from '@/services/admin/member/memberService';

const { Title, Text } = Typography;

interface MemberDetailModalProps {
    open: boolean;
    onCancel: () => void;
    memberCode: string | null;
}

/**
 * 회원 상세 정보 보기 모달
 */
const MemberDetailModal: React.FC<MemberDetailModalProps> = ({
    open,
    onCancel,
    memberCode
}) => {
    const { data: member, isLoading } = useQuery({
        queryKey: ['memberDetail', memberCode],
        queryFn: () => memberCode ? memberService.getDetail(memberCode) : Promise.reject('No memberCode'),
        enabled: open && !!memberCode,
        select: (res: any) => res.data.data
    });

    const getMemberTypeLabel = (type: string) => {
        const typeMap: Record<string, { label: string; color: string }> = {
            'U': { label: '일반 회원', color: 'blue' },
            'B': { label: '기업 회원', color: 'orange' },
            'V': { label: '보훈 회원', color: 'purple' }
        };
        return typeMap[type] || { label: type, color: 'default' };
    };

    return (
        <Modal
            title={<Title level={4} style={{ margin: 0 }}>회원 상세 정보</Title>}
            open={open}
            onCancel={onCancel}
            width={700}
            footer={[
                <Button key="close" onClick={onCancel}>닫기</Button>
            ]}
        >
            {isLoading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>데이터를 불러오는 중...</div>
            ) : member ? (
                <div>
                    <Descriptions title="기본 정보" bordered column={2} size="small">
                        <Descriptions.Item label="성명">{member.memberName}</Descriptions.Item>
                        <Descriptions.Item label="아이디">{member.memberId}</Descriptions.Item>
                        <Descriptions.Item label="회원유형">
                            <Tag color={getMemberTypeLabel(member.memberType).color}>
                                {getMemberTypeLabel(member.memberType).label}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="권한">{member.role}</Descriptions.Item>
                        <Descriptions.Item label="휴대폰">{member.mobilePhone || '-'}</Descriptions.Item>
                        <Descriptions.Item label="이메일">{member.email || '-'}</Descriptions.Item>
                        <Descriptions.Item label="가입일">{member.createdAt ? dayjs(member.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
                        <Descriptions.Item label="상태">
                            {member.withdrawYn === 'Y' ? <Tag color="red">탈퇴</Tag> : <Tag color="green">정상</Tag>}
                        </Descriptions.Item>
                    </Descriptions>

                    <Divider style={{ margin: '20px 0' }} />

                    <Descriptions title="주소 정보" bordered column={1} size="small">
                        <Descriptions.Item label="우편번호">{member.zipcode || '-'}</Descriptions.Item>
                        <Descriptions.Item label="주소">
                            {member.address} {member.addressDetail}
                        </Descriptions.Item>
                    </Descriptions>

                    {member.memberType === 'B' && (
                        <>
                            <Divider style={{ margin: '20px 0' }} />
                            <Descriptions title="기업 정보" bordered column={2} size="small">
                                <Descriptions.Item label="사업자 번호">{member.businessNumber || '-'}</Descriptions.Item>
                                <Descriptions.Item label="상호명">{member.companyName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="대표자명">{member.ceoName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="업태/종목">{member.businessType} / {member.businessItem}</Descriptions.Item>
                            </Descriptions>
                        </>
                    )}

                    <Divider style={{ margin: '20px 0' }} />

                    <Descriptions title="관리 정보" bordered column={1} size="small">
                        <Descriptions.Item label="승인 여부">
                            <Tag color={member.applyYn === 'Y' ? 'success' : 'warning'}>
                                {member.applyYn === 'Y' ? '승인' : '미승인'}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="관리자 메모">
                            <Text style={{ whiteSpace: 'pre-wrap' }}>{member.memo || '등록된 메모가 없습니다.'}</Text>
                        </Descriptions.Item>
                    </Descriptions>
                </div>
            ) : (
                <div style={{ padding: '40px', textAlign: 'center' }}>회원 정보를 찾을 수 없습니다.</div>
            )}
        </Modal>
    );
};

export default MemberDetailModal;
