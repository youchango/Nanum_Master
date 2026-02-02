import React, { useState } from 'react';
import { Card, Button, DatePicker, Space, Tag, Modal, Select, message, Calendar, Input, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { 
    CalendarOutlined, UserAddOutlined, EditOutlined, 
    CheckCircleOutlined, SearchOutlined 
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    getScheduleList, generateSchedule, updateVisitStatus, updateSchedule, deleteSchedule,
    getMemberList, getMonthlyStatistics, assignWorker, runAutoAssignment,
    type ScheduleMasterDTO 
} from '../../../services/adminService';
import dayjs from 'dayjs';
import CommonTable from '../../../components/common/CommonTable';

const { MonthPicker } = DatePicker;
import SearchableMemberSelect from '../../../components/common/SearchableMemberSelect';
import SearchFilterBar from '../../../components/common/SearchFilterBar';

const { Option } = Select;
const { Text } = Typography;

const ScheduleListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const [selectedMonth, setSelectedMonth] = useState(dayjs());
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [targetAssignSchedule, setTargetAssignSchedule] = useState<ScheduleMasterDTO | null>(null);
    const [assignWorkers, setAssignWorkers] = useState<{ [key: number]: number }>({});
    
    // Bulk Assign State
    const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);
    // const [bulkAssignTargetDetailId, setBulkAssignTargetDetailId] = useState<number | null>(null);
    const [bulkAssignTargetName, setBulkAssignTargetName] = useState('');
    const [bulkAssignWorkerId, setBulkAssignWorkerId] = useState<number | undefined>(undefined);
    const [bulkAssignList, setBulkAssignList] = useState<ScheduleMasterDTO[]>([]); // To show list in modal
    
    // Checkbox Selection State
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [bulkAssignMode, setBulkAssignMode] = useState<'service' | 'selection'>('service');

    // --- Filter State (UI) ---
    const [inputKeyword, setInputKeyword] = useState('');
    const [inputWorkerId, setInputWorkerId] = useState<number | undefined>(undefined);
    const [inputStatus, setInputStatus] = useState<string | undefined>(undefined);
    const [inputUnassignedOnly, setInputUnassignedOnly] = useState(false);
    const [inputAssetDetailId, setInputAssetDetailId] = useState<number | undefined>(undefined);

    // --- Filter State (Query) ---
    const [queryKeyword, setQueryKeyword] = useState('');
    const [queryWorkerId, setQueryWorkerId] = useState<number | undefined>(undefined);
    const [queryStatus, setQueryStatus] = useState<string | undefined>(undefined);
    const [queryUnassignedOnly, setQueryUnassignedOnly] = useState(false);
    const [queryAssetDetailId, setQueryAssetDetailId] = useState<number | undefined>(undefined);

    // --- View Mode & Date Selection ---
    const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'stat'>('stat');
    const [selectedSpecificDate, setSelectedSpecificDate] = useState<dayjs.Dayjs | null>(null);

    // AI Report State
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [assignmentReport, setAssignmentReport] = useState<any>(null); // Type 'any' for now, replace with proper interface later

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20); // Default to 20
    
    // Fetch Schedules WITH Filters
    const { data: scheduleData, isLoading } = useQuery({
        queryKey: ['scheduleList', selectedMonth.format('YYYY-MM'), queryKeyword, queryWorkerId, queryStatus, queryUnassignedOnly, queryAssetDetailId],
        queryFn: () => getScheduleList({ 
            yearMonth: selectedMonth.format('YYYY-MM'),
            keyword: queryKeyword,
            workerId: queryWorkerId,
            status: queryStatus,
            unassignedOnly: queryUnassignedOnly,
            assetDetailId: queryAssetDetailId,
            recordSize: 1000 // Load all for client-side pagination for now or implement server paging
        }).then(res => res.data.data)
    });
    
    // Fetch Monthly Statistics
    const { data: statData, isLoading: isStatLoading } = useQuery({
        queryKey: ['monthlyStats', selectedMonth.format('YYYY-MM'), queryKeyword, queryAssetDetailId],
        queryFn: () => getMonthlyStatistics({
            yearMonth: selectedMonth.format('YYYY-MM'),
            keyword: queryKeyword,
            assetDetailId: queryAssetDetailId
        }),
        enabled: viewMode === 'stat',
        select: (res) => res.data.data
    });

    // Fetch Workers (BIZ members)
    const { data: workerData } = useQuery({
        queryKey: ['workerList'],
        queryFn: () => getMemberList({ searchRole: 'ROLE_BIZ', recordSize: 100 }).then(res => res.data.data.memberList)
    });

    // Mutations
    const generateMutation = useMutation({
        mutationFn: (yearMonth: string) => generateSchedule(yearMonth),
        onSuccess: () => {
            message.success('스케줄 생성이 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        },
        onError: () => message.error('스케줄 생성 실패 (이미 존재하거나 오류)')
    });

    const autoAssignMutation = useMutation({
        mutationFn: (yearMonth: string) => runAutoAssignment(yearMonth),
        onSuccess: (res) => {
            message.success('AI 자동 배정이 완료되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
            
            // Show Report Modal
            if (res.data.data) {
                setAssignmentReport(res.data.data);
                setIsReportModalOpen(true);
            }
        },
        onError: () => message.error('AI 배정 실패')
    });

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: number, status: string }) => updateVisitStatus(id, status),
        onSuccess: () => {
            message.success('방문 상태가 변경되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: any) => updateSchedule(data.id, data.req),
        onSuccess: () => {
            message.success('스케줄이 수정/배정되었습니다.');
            // setIsEditModalOpen(false); // Assuming this is defined elsewhere if needed
            // setEditingSchedule(null); // Assuming this is defined elsewhere if needed
            // setEditDate(null); // Assuming this is defined elsewhere if needed
            // setEditWorkers({}); // Assuming this is defined elsewhere if needed
            
            // Clear Assign State
            setIsAssignModalOpen(false);
            setTargetAssignSchedule(null);
            setAssignWorkers({});

            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || '스케줄 수정 실패');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteSchedule(id),
        onSuccess: () => {
            message.success('스케줄이 삭제되었습니다.');
            // setIsEditModalOpen(false); // Assuming this is defined elsewhere if needed
            // setEditingSchedule(null); // Assuming this is defined elsewhere if needed
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    // Handlers
    const handleGenerate = () => {
        if (window.confirm(`${selectedMonth.format('YYYY년 MM월')} 스케줄을 생성하시겠습니까?`)) {
            generateMutation.mutate(selectedMonth.format('YYYY-MM'));
        }
    };

    const handleAssign = (record: ScheduleMasterDTO) => {
        setTargetAssignSchedule(record);
        // Initialize with existing workers
        const initialWorkers: { [key: number]: number } = {};
        record.scheduleDetails?.forEach(d => {
            if (d.workerId) initialWorkers[d.scheduleDetailId] = d.workerId;
        });
        setAssignWorkers(initialWorkers);
        setIsAssignModalOpen(true);
    };

    const handleAssignSubmit = () => {
        if (!targetAssignSchedule) return;
        const req = {
            scheduleDetails: Object.keys(assignWorkers).map(detailId => ({
                scheduleDetailId: Number(detailId),
                memberId: assignWorkers[Number(detailId)]
            }))
        };
        updateMutation.mutate({ id: targetAssignSchedule.scheduleMasterId, req });
    };

    // 초기화 핸들러
    const handleReset = () => {
        // Reset Input States
        setInputKeyword('');
        setInputWorkerId(undefined);
        setInputStatus(undefined);
        setInputUnassignedOnly(false);
        setInputAssetDetailId(undefined);

        // Reset Query States
        setQueryKeyword('');
        setQueryWorkerId(undefined);
        setQueryStatus(undefined);
        setQueryUnassignedOnly(false);
        setQueryAssetDetailId(undefined);
        
        setCurrentPage(1);
    };

    // 검색 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
        setQueryWorkerId(inputWorkerId);
        setQueryStatus(inputStatus);
        setQueryUnassignedOnly(inputUnassignedOnly);
        setQueryAssetDetailId(inputAssetDetailId);
    };




    const handleBulkAssignClick = (record: any) => {
        setBulkAssignMode('service');
        // setBulkAssignTargetDetailId(record.assetDetailId);
        setBulkAssignTargetName(`${record.buildingName} - ${record.detailName}`);
        setBulkAssignWorkerId(undefined);
        setIsBulkAssignModalOpen(true);
        
        getScheduleList({
            yearMonth: selectedMonth.format('YYYY-MM'),
            assetDetailId: record.assetDetailId, 
            recordSize: 1000
        }).then(res => {
            const allFiles = res.data.data.scheduleList || [];
            const filtered = allFiles.filter((s: ScheduleMasterDTO) => s.assetDetailId === record.assetDetailId);
            setBulkAssignList(filtered);
        });
    };

    const handleSelectionBulkAssignClick = () => {
        if (selectedRowKeys.length === 0) {
            message.warning('선택된 항목이 없습니다.');
            return;
        }
        setBulkAssignMode('selection');
        setBulkAssignTargetName(`선택한 ${selectedRowKeys.length}건`);
        setBulkAssignWorkerId(undefined);
        setIsBulkAssignModalOpen(true);
    };

    const handleSelectionBulkUnassignClick = async () => {
        if (selectedRowKeys.length === 0) return;
        if (!window.confirm(`선택한 ${selectedRowKeys.length}건의 배정을 해제하시겠습니까?`)) return;

        try {
            const promises: Promise<any>[] = [];
            (selectedRowKeys as React.Key[]).forEach(key => {
                const master = scheduleData?.scheduleList?.find((s: ScheduleMasterDTO) => s.scheduleMasterId === key);
                if (master && master.scheduleDetails) {
                    master.scheduleDetails.forEach((d: any) => {
                         // Pass null (or 0 if backend treats 0 as unassign, but usually null) 
                         // Check adminService.ts types. memberId is number. 
                         // We need to allow null in adminService.ts or cast as any.
                         promises.push(assignWorker(d.scheduleDetailId, null as any));
                    });
                }
            });

            await Promise.all(promises);
            message.success('배정이 해제되었습니다.');
            setSelectedRowKeys([]);
            queryClient.invalidateQueries({ queryKey: ['monthlyStats'] });
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        } catch (e) {
            console.error(e);
            message.error('배정 해제 중 오류가 발생했습니다.');
        }
    };

    const handleBulkAssignSubmit = async () => {
        if (!bulkAssignWorkerId) {
             message.warning('작업자를 선택해주세요.');
             return;
        }
        
        // Validation based on mode
        if (bulkAssignMode === 'service' && !bulkAssignList.length) {
            message.warning('배정할 스케줄이 없습니다.');
            return;
        }
        if (bulkAssignMode === 'selection' && !selectedRowKeys.length) {
             message.warning('선택된 스케줄이 없습니다.');
             return;
        }
        
        let targetList: ScheduleMasterDTO[] | React.Key[] = [];
        if (bulkAssignMode === 'service') {
            targetList = bulkAssignList;
        } else {
             targetList = selectedRowKeys;
        }

        if (!window.confirm(`${targetList.length}건의 스케줄에 일괄 배정하시겠습니까?`)) return;

        try {
            const promises: Promise<any>[] = [];
            
            if (bulkAssignMode === 'service') {
                 (targetList as ScheduleMasterDTO[]).forEach(item => {
                    if (item.scheduleDetails) {
                        item.scheduleDetails.forEach(d => {
                            promises.push(assignWorker(d.scheduleDetailId, bulkAssignWorkerId));
                        });
                    }
                 });
            } else {
                 // Selection mode: selectedRowKeys are scheduleMasterId
                 (targetList as React.Key[]).forEach(key => {
                    const master = scheduleData?.scheduleList?.find((s: ScheduleMasterDTO) => s.scheduleMasterId === key);
                    if (master && master.scheduleDetails) {
                        master.scheduleDetails.forEach((d: any) => {
                             promises.push(assignWorker(d.scheduleDetailId, bulkAssignWorkerId));
                        });
                    }
                 });
            }

            await Promise.all(promises);
            message.success('일괄 배정이 완료되었습니다.');
            setIsBulkAssignModalOpen(false);
            setSelectedRowKeys([]); // Clear selection
            queryClient.invalidateQueries({ queryKey: ['monthlyStats'] });
            queryClient.invalidateQueries({ queryKey: ['scheduleList'] });
        } catch (e) {
            console.error(e);
            message.error('일괄 배정 중 오류가 발생했습니다.');
        }
    };

    const handleStatDetailClick = (record: any) => {
        // Reset other filters
        setInputKeyword('');
        setInputWorkerId(undefined);
        setInputStatus(undefined);
        setInputUnassignedOnly(false);
        setInputAssetDetailId(record.assetDetailId);

        setQueryKeyword('');
        setQueryWorkerId(undefined);
        setQueryStatus(undefined);
        setQueryUnassignedOnly(false);
        setQueryAssetDetailId(record.assetDetailId);
        
        setViewMode('list');
        setCurrentPage(1);
    };

    const statColumns: ColumnsType<any> = [
        {
            title: '건물명',
            dataIndex: 'buildingName',
            key: 'buildingName',
            width: 150,
        },
        {
            title: '서비스명 (상세)',
            dataIndex: 'detailName',
            key: 'detailName',
            render: (text, record) => (
                <Space direction="vertical" size="small">
                    <Text strong>{text}</Text>
                    <Tag>{record.serviceTypeName}</Tag>
                </Space>
            )
        },
        {
            title: '총 일정',
            dataIndex: 'totalCount',
            key: 'totalCount',
            align: 'center',
            render: (count) => <Tag color="blue">{count}건</Tag>
        },
        {
            title: '진행 현황',
            key: 'progress',
            render: (_, record) => (
                <Space>
                    <Tag color="blue">배정: {record.assignedCount}</Tag>
                    {record.unassignedCount > 0 && <Tag color="volcano">미배정: {record.unassignedCount}</Tag>}
                    <Tag color="gold">대기: {record.waitingCount}</Tag>
                    <Tag color="green">완료: {record.completeCount}</Tag>
                    <Text type="secondary">
                        ({Math.round((record.completeCount / record.totalCount) * 100)}%)
                    </Text>
                </Space>
            )
        },
        {
            title: '관리',
            key: 'action',
            width: 200,
            render: (_, record) => (
                <Space>
                    <Button 
                        size="small" 
                        icon={<SearchOutlined />}
                        onClick={() => handleStatDetailClick(record)}
                    >
                        상세
                    </Button>
                    <Button 
                        size="small" 
                        icon={<UserAddOutlined />}
                        onClick={() => handleBulkAssignClick(record)}
                    >
                        일괄 배정
                    </Button>
                </Space>
            )
        }
    ];

    const columns: ColumnsType<ScheduleMasterDTO> = [
        {
            title: '방문일',
            dataIndex: 'scheduleDate',
            key: 'scheduleDate',
            width: 120,
            sorter: (a, b) => dayjs(a.scheduleDate).unix() - dayjs(b.scheduleDate).unix(),
        },
        {
            title: '회원(ID)',
            key: 'memberName',
            render: (_, record) => `${record.memberName || ''} (${record.memberId || ''})`
        },
         {
            title: '서비스명',
            key: 'detailName',
            width: 120,
            render: (_, record) => (
                <Space direction="vertical" size="small">
                    {record.scheduleDetails?.map(detail => (
                        <div key={detail.scheduleDetailId}>
                            {detail.detailName && detail.detailName.trim() ? detail.detailName : '-'}
                        </div>
                    ))}
                </Space>
            )
        },
        {
            title: '건물명',
            dataIndex: 'buildingName',
            key: 'buildingName',
            width: 150,
        },
        {
            title: '주소',
            dataIndex: 'address',
            key: 'address',
            ellipsis: true,
        },
       
        {
            title: '상태',
            dataIndex: 'visitStatus',
            key: 'visitStatus',
            width: 100,
            render: (status) => (
                <Tag color={status === 'COMPLETE' ? 'green' : status === 'PENDING' ? 'gold' : 'default'}>
                    {status === 'PENDING' ? '대기' : status === 'COMPLETE' ? '완료' : status}
                </Tag>
            )
        },
        {
            title: '서비스/담당자',
            key: 'serviceWorker',
            render: (_, record) => {
                console.log('🎯 렌더링 중인 스케줄:', record.scheduleMasterId, 'details:', record.scheduleDetails);
                return (
                    <Space direction="vertical" size="small">
                        {record.scheduleDetails?.map(detail => {
                            console.log('🔧 디테일 렌더링:', detail);
                            return (
                                <div key={detail.scheduleDetailId}>
                                    <Tag color="blue">{detail.serviceTypeName || '서비스'}</Tag>
                                    {detail.workerName ? (
                                        <span style={{ marginLeft: 8 }}>{detail.workerName}</span>
                                    ) : (
                                        <Button size="small" type="dashed" onClick={() => handleAssign(record)} icon={<UserAddOutlined />} style={{ marginLeft: 8 }}>
                                            배정
                                        </Button>
                                    )}
                                </div>
                            );
                        })}
                    </Space>
                );
            }
        },
        {
            title: '관리',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Button 
                    size="small" 
                    icon={<EditOutlined />}
                    onClick={() => handleEditClick(record)}
                >
                    수정/관리
                </Button>
            )
        }
    ];

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ScheduleMasterDTO | null>(null);
    const [editDate, setEditDate] = useState<dayjs.Dayjs | null>(null);
    // Worker changes map: { detailId: memberId }
    const [editWorkers, setEditWorkers] = useState<{ [key: number]: number }>({});

    // updateMutation defined above

    const handleEditClick = (record: ScheduleMasterDTO) => {
        setEditingSchedule(record);
        setEditDate(dayjs(record.scheduleDate));
        // Initialize workers
        const workers: { [key: number]: number } = {};
        record.scheduleDetails?.forEach(d => {
            if (d.workerId) workers[d.scheduleDetailId] = d.workerId;
        });
        setEditWorkers(workers);
        setIsEditModalOpen(true);
    };

    const handleUpdate = () => {
        if (!editingSchedule || !editDate) return;

        const req = {
            scheduleDate: editDate.format('YYYY-MM-DD'),
            scheduleDetails: Object.keys(editWorkers).map(detailId => ({
                scheduleDetailId: Number(detailId),
                memberId: editWorkers[Number(detailId)]
            }))
        };
        updateMutation.mutate({ id: editingSchedule.scheduleMasterId, req });
    };

    const handleWorkerChange = (detailId: number, memberId: number) => {
        setEditWorkers(prev => ({ ...prev, [detailId]: memberId }));
    };

    const dateCellRender = (value: dayjs.Dayjs) => {
        const dateStr = value.format('YYYY-MM-DD');
        const listData = scheduleData?.scheduleList?.filter((item: ScheduleMasterDTO) => item.scheduleDate === dateStr) || [];
        
        if (listData.length === 0) return null;

        return (
            <div style={{ textAlign: 'center', marginTop: 8 }}>
                <Tag color="blue">{listData.length}건</Tag>
            </div>
        );
    };

    // Filtered data for List View
    const getDataSource = () => {
        const list = scheduleData?.scheduleList || [];
        if (selectedSpecificDate) {
            const dateStr = selectedSpecificDate.format('YYYY-MM-DD');
            return list.filter((item: ScheduleMasterDTO) => item.scheduleDate === dateStr);
        }
        return list;
    };

    return (
        <Card 
            title="스케줄 관리" 
            extra={
                <Space>
                    <Select 
                        value={viewMode} 
                        onChange={(val) => {
                            setViewMode(val);
                            if (val === 'calendar') setSelectedSpecificDate(null);
                        }} 
                        options={[
                            { value: 'list', label: '리스트 보기' },
                            { value: 'stat', label: '서비스별 현황' },
                            { value: 'calendar', label: '달력 보기' }
                        ]}
                        style={{ width: 140 }}
                    />
                    {(viewMode === 'list' || viewMode === 'stat') && (
                        <MonthPicker 
                            value={selectedMonth} 
                            onChange={(val) => {
                                if(val) {
                                    setSelectedMonth(val);
                                    setSelectedSpecificDate(null);
                                }
                            }} 
                            allowClear={false}
                        />
                    )}
                    <Button type="primary" icon={<CalendarOutlined />} onClick={handleGenerate}>
                        월간 스케줄 생성
                    </Button>
                    <Button type="default" icon={<SearchOutlined />} onClick={() => {
                        Modal.confirm({
                            title: 'AI 스케줄 자동 배정',
                            content: `${selectedMonth.format('YYYY-MM')}월 미배정 스케줄에 대해 AI 자동 배정을 실행하시겠습니까?`,
                            onOk: () => autoAssignMutation.mutate(selectedMonth.format('YYYY-MM'))
                        });
                    }}>
                        AI 자동 배정
                    </Button>
                </Space>
            }
        >
            {/* Filter Bar */}
            <SearchFilterBar 
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                {selectedSpecificDate && viewMode === 'list' && (
                    <Tag 
                        closable 
                        color="geekblue" 
                        onClose={() => setSelectedSpecificDate(null)}
                        style={{ fontSize: '14px', padding: '4px 10px' }}
                    >
                        {selectedSpecificDate.format('YYYY-MM-DD')} 선택됨
                    </Tag>
                )}
                <Input 
                    placeholder="고객명/주소 검색" 
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }} 
                    allowClear
                />
                
                {viewMode === 'list' && (
                    <>
                        <Input
                    placeholder="상세 ID (숫자)"
                    type="number"
                    style={{ width: 120 }}
                    value={inputAssetDetailId || ''}
                    onChange={(e) => setInputAssetDetailId(e.target.value ? Number(e.target.value) : undefined)}
                    allowClear
                    onPressEnter={handleSearch}
                  />
                        <SearchableMemberSelect
                            placeholder="담당자 선택"
                            style={{ width: 150 }}
                            value={inputWorkerId}
                            onChange={setInputWorkerId}
                            memberList={workerData}
                            roleFilter="ROLE_BIZ"
                        />
                        <Select
                            placeholder="상태"
                            allowClear
                            style={{ width: 100 }}
                            value={inputStatus}
                            onChange={setInputStatus}
                        >
                            <Option value="PENDING">대기</Option>
                            <Option value="COMPLETE">완료</Option>
                        </Select>
                        <Button 
                            type={inputUnassignedOnly ? 'primary' : 'default'}
                            onClick={() => setInputUnassignedOnly(!inputUnassignedOnly)}
                        >
                            {inputUnassignedOnly ? '미배정만 보기 (ON)' : '미배정만 보기'}
                        </Button>
                    </>
                )}
                {selectedRowKeys.length > 0 && viewMode === 'list' && (
                    <Space>
                        <Button type="primary" onClick={handleSelectionBulkAssignClick}>
                            선택 ({selectedRowKeys.length}건) 일괄 배정
                        </Button>
                        <Button danger onClick={handleSelectionBulkUnassignClick}>
                            선택 ({selectedRowKeys.length}건) 배정 해제
                        </Button>
                    </Space>
                )}
            </SearchFilterBar>

            {viewMode === 'list' ? (
                <CommonTable 
                    columns={columns} 
                    dataSource={getDataSource().slice((currentPage - 1) * pageSize, currentPage * pageSize)} 
                    rowKey="scheduleMasterId"
                    loading={isLoading}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    totalCount={getDataSource().length}
                    onPageChange={setCurrentPage}
                    rowSelection={{
                        selectedRowKeys,
                        onChange: (keys: any) => setSelectedRowKeys(keys)
                    }}
                />
            ) : viewMode === 'stat' ? (
                <CommonTable
                    columns={statColumns}
                    dataSource={statData || []}
                    rowKey="statId"
                    loading={isStatLoading}
                    currentPage={1}
                    pageSize={100}
                    totalCount={(statData || []).length}
                    onPageChange={() => {}} // Dummy handler
                />
            ) : (
                <Calendar 
                    mode="month"
                    value={selectedMonth}
                    onPanelChange={(date) => {
                         setSelectedMonth(date);
                    }}
                    onSelect={(date, info) => {
                        if (info?.source === 'date') {
                            setSelectedMonth(date);
                            setSelectedSpecificDate(date);
                            setViewMode('list');
                        } else {
                            setSelectedMonth(date);
                        }
                    }}
                    cellRender={dateCellRender}
                />
            )}

            <Modal
                title="일괄 작업자 배정"
                open={isAssignModalOpen}
                onOk={handleAssignSubmit}
                onCancel={() => setIsAssignModalOpen(false)}
            >
                <div style={{ marginBottom: 16 }}>
                    해당 스케줄의 작업자를 배정합니다.
                </div>
                
                {targetAssignSchedule?.scheduleDetails?.map(detail => (
                    <div key={detail.scheduleDetailId} style={{ marginBottom: 12, display: 'flex', alignItems: 'center' }}>
                        <Tag>{detail.detailName ? `${detail.detailName} / ${detail.serviceTypeName || '서비스'}` : (detail.serviceTypeName || '서비스')}</Tag>
                        <SearchableMemberSelect
                            style={{ flex: 1 }}
                            placeholder="작업자 선택"
                            value={assignWorkers[detail.scheduleDetailId]}
                            onChange={(val: any) => setAssignWorkers(prev => ({ ...prev, [detail.scheduleDetailId]: val }))}
                            memberList={workerData}
                            roleFilter="ROLE_BIZ"
                        />
                    </div>
                ))}
            </Modal>
            
            {/* AI Assignment Report Modal */}
            <Modal
                title="AI 스케줄 자동 배정 결과"
                open={isReportModalOpen}
                onCancel={() => setIsReportModalOpen(false)}
                footer={[
                    <Button key="close" type="primary" onClick={() => setIsReportModalOpen(false)}>
                        확인
                    </Button>
                ]}
                width={700}
            >
                {assignmentReport && (
                    <Space direction="vertical" style={{ width: '100%' }} size="large">
                        {/* Summary Stats */}
                        <Card size="small" title="배정 요약">
                            <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{assignmentReport.totalSchedules}</div>
                                    <div style={{ color: '#888' }}>총 스케줄</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>{assignmentReport.assignedCount}</div>
                                    <div style={{ color: '#888' }}>배정 성공</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f5222d' }}>{assignmentReport.unassignedCount}</div>
                                    <div style={{ color: '#888' }}>미배정</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>{assignmentReport.assignmentRate}%</div>
                                    <div style={{ color: '#888' }}>성공률</div>
                                </div>
                            </div>
                        </Card>

                        {/* Unassigned Details */}
                        {assignmentReport.unassignedDetails && assignmentReport.unassignedDetails.length > 0 ? (
                            <Card size="small" title={<Space><Text type="danger">미배정 상세 내역</Text><Tag color="red">{assignmentReport.unassignedDetails.length}건</Tag></Space>}>
                                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                    <CommonTable 
                                        columns={[
                                            { title: '날짜', dataIndex: 'date', width: 100 },
                                            { title: '건물명', dataIndex: 'buildingName' },
                                            { title: '상세명', dataIndex: 'detailName' },
                                            { title: '사유', dataIndex: 'reason', render: (text: string) => <Text type="danger">{text}</Text> }
                                        ]}
                                        dataSource={assignmentReport.unassignedDetails}
                                        rowKey={(record: any) => `${record.date}-${record.detailName}`}
                                        loading={false}
                                        currentPage={1}
                                        pageSize={100}
                                        totalCount={assignmentReport.unassignedDetails.length}
                                        onPageChange={() => {}}
                                    />
                                </div>
                            </Card>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                                <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '20px', marginRight: '8px' }} />
                                <span style={{ color: '#52c41a', fontWeight: 'bold' }}>모든 스케줄이 성공적으로 배정되었습니다!</span>
                            </div>
                        )}

                        {/* Worker Assignments */}
                        <Card size="small" title="작업자별 배정 현황">
                            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                <CommonTable 
                                    columns={[
                                        { title: '작업자', dataIndex: 'memberName', width: 150 },
                                        { title: '배정 건수', dataIndex: 'assignedCount', align: 'center', width: 100, render: (val: number) => <Tag color="blue">{val}건</Tag> },
                                        { title: '배정 날짜', dataIndex: 'assignedDates', render: (dates: string[]) => (
                                            <div style={{ maxHeight: '60px', overflowY: 'auto', fontSize: '12px' }}>
                                                {dates.join(', ')}
                                            </div>
                                        )}
                                    ]}
                                    dataSource={assignmentReport.workerAssignments}
                                    rowKey="memberId"
                                    loading={false}
                                    currentPage={1}
                                    pageSize={100}
                                    totalCount={assignmentReport.workerAssignments.length}
                                    onPageChange={() => {}}
                                />
                            </div>
                        </Card>
                    </Space>
                )}
            </Modal>
            
            {/* Bulk Assign Modal */}
            <Modal
                title={`일괄 배정 (${bulkAssignTargetName})`}
                open={isBulkAssignModalOpen}
                onOk={handleBulkAssignSubmit}
                onCancel={() => setIsBulkAssignModalOpen(false)}
            >
                <div style={{ marginBottom: 16 }}>
                    <p>
                        {bulkAssignMode === 'service' 
                            ? `선택한 서비스의 ${selectedMonth.format('YYYY년 MM월')} 일정(${bulkAssignList.length}건)에 대해 작업자를 일괄 배정합니다.` 
                            : `선택한 ${selectedRowKeys.length}건의 스케줄에 대해 작업자를 일괄 배정합니다.`
                        }
                    </p>
                </div>
                <SearchableMemberSelect
                    placeholder="작업자 선택"
                    style={{ width: '100%' }}
                    value={bulkAssignWorkerId}
                    onChange={setBulkAssignWorkerId}
                    memberList={workerData}
                    roleFilter="ROLE_BIZ"
                />
            </Modal>

            {/* Edit Modal */}
            <Modal
                title={`스케줄 관리 (${editingSchedule?.memberName} - ${editingSchedule?.buildingName || ''})`}
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                width={600}
                footer={[
                    <Button 
                        key="delete" 
                        danger 
                        onClick={() => {
                            if(window.confirm('정말 삭제하시겠습니까?')) {
                                deleteMutation.mutate(editingSchedule!.scheduleMasterId);
                            }
                        }}
                        style={{ float: 'left' }}
                    >
                        삭제
                    </Button>,
                    <Button key="cancel" onClick={() => setIsEditModalOpen(false)}>
                        취소
                    </Button>,
                    editingSchedule?.visitStatus === 'PENDING' && (
                        <Button 
                            key="complete" 
                            type="primary" 
                            ghost
                            icon={<CheckCircleOutlined />}
                            onClick={() => {
                                if(window.confirm('완료 처리 하시겠습니까?')) {
                                    statusMutation.mutate({ id: editingSchedule!.scheduleMasterId, status: 'COMPLETE' });
                                    setIsEditModalOpen(false);
                                }
                            }}
                        >
                            완료 처리
                        </Button>
                    ),
                    <Button key="save" type="primary" onClick={handleUpdate}>
                        저장 (날짜/작업자)
                    </Button>
                ]}
            >
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <strong>방문 일자</strong>
                        <DatePicker 
                            style={{ width: '100%' }} 
                            value={editDate} 
                            onChange={setEditDate} 
                            format="YYYY-MM-DD"
                        />
                    </div>
                    
                    <div style={{ marginTop: 10 }}>
                        <strong>작업자 배정</strong>
                        {editingSchedule?.scheduleDetails?.map(detail => (
                            <div key={detail.scheduleDetailId} style={{ marginTop: 8, display: 'flex', alignItems: 'center' }}>
                                <Tag>{detail.detailName ? `${detail.detailName} / ${detail.serviceTypeName}` : detail.serviceTypeName}</Tag>
                                <SearchableMemberSelect
                                    style={{ flex: 1 }}
                                    placeholder="작업자 선택"
                                    value={editWorkers[detail.scheduleDetailId]}
                                    onChange={(val: any) => handleWorkerChange(detail.scheduleDetailId, val)}
                                    memberList={workerData}
                                    roleFilter="ROLE_BIZ"
                                />
                            </div>
                        ))}
                    </div>

                    <div style={{ marginTop: 16, padding: '8px', background: '#fafafa', borderRadius: '4px' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            * 완료 처리는 '작업자 배정' 후 진행하는 것을 권장합니다. <br/>
                            * '삭제' 시 복구가 불가능할 수 있으니 주의하세요.
                        </Text>
                    </div>
                </Space>
            </Modal>
        </Card>
    );
};

export default ScheduleListPage;
