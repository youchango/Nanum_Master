import React from 'react';
import { Card, Descriptions, Button, Space, Tag, message, Modal, Spin } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getServiceDetail, updateServiceStatus } from '../../../services/adminService';
import dayjs from 'dayjs';

/**
 * 서비스 접수 상세 조회 페이지
 * 서비스 접수 정보와 관련 자산 정보를 표시합니다.
 */
const ServiceRequestDetailPage: React.FC = () => {
    const navigate = useNavigate();
    const { serviceId } = useParams<{ serviceId: string }>();
    const queryClient = useQueryClient();

    // 서비스 상세 정보 조회
    const { data, isLoading } = useQuery({
        queryKey: ['serviceDetail', serviceId],
        queryFn: () => getServiceDetail(Number(serviceId)),
        select: (response) => response.data.data,
        enabled: !!serviceId
    });

    // 상태 변경 Mutation
    const statusMutation = useMutation({
        mutationFn: (status: string) => updateServiceStatus(Number(serviceId), status),
        onSuccess: () => {
            message.success('상태가 변경되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['serviceDetail', serviceId] });
        },
        onError: () => message.error('상태 변경 실패')
    });

    // 접수 확인 처리
    const handleConfirm = () => {
        Modal.confirm({
            title: '접수 확인',
            content: '이 서비스 접수를 확인 처리하시겠습니까?',
            onOk: () => statusMutation.mutate('CONFIRMED')
        });
    };

    // 상태 태그 렌더링
    const renderStatusTag = (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
            'REQUEST': { color: 'blue', text: '접수' },
            'CONFIRMED': { color: 'green', text: '확인' },
            'PROCESSING': { color: 'orange', text: '처리중' },
            'COMPLETED': { color: 'default', text: '완료' },
            'CANCELLED': { color: 'red', text: '취소' }
        };
        const statusInfo = statusMap[status] || { color: 'default', text: status };
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
    };

    if (isLoading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
            </div>
        );
    }

    const serviceSend = data?.serviceSend;
    const assetMaster = data?.assetMaster;

    return (
        <div>
            <Space style={{ marginBottom: 16 }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/services')}>
                    목록으로
                </Button>
                {serviceSend?.requestStatus === 'REQUEST' && (
                    <Button 
                        type="primary" 
                        icon={<CheckOutlined />} 
                        onClick={handleConfirm}
                        loading={statusMutation.isPending}
                    >
                        접수 확인
                    </Button>
                )}
            </Space>

            {/* 서비스 접수 정보 */}
            <Card title="서비스 접수 정보" style={{ marginBottom: 16 }}>
                <Descriptions bordered column={2}>
                    <Descriptions.Item label="접수 번호">
                        {serviceSend?.serviceId}
                    </Descriptions.Item>
                    <Descriptions.Item label="상태">
                        {serviceSend?.requestStatus && renderStatusTag(serviceSend.requestStatus)}
                    </Descriptions.Item>
                    <Descriptions.Item label="회원 ID">
                        {serviceSend?.memberId}
                    </Descriptions.Item>
                    <Descriptions.Item label="이메일">
                        {serviceSend?.email || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="전화번호">
                        {serviceSend?.phone || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="휴대전화">
                        {serviceSend?.mobilePhone}
                    </Descriptions.Item>
                    <Descriptions.Item label="우편번호">
                        {serviceSend?.zipcode}
                    </Descriptions.Item>
                    <Descriptions.Item label="주소" span={2}>
                        {serviceSend?.buildingAddress} {serviceSend?.buildingAddressDetail}
                    </Descriptions.Item>
                    <Descriptions.Item label="건물 타입">
                        {serviceSend?.buildingTypeName || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="서비스 타입">
                        {serviceSend?.serviceTypeName || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="서비스 주기">
                        {serviceSend?.cycleType === 'REGULAR' ? '정기' : (serviceSend?.cycleType === 'ONE_TIME' ? '1회성' : '-')}
                    </Descriptions.Item>
                    <Descriptions.Item label="접수일시">
                        {serviceSend?.createdAt ? dayjs(serviceSend.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="수정일시">
                        {serviceSend?.updatedAt ? dayjs(serviceSend.updatedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            {/* 관련 자산 정보 */}
            {assetMaster && (
                <Card title="관련 자산 정보">
                    <Descriptions bordered column={2}>
                        <Descriptions.Item label="자산 번호">
                            {assetMaster.assetMasterId}
                        </Descriptions.Item>
                        <Descriptions.Item label="계약 상태">
                            {assetMaster.contractStatus}
                        </Descriptions.Item>
                        <Descriptions.Item label="계약 시작일">
                            {assetMaster.contractStartDate ? dayjs(assetMaster.contractStartDate).format('YYYY-MM-DD') : '-'}
                        </Descriptions.Item>
                        <Descriptions.Item label="계약 종료일">
                            {assetMaster.contractEndDate ? dayjs(assetMaster.contractEndDate).format('YYYY-MM-DD') : '-'}
                        </Descriptions.Item>
                    </Descriptions>
                </Card>
            )}
        </div>
    );
};

export default ServiceRequestDetailPage;
