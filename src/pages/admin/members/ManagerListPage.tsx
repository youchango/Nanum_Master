import React, { useState } from 'react';
import { Card, Button, Input, Tag, Modal, Form, message, Select, DatePicker } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UserAddOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMemberList, createMember, updateMember, deleteMember, type MemberDTO } from '../../../services/adminService';
import dayjs from 'dayjs';
import TableActionButtons from '../../../components/common/TableActionButtons';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';
import PhoneNumberInput from '../../../components/common/PhoneNumberInput';
import AddressSearchModal from '../../../components/common/AddressSearchModal';
import { Space } from 'antd';

const { Option } = Select;
const { RangePicker } = DatePicker;

const ManagerListPage: React.FC = () => {
    const queryClient = useQueryClient();
    
    // 1. UI States
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');

    // 2. Query States (Fixed Role = ROLE_MANAGER)
    const [queryParams, setQueryParams] = useState({
        dateRange: null as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
        role: 'ROLE_MANAGER',
        type: 'ALL',
        keyword: ''
    });

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);
    const [form] = Form.useForm();

    // Query
    const { data: memberData, isLoading } = useQuery({
        queryKey: ['managerList', currentPage, pageSize, queryParams],
        queryFn: () => getMemberList({
            page: currentPage,
            recordSize: pageSize,
            searchStartDate: queryParams.dateRange?.[0] ? queryParams.dateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryParams.dateRange?.[1] ? queryParams.dateRange[1].format('YYYY-MM-DD') : undefined,
            searchType: queryParams.type === 'ALL' ? undefined : queryParams.type,
            searchKeyword: queryParams.keyword,
            searchRole: 'ROLE_MANAGER', // Fixed
        } as any),
        select: (res: any) => res.data.data
    });

    // Search Action
    const onSearch = () => {
        setCurrentPage(1);
        setQueryParams({
            dateRange: inputDateRange,
            role: 'ROLE_MANAGER',
            type: inputType,
            keyword: inputKeyword
        });
    };

    const onReset = () => {
        setInputDateRange(null);
        setInputType('ALL');
        setInputKeyword('');
        setQueryParams({
            dateRange: null,
            role: 'ROLE_MANAGER',
            type: 'ALL',
            keyword: ''
        });
        setCurrentPage(1);
    };

    // Create/Update Mutation
    const mutation = useMutation({
        mutationFn: (data: MemberDTO) => isEdit && currentId ? updateMember(currentId, data) : createMember(data),
        onSuccess: () => {
            message.success(isEdit ? '관리자 정보가 수정되었습니다.' : '신규 관리자가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['managerList'] });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteMember(id),
        onSuccess: () => {
             message.success('삭제되었습니다.');
             queryClient.invalidateQueries({ queryKey: ['managerList'] });
        }
    });

    const handleOpenModal = (record?: MemberDTO) => {
        if (record) {
            setIsEdit(true);
            setCurrentId(record.memberId || null);
            form.setFieldsValue(record);
        } else {
            setIsEdit(false);
            setCurrentId(null);
            form.resetFields();
            form.setFieldValue('role', 'ROLE_MANAGER'); 
        }
        setIsModalOpen(true);
    };

    const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false);

    const handleAddressComplete = (data: { zipcode: string; address: string }) => {
        form.setFieldsValue({
            zipcode: data.zipcode,
            address: data.address
        });
    };

    const handleFinish = (values: any) => {
        const payload: MemberDTO = {
            ...values,
            role: 'ROLE_MANAGER', // Ensure role is MANAGER
            memberId: currentId || undefined
        };
        mutation.mutate(payload);
    };

    const columns: ColumnsType<MemberDTO> = [
        {
            title: 'No',
            key: 'no',
            render: (_, __, index) => (memberData?.totalCount || 0) - ((currentPage - 1) * pageSize) - index
        },
        {
            title: '아이디',
            dataIndex: 'memberLogin',
            key: 'memberLogin',
        },
        {
            title: '이름',
            dataIndex: 'memberName',
            key: 'memberName',
        },
        {
            title: '연락처',
            dataIndex: 'mobilePhone',
            key: 'mobilePhone',
        },
        {
            title: '권한',
            dataIndex: 'role',
            key: 'role',
            render: () => <Tag color="geekblue">현장 관리자</Tag>
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '메모',
            dataIndex: 'memo',
            key: 'memo',
            width: 200,
            ellipsis: true,
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => handleOpenModal(record)}
                    onDelete={() => deleteMutation.mutate(record.memberId!)}
                    deleteTitle="관리자 삭제"
                />
            )
        }
    ];

    return (
        <Card title="현장 관리자 관리" extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => handleOpenModal()}>
            관리자 등록
        </Button>}>
             {/* Search Filter */}
             <SearchFilterBar 
                onSearch={onSearch} 
                onReset={onReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
             >
                <RangePicker 
                    value={inputDateRange}
                    onChange={setInputDateRange}
                    placeholder={['시작일', '종료일']}
                />
                <Select 
                    value={inputType} 
                    onChange={setInputType}
                    style={{ width: 120 }}
                >
                    <Option value="ALL">전체</Option>
                    <Option value="memberLogin">아이디</Option>
                    <Option value="memberName">이름</Option>
                    <Option value="mobilePhone">휴대폰번호</Option>
                </Select>
                <Input 
                    placeholder="검색어를 입력하세요" 
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={onSearch} // Keep enter to search
                    style={{ width: 200 }}
                />
             </SearchFilterBar>
            
            <CommonTable 
                columns={columns} 
                dataSource={memberData?.memberList || []} 
                rowKey="memberId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={memberData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title={isEdit ? "관리자 정보 수정" : "신규 관리자 등록"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={form} layout="vertical" onFinish={handleFinish}>
                    <Form.Item name="role" label="권한" initialValue="ROLE_MANAGER" hidden>
                        <Input />
                    </Form.Item>
                    
                    <Form.Item name="memberLogin" label="로그인 ID" rules={[{ required: true }]}>
                        <Input disabled={isEdit} />
                    </Form.Item>
                    
                    {!isEdit && (
                        <Form.Item name="password" label="비밀번호" rules={[{ required: true }]}>
                            <Input.Password />
                        </Form.Item>
                    )}
                    
                    <Form.Item name="memberName" label="이름" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    
                    <Form.Item name="mobilePhone" label="휴대폰 번호" rules={[{ required: true }]}>
                        <PhoneNumberInput placeholder="010-0000-0000" />
                    </Form.Item>
                    
                    <Form.Item name="email" label="이메일" rules={[
                        { required: true, message: '이메일을 입력해주세요' },
                        { type: 'email', message: '올바른 이메일 형식이 아닙니다' }
                    ]}>
                         <Input />
                    </Form.Item>
                    
                    <Form.Item label="주소">
                         <Space>
                            <Form.Item name="zipcode" noStyle>
                                <Input placeholder="우편번호" style={{ width: 100 }} readOnly onClick={() => setIsAddressSearchOpen(true)} />
                            </Form.Item>
                            <Button onClick={() => setIsAddressSearchOpen(true)}>우편번호 검색</Button>
                        </Space>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="address" noStyle>
                                <Input placeholder="기본 주소" readOnly onClick={() => setIsAddressSearchOpen(true)} />
                            </Form.Item>
                        </div>
                        <div style={{ marginTop: 8 }}>
                            <Form.Item name="addressDetail" noStyle>
                                <Input placeholder="상세 주소" />
                            </Form.Item>
                        </div>
                    </Form.Item>
                    
                    <Form.Item name="memo" label="메모">
                        <Input.TextArea rows={4} placeholder="메모" />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={mutation.isPending}>
                        {isEdit ? '수정 저장' : '등록'}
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

export default ManagerListPage;
