import React, { useState } from 'react';
import { Card, Button, Input, Space, Tag, Modal, Descriptions, Table, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { getInspectionList, updateInspectionStatus, type InspectionDTO } from '../../../services/adminService';
import dayjs from 'dayjs';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';

const InspectionListPage: React.FC = () => {
    // UI State
    const [inputText, setInputText] = useState('');
    // Query State
    const [searchKeyword, setSearchKeyword] = useState('');
    
    const [selectedInspection, setSelectedInspection] = useState<InspectionDTO | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    const { data: inspectionData, isLoading } = useQuery({
        queryKey: ['inspectionList', searchKeyword, currentPage, pageSize],
        queryFn: () => getInspectionList({ 
            keyword: searchKeyword,
            page: currentPage,
            recordSize: pageSize
        }),
        select: (res) => {
            const data = res.data.data;
            return {
                totalCount: data.totalCount,
                list: data.inspectionList.map((item: any) => ({
                    inspectionId: item.inspectionId,
                    visitDate: item.workStartTime || item.createdAt, // fallback to createdAt if workStartTime is missing
                    customerName: item.customerName || '-', 
                    buildingName: item.siteName || '-', 
                    workerName: item.memberName || item.memberId || '-',
                    detailName: item.detailName || '-', // Map detailName
                    status: item.inspectionStatus,
                    checklist: item.checklist || [], // Pass raw array
                    checkListResult: '', // Unused
                    photoUrls: item.attachments?.map((a: any) => a.filePath || a.fileUrl) || [],
                    consumables: item.consumables || [],
                    notes: item.notes || ''
                }))
            };
        }
    });

    // ... handleSearch, handleReset ...

    const handleSearch = () => {
        setCurrentPage(1);
        setSearchKeyword(inputText);
    };

    const handleReset = () => {
        setInputText('');
        setSearchKeyword('');
        setCurrentPage(1);
    };

    const handleView = async (record: InspectionDTO) => {
        setSelectedInspection(record);
        setIsModalOpen(true);
    };

    const handleUpdateStatus = async (status: string) => {
        if (!selectedInspection) return;
        setIsProcessing(true);
        try {
            await updateInspectionStatus(selectedInspection.inspectionId, status);
            message.success(`점검 상태가 ${status === 'APPROVED' ? '승인' : '반려'} 처리되었습니다.`);
            setIsModalOpen(false);
            // Refresh list (ideally refetch query)
            window.location.reload(); 
        } catch (err) {
            message.error('상태 변경에 실패했습니다.');
        } finally {
            setIsProcessing(false);
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'PENDING': return '승인대기';
            case 'COMPLETE': return '완료';
            case 'APPROVED': return '승인완료';
            case 'REJECTED': return '반려';
            default: return status; // Default fallback
        }
    };

    const columns: ColumnsType<InspectionDTO> = [
        {
            title: '방문일',
            dataIndex: 'visitDate',
            key: 'visitDate',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD HH:mm') : '-'
        },
        {
            title: '고객명',
            dataIndex: 'customerName',
            key: 'customerName',
        },
        {
            title: '서비스명',
            dataIndex: 'detailName',
            key: 'detailName',
            render: (val) => val && val.trim() ? val : '-'
        },
        {
            title: '건물명',
            dataIndex: 'buildingName',
            key: 'buildingName',
        },
        {
            title: '작업자',
            dataIndex: 'workerName',
            key: 'workerName',
        },
        {
            title: '상태',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'COMPLETE' ? 'blue' : (status === 'PENDING' ? 'orange' : 'default')}>
                    {getStatusText(status)}
                </Tag>
            )
        },
        {
            title: '관리',
            key: 'action',
            render: (_, record) => (
                <Button icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>
                    결과 보기
                </Button>
            )
        }
    ];

    // Checklist Columns for Modal
    const checklistColumns = [
        {
            title: '시설명',
            dataIndex: 'facilityName',
            key: 'facilityName',
        },
        {
            title: '점검결과',
            dataIndex: 'checkResult',
            key: 'checkResult',
            render: (val: string) => (
                <Tag color={val === 'Y' ? 'green' : 'red'}>
                    {val === 'Y' ? '적합' : '부적합'}
                </Tag>
            )
        }
    ];

    return (
        <Card title="점검 관리">
            <SearchFilterBar 
                onSearch={handleSearch} 
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Input 
                    placeholder="고객명/작업자 검색" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }} 
                    allowClear
                />
            </SearchFilterBar>
            
            <CommonTable 
                columns={columns} 
                dataSource={inspectionData?.list || []} 
                rowKey="inspectionId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={inspectionData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title="점검 결과 상세"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsModalOpen(false)}>닫기</Button>,
                    <Button 
                        key="reject" 
                        danger 
                        onClick={() => handleUpdateStatus('REJECTED')}
                        loading={isProcessing}
                    >
                        반려
                    </Button>,
                    <Button 
                        key="approve" 
                        type="primary" 
                        onClick={() => handleUpdateStatus('APPROVED')}
                        loading={isProcessing}
                    >
                        승인
                    </Button>
                ]}
                width={800}
            >
                {selectedInspection && (
                    <Space direction="vertical" size="large" style={{ width: '100%' }}>
                        <Descriptions bordered column={2}>
                            <Descriptions.Item label="방문일">{selectedInspection.visitDate ? dayjs(selectedInspection.visitDate).format('YYYY-MM-DD HH:mm') : '-'}</Descriptions.Item>
                            <Descriptions.Item label="작업자">{selectedInspection.workerName}</Descriptions.Item>
                            <Descriptions.Item label="고객명">{selectedInspection.customerName}</Descriptions.Item>
                            <Descriptions.Item label="상태">{getStatusText(selectedInspection.status)}</Descriptions.Item>
                        </Descriptions>
                        
                        <Card title="체크리스트 결과" size="small">
                            {/* Render Table for Checklist */}
                            <Table 
                                columns={checklistColumns}
                                dataSource={selectedInspection.checklist || []}
                                rowKey="facilityId" // assuming facilityId is unique in list, or use index
                                pagination={false}
                                size="small"
                                bordered
                            />
                        </Card>

                        <Card title="소모품 사용 내역" size="small">
                            <Table 
                                columns={[
                                    { title: '소모품명', dataIndex: 'consumableName', key: 'consumableName' },
                                    { title: '사용량', dataIndex: 'quantity', key: 'quantity' },
                                    { title: '단위', dataIndex: 'unit', key: 'unit', render: (val) => val || '개' },
                                ]}
                                dataSource={selectedInspection.consumables || []}
                                rowKey="consumableId" 
                                pagination={false}
                                size="small"
                                bordered
                                locale={{ emptyText: '소모품 사용 내역이 없습니다.' }}
                            />
                        </Card>

                        {selectedInspection.notes && (
                            <Card title="특이사항" size="small">
                                <div style={{ whiteSpace: 'pre-wrap' }}>{selectedInspection.notes}</div>
                            </Card>
                        )}
                    </Space>
                )}
            </Modal>
        </Card>
    );
};

export default InspectionListPage;
