import React, { useState } from 'react';
import { Card, Tag, Button, Input, Space, message, Modal, Form, Select, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getServiceList, createService, updateService, getMemberList, getCodesByType, type ServiceSendDTO } from '../../../services/adminService';
import SearchableMemberSelect from '../../../components/common/SearchableMemberSelect';
import { useNavigate } from 'react-router-dom';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';
import PhoneNumberInput from '../../../components/common/PhoneNumberInput';
import AddressSearchModal from '../../../components/common/AddressSearchModal';
import dayjs from 'dayjs';

const ServiceRequestListPage: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    // UI State
    const [inputText, setInputText] = useState('');
    // Query State
    const [searchKeyword, setSearchKeyword] = useState('');
    
    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);
    
    // Create Mode
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    // Edit Mode
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm] = Form.useForm();
    const [editingId, setEditingId] = useState<number | null>(null);

    // Address Search State
    const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false);
    const [addressTargetForm, setAddressTargetForm] = useState<'create' | 'edit' | null>(null);

    const handleAddressComplete = (data: { zipcode: string; address: string }) => {
        if (addressTargetForm === 'create') {
            form.setFieldsValue({
                zipcode: data.zipcode,
                buildingAddress: data.address
            });
        } else if (addressTargetForm === 'edit') {
            editForm.setFieldsValue({
                zipcode: data.zipcode,
                buildingAddress: data.address
            });
        }
    };

    const openAddressSearch = (target: 'create' | 'edit') => {
        setAddressTargetForm(target);
        setIsAddressSearchOpen(true);
    };

    // Query
    const { data, isLoading } = useQuery({
        queryKey: ['serviceList', searchKeyword, currentPage, pageSize],
        queryFn: () => getServiceList({ 
            keyword: searchKeyword,
            page: currentPage,
            recordSize: pageSize
        }),
        select: (response) => {
            return response.data.data
        }
    });

    // 회원 목록 조회
    const { data: memberData } = useQuery({
        queryKey: ['memberList'],
        queryFn: () => getMemberList({}),
        select: (res) => res.data.data
    });

    // 건물 타입 코드 조회
    const { data: buildingTypes } = useQuery({
        queryKey: ['buildingTypes'],
        queryFn: () => getCodesByType('BUILDING_TYPE'),
        select: (res) => res.data.data
    });

    // 서비스 타입 코드 조회
    const { data: serviceTypes } = useQuery({
        queryKey: ['serviceTypes'],
        queryFn: () => getCodesByType('SERVICE_TYPE'),
        select: (res) => res.data.data
    });

    // 신규 접수 생성 Mutation
    const createMutation = useMutation({
        mutationFn: (data: ServiceSendDTO) => createService(data),
        onSuccess: () => {
            message.success('서비스 접수가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['serviceList'] });
        },
        onError: () => message.error('등록 실패')
    });

    // 수정 Mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: ServiceSendDTO }) => updateService(id, data),
        onSuccess: () => {
            message.success('처리되었습니다.');
            setIsEditModalOpen(false);
            editForm.resetFields();
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ['serviceList'] });
        },
        onError: () => message.error('처리 실패')
    });

    // 검색 및 초기화 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setSearchKeyword(inputText);
    };

    const handleReset = () => {
        setInputText('');
        setSearchKeyword('');
        setCurrentPage(1);
    };

    // 신규 접수 등록 핸들러
    const handleCreate = (values: any) => {
        const serviceSendDTO: ServiceSendDTO = {
            memberId: values.memberId,
            email: values.email || '',
            phone: values.phone || '',
            mobilePhone: values.mobilePhone,
            zipcode: values.zipcode,
            buildingAddress: values.buildingAddress,
            buildingAddressDetail: values.buildingAddressDetail,
            buildingType: values.buildingType,
            serviceType: JSON.stringify((Array.isArray(values.serviceType) ? values.serviceType : [values.serviceType]).map((codeId: string) => {
                const type = serviceTypes.find((t: any) => String(t.codeId) === String(codeId));
                return { code: codeId, name: type ? type.codeName : '' };
            })),
            remarks: values.remarks
        };
        createMutation.mutate(serviceSendDTO);
    };

    // 수정 핸들러 (모달에서 호출)
    const handleUpdate = (values: any) => {
        if (!editingId) return;

        const serviceSendDTO: ServiceSendDTO = {
            memberId: values.memberId,
            email: values.email || '',
            phone: values.phone || '',
            mobilePhone: values.mobilePhone,
            zipcode: values.zipcode,
            buildingAddress: values.buildingAddress,
            buildingAddressDetail: values.buildingAddressDetail,
            buildingType: values.buildingType,
            serviceType: JSON.stringify((Array.isArray(values.serviceType) ? values.serviceType : [values.serviceType]).map((codeId: string) => {
                const type = serviceTypes.find((t: any) => String(t.codeId) === String(codeId));
                return { code: codeId, name: type ? type.codeName : '' };
            })),
            requestStatus: values.requestStatus,
            remarks: values.remarks
        };
        updateMutation.mutate({ id: editingId, data: serviceSendDTO });
    };

    // 상태 변경 핸들러 (리스트 버튼에서 직접 호출)
    const handleStatusUpdate = (record: any, newStatus: string) => {
        Modal.confirm({
            title: '상태 변경 확인',
            content: newStatus === 'CONFIRMED' ? '접수를 확인 상태로 변경하시겠습니까?' : '상태를 변경하시겠습니까?',
            onOk: () => {
                const serviceSendDTO: ServiceSendDTO = {
                    memberId: record.memberId,
                    email: record.email || '',
                    phone: record.phone || '',
                    mobilePhone: record.mobilePhone,
                    zipcode: record.zipcode,
                    buildingAddress: record.buildingAddress,
                    buildingAddressDetail: record.buildingAddressDetail,
                    buildingType: String(record.buildingType),
                    // serviceType은 DB에 이미 JSON String으로 저장되어 있거나 단순 텍스트일 수 있음. 그대로 전송.
                    serviceType: record.serviceType,
                    requestStatus: newStatus
                };
                updateMutation.mutate({ id: record.serviceId, data: serviceSendDTO });
            }
        });
    };

    const openEditModal = (record: any) => {
        setEditingId(record.serviceId);
        let parsedServiceType: string[] = [];
        try {
            if (record.serviceType && record.serviceType.startsWith('[')) {
                const parsed = JSON.parse(record.serviceType);
                parsedServiceType = parsed.map((item: any) => String(item.code));
            } else if (record.serviceType) {
                parsedServiceType = [String(record.serviceType)];
            }
        } catch (e) {
            parsedServiceType = record.serviceType ? [String(record.serviceType)] : [];
        }

        editForm.setFieldsValue({
            memberId: record.memberId,
            email: record.email,
            phone: record.phone,
            mobilePhone: record.mobilePhone,
            zipcode: record.zipcode,
            buildingAddress: record.buildingAddress,
            buildingAddressDetail: record.buildingAddressDetail,
            buildingType: String(record.buildingType),
            serviceType: parsedServiceType,
            requestStatus: record.requestStatus,
            remarks: record.remarks
        });
        setIsEditModalOpen(true);
    };

    const columns: ColumnsType<any> = [
        {
            title: 'No',
            dataIndex: 'serviceId',
            key: 'serviceId',
            width: 60,
        },
        {
            title: '회원(ID)',
            key: 'memberId',
            width: 120,
            render: (_, record) => `${record.memberName || ''} (${record.memberId})`
        },
        {
            title: '주소',
            key: 'address',
            ellipsis: true,
            render: (_, record) => `${record.buildingAddress} ${record.buildingAddressDetail}`,
        },
        {
            title: '건물',
            dataIndex: 'buildingTypeName',
            key: 'buildingTypeName',
            width: 80,
        },
        {
            title: '서비스',
            key: 'serviceType',
            width: 150,
            render: (_, record) => {
                if (!record.serviceType) return '-';
                try {
                    let items = [];
                    if (record.serviceType.startsWith('[')) {
                        items = JSON.parse(record.serviceType);
                    } else {
                        items = [{ name: record.serviceTypeName || record.serviceType }];
                    }

                    if (items.length > 1) {
                        const tooltipTitle = items.map((i: any) => i.name).join(', ');
                        return (
                            <Tooltip title={tooltipTitle}>
                                <Space>
                                    <Tag color="geekblue">{items[0].name}</Tag>
                                    <span style={{ fontSize: '12px', color: '#888' }}>
                                        외 {items.length - 1}건
                                    </span>
                                </Space>
                            </Tooltip>
                        );
                    }

                    return (
                        <Space size={[0, 4]} wrap>
                            {items.map((item: any, idx: number) => (
                                <Tag key={idx} color="geekblue">{item.name}</Tag>
                            ))}
                        </Space>
                    );
                } catch (e) {
                    return record.serviceTypeName || '-';
                }
            }
        },
        {
            title: '접수일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 110,
            render: (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
        },
        {
            title: '비고',
            dataIndex: 'remarks',
            key: 'remarks',
            ellipsis: true,
        },
        {
            title: '상태',
            dataIndex: 'requestStatus',
            key: 'requestStatus',
            width: 80,
            render: (status) => {
                const statusMap: Record<string, { color: string; text: string }> = {
                    'REQUEST': { color: 'volcano', text: '접수' },
                    'CONFIRMED': { color: 'blue', text: '확인' },
                    'PROCESSING': { color: 'orange', text: '처리중' },
                    'COMPLETED': { color: 'green', text: '완료' },
                    'CANCELLED': { color: 'default', text: '취소' }
                };
                const statusInfo = statusMap[status] || { color: 'default', text: status };
                return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
            }
        },
        {
            title: '관리',
            key: 'action',
            width: 180,
            render: (_, record) => (
                <Space size="small">
                    {/* 상태 변경 버튼 */}
                    {record.requestStatus === 'REQUEST' && (
                        <Tooltip title="접수 확인 처리">
                            <Button 
                                size="small"
                                type="primary"
                                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                                onClick={() => handleStatusUpdate(record, 'CONFIRMED')}
                            >
                                접수확인
                            </Button>
                        </Tooltip>
                    )}
                    
                    {/* 계약 등록 버튼 (확인 상태일 때) */}
                    {record.requestStatus === 'CONFIRMED' && (
                        <Button 
                            size="small" 
                            type="primary"
                            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                            onClick={() => navigate(`/admin/assets/new?serviceId=${record.serviceId}`)}
                        >
                            계약등록
                        </Button>
                    )}

                    <Button 
                        size="small"
                        icon={<EditOutlined />} 
                        onClick={() => openEditModal(record)}
                    >
                        수정
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <Card title="서비스 접수 관리" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>신규 접수</Button>}>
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
                    placeholder="회원명/주소 검색" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }} 
                    allowClear
                />
            </SearchFilterBar>
            
            <CommonTable 
                columns={columns} 
                dataSource={data?.serviceList || []} 
                rowKey="serviceId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={data?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            {/* 신규 접수 모달 */}
            <Modal
                title="신규 서비스 접수"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="memberId" label="회원 선택" rules={[{ required: true, message: '회원을 선택해주세요' }]}>
                        <SearchableMemberSelect 
                            placeholder="회원을 선택하세요"
                            memberList={memberData?.memberList}
                        />
                    </Form.Item>

                    <Form.Item name="email" label="이메일">
                        <Input placeholder="example@email.com" />
                    </Form.Item>

                    <Form.Item name="phone" label="전화번호">
                        <Input placeholder="02-1234-5678" />
                    </Form.Item>

                    <Form.Item name="mobilePhone" label="휴대전화" rules={[{ required: true, message: '휴대전화는 필수입니다' }]}>
                        <PhoneNumberInput placeholder="010-1234-5678" />
                    </Form.Item>

                    <Form.Item label="주소">
                         <Space>
                            <Form.Item name="zipcode" noStyle rules={[{ required: true, message: '우편번호를 검색하세요' }]}>
                                <Input placeholder="우편번호" style={{ width: 100 }} readOnly onClick={() => openAddressSearch('create')} />
                            </Form.Item>
                            <Button onClick={() => openAddressSearch('create')}>우편번호 검색</Button>
                        </Space>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="buildingAddress" noStyle rules={[{ required: true, message: '주소를 입력하세요' }]}>
                                <Input placeholder="기본 주소" readOnly onClick={() => openAddressSearch('create')} />
                            </Form.Item>
                        </div>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="buildingAddressDetail" noStyle rules={[{ required: true, message: '상세주소를 입력하세요' }]}>
                                <Input placeholder="상세 주소" />
                            </Form.Item>
                        </div>
                    </Form.Item>

                    <Form.Item name="buildingType" label="건물 타입" rules={[{ required: true, message: '건물 타입을 선택해주세요' }]}>
                        <Select placeholder="건물 타입 선택">
                            {buildingTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                <Select.Option key={code.codeId} value={String(code.codeId)}>
                                    {code.codeName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="serviceType" label="서비스 타입" rules={[{ required: true, message: '서비스 타입을 선택해주세요' }]}>
                        <Select placeholder="서비스 타입 선택" mode="multiple">
                            {serviceTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                <Select.Option key={code.codeId} value={String(code.codeId)}>
                                    {code.codeName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={createMutation.isPending}>
                        등록
                    </Button>
                </Form>
            </Modal>


            {/* 수정 모달 */}
            <Modal
                title="서비스 접수 수정"
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="memberId" label="회원 선택" rules={[{ required: true, message: '회원을 선택해주세요' }]}>
                        <SearchableMemberSelect 
                            placeholder="회원을 선택하세요"
                            memberList={memberData?.memberList}
                            disabled={true} // Usually changing member is not allowed or tricky
                        />
                    </Form.Item>

                    <Form.Item name="email" label="이메일">
                        <Input placeholder="example@email.com" />
                    </Form.Item>

                    <Form.Item name="phone" label="전화번호">
                        <Input placeholder="02-1234-5678" />
                    </Form.Item>

                    <Form.Item name="mobilePhone" label="휴대전화" rules={[{ required: true, message: '휴대전화는 필수입니다' }]}>
                        <PhoneNumberInput placeholder="010-1234-5678" />
                    </Form.Item>

                    <Form.Item label="주소">
                         <Space>
                            <Form.Item name="zipcode" noStyle rules={[{ required: true, message: '우편번호를 검색하세요' }]}>
                                <Input placeholder="우편번호" style={{ width: 100 }} readOnly onClick={() => openAddressSearch('edit')} />
                            </Form.Item>
                            <Button onClick={() => openAddressSearch('edit')}>우편번호 검색</Button>
                        </Space>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="buildingAddress" noStyle rules={[{ required: true, message: '주소를 입력하세요' }]}>
                                <Input placeholder="기본 주소" readOnly onClick={() => openAddressSearch('edit')} />
                            </Form.Item>
                        </div>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="buildingAddressDetail" noStyle rules={[{ required: true, message: '상세주소를 입력하세요' }]}>
                                <Input placeholder="상세 주소" />
                            </Form.Item>
                        </div>
                    </Form.Item>

                    <Form.Item name="buildingType" label="건물 타입" rules={[{ required: true, message: '건물 타입을 선택해주세요' }]}>
                        <Select placeholder="건물 타입 선택">
                            {buildingTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                <Select.Option key={code.codeId} value={String(code.codeId)}>
                                    {code.codeName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="serviceType" label="서비스 타입" rules={[{ required: true, message: '서비스 타입을 선택해주세요' }]}>
                        <Select placeholder="서비스 타입 선택" mode="multiple">
                            {serviceTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                <Select.Option key={code.codeId} value={String(code.codeId)}>
                                    {code.codeName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="requestStatus" label="진행상태" rules={[{ required: true, message: '상태를 선택해주세요' }]}>
                         <Select placeholder="상태 선택">
                            <Select.Option value="REQUEST">접수 (REQUEST)</Select.Option>
                            <Select.Option value="PROCESSING">처리중 (PROCESSING)</Select.Option>
                            <Select.Option value="CONFIRMED">확인 (CONFIRMED)</Select.Option>
                            <Select.Option value="COMPLETED">완료 (COMPLETED)</Select.Option>
                            <Select.Option value="CANCELLED">취소 (CANCELLED)</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="remarks" label="비고 (관리자 메모)">
                        <Input.TextArea rows={2} placeholder="특이사항을 입력하세요." />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={updateMutation.isPending}>
                        수정
                    </Button>
                </Form>
            </Modal>


            <AddressSearchModal 
                open={isAddressSearchOpen}
                onCancel={() => setIsAddressSearchOpen(false)}
                onComplete={handleAddressComplete}
            />
        </Card>
    );
};

export default ServiceRequestListPage;
