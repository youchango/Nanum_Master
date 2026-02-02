import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Tag, Modal, Form, message, Select, DatePicker, Image } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UserAddOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getMemberList, createMember, updateMember, deleteMember, getMemberManagers, type MemberDTO } from '../../../services/adminService';
import dayjs from 'dayjs';
import TableActionButtons from '../../../components/common/TableActionButtons';
import CommonTable from '../../../components/common/CommonTable';
import SearchFilterBar from '../../../components/common/SearchFilterBar';
import PhoneNumberInput from '../../../components/common/PhoneNumberInput';
import AddressSearchModal from '../../../components/common/AddressSearchModal';
import MemberSearchModal from '../../../components/common/MemberSearchModal';
import { Space } from 'antd';

const { Option } = Select;
const { RangePicker } = DatePicker;

const MemberListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();
    
    // 1. UI States (Input values - what user sees)
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputRole, setInputRole] = useState<string>(searchParams.get('role') || 'ROLE_USER');
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');

    // 2. Query States (Actual search values - used for fetching)
    const [queryParams, setQueryParams] = useState({
        dateRange: null as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
        role: searchParams.get('role') || 'ROLE_USER',
        type: 'ALL',
        keyword: ''
    });

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // 3. Sync URL param changes to UI & Query (Initial load / Forward / Back)
    // 3. Sync URL param changes to UI & Query (Initial load / Forward / Back)
    const roleParam = searchParams.get('role');
    useEffect(() => {
        if (roleParam && roleParam !== queryParams.role) {
            // eslint-disable-next-line
            setInputRole(roleParam);
            setQueryParams(prev => ({ ...prev, role: roleParam }));
            setCurrentPage(1);
        }
    }, [roleParam, queryParams.role]);

    // Handle Role Change (UI only)
    const handleRoleChange = (val: string) => {
        setInputRole(val);
    };

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);
    const [form] = Form.useForm();
    
    // Fetch Managers for population (Declared early to use in useEffect)
    const { data: managerList } = useQuery({
        queryKey: ['managerList'],
        queryFn: () => getMemberList({
            page: 1,
            recordSize: 9999,
            searchRole: 'ROLE_MANAGER'
        } as any),
        select: (res: any) => res.data.data.memberList,
        enabled: isModalOpen // Only fetch when modal is open
    });

    // Manager Assignment
    const [isManagerSearchOpen, setIsManagerSearchOpen] = useState(false);
    const [selectedManagers, setSelectedManagers] = useState<MemberDTO[]>([]);

    // Handle initial load of managers for edit mode (fetched via getMember, need to populate selectedManagers)
    // Actually, backend getMember returns managerIds list or single managerId? 
    // DTO updated to return managerIds(List). But wait, Member entity has managerIds List<Integer>.
    // Frontend getMember API doesn't fully expand manager objects for display?
    // AdminMemberService.getMember maps managerIds to DTO. But DTO on frontend is just IDs.
    // If we want to show Names, we need objects.
    // Backend change needed? 
    // Wait, getMemberList/getMember usually returns DTO. 
    // AdminMemberService.getMember returns full Entity? No, controller converts to DTO?
    // Controller `getMember` returns `Member` Entity directly (JSON serialized).
    // The previous code `member.setManagerId` was setting a transient field.
    // Now we need `member.setManagerIds`? Or logic to fetch Manager details?
    // Issue: If getMember only returns IDs, we can't show names in UI without fetching again.
    // Hack: For now, I'll rely on `managerList` (all managers) to find names if I have IDs?
    // No, `managerList` is only fetched when modal open.
    // We should probably rely on `form.getFieldValue('managerIds')` and map from `managerList` if available?
    // Actually, let's fix the backend to return manager details if possible, OR just fetch all managers on Modal open and map IDs.
    // To be safe, I will fetch all managers when editing BIZ user??
    // Or just fetch `managerList` always when role is BIZ/MANAGER?
    // Let's use `managerList` to display names.
    // *Wait*, the previous code fetched `managerList` *only when modal is open*.
    // So if I open modal, I verify `managerList` is fetched.
    // Then I can use `managerIds` form value to find objects in `managerList`.
    
    // So, update `selectedManagers` when `isModalOpen` and `managerList` is loaded.
    // Sync selectedManagers with form's managerIds when modal opens and managerList is available
    useEffect(() => {
        console.log('DEBUG: useEffect triggered', { isModalOpen, managerListLength: managerList?.length });
        if (isModalOpen && managerList && managerList.length > 0) {
            const currentIds: number[] = form.getFieldValue('managerIds') || [];
            console.log('DEBUG: currentIds from form:', currentIds);
            if (currentIds.length > 0) {
                const initialManagers = managerList.filter((m: MemberDTO) => currentIds.includes(m.memberId!));
                console.log('DEBUG: initialManagers found:', initialManagers);
                setSelectedManagers(initialManagers);
            } else {
                setSelectedManagers([]);
            }
        } else if (!isModalOpen) {
            setSelectedManagers([]);
        }
    }, [isModalOpen, managerList]);

    const handleAddManager = (manager: MemberDTO) => {
        const currentIds = form.getFieldValue('managerIds') || [];
        if (!currentIds.includes(manager.memberId)) {
            const newIds = [...currentIds, manager.memberId];
            form.setFieldValue('managerIds', newIds);
            setSelectedManagers(prev => [...prev, manager]);
        }
        // Keep modal open or close? Usually close if single select, but here N:M.
        // User might want to add multiple. Let's keep modal open? Or close?
        // Requirement said "Search Popup existing one". Usually that's one by one.
        // I will close it for better UX (pick one, add, pick another).
        // Requirement said "Search Popup existing one". Usually that's one by one.
        // I will close it for better UX (pick one, add, pick another).
        setIsManagerSearchOpen(false); // User can reopen.
    };

    const handleRemoveManager = (id: number) => {
        const currentIds = form.getFieldValue('managerIds') || [];
        const newIds = currentIds.filter((mId: number) => mId !== id);
        form.setFieldValue('managerIds', newIds);
        setSelectedManagers(prev => prev.filter(m => m.memberId !== id));
    };

    // Query - Uses queryParams
    const { data: memberData, isLoading } = useQuery({
        queryKey: ['memberList', currentPage, pageSize, queryParams],
        queryFn: () => getMemberList({
            page: currentPage,
            recordSize: pageSize,
            searchStartDate: queryParams.dateRange?.[0] ? queryParams.dateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryParams.dateRange?.[1] ? queryParams.dateRange[1].format('YYYY-MM-DD') : undefined,
            searchType: queryParams.type === 'ALL' ? undefined : queryParams.type,
            searchKeyword: queryParams.keyword,
            searchRole: queryParams.role === 'ALL' ? undefined : queryParams.role,
        } as any),
        select: (res: any) => res.data.data
    });

    // (managerList query moved up)
    // Search Action
    const onSearch = () => {
        setCurrentPage(1);
        
        // Update URL to match selected role (for bookmarking/navigation consistency)
        if (inputRole === 'ALL') {
            searchParams.delete('role');
            setSearchParams(searchParams);
        } else {
            // Only update URL if it changed, to avoid unnecessary pushes? 
            // setSearchParams handles browser history.
            // We want to keep other params? No, we only track role in URL currently.
            setSearchParams({ role: inputRole });
        }

        // Commit Inputs to Query Params
        setQueryParams({
            dateRange: inputDateRange,
            role: inputRole,
            type: inputType,
            keyword: inputKeyword
        });
    };

    const onReset = () => {
        // Reset Inptus
        setInputDateRange(null);
        setInputType('ALL');
        setInputKeyword('');
        
        const roleParam = searchParams.get('role');
        const defaultRole = roleParam || 'ROLE_USER';
        setInputRole(defaultRole);

        // Reset Query Params
        setQueryParams({
            dateRange: null,
            role: defaultRole,
            type: 'ALL',
            keyword: ''
        });
        
        setCurrentPage(1);
    };

    // Create/Update Mutation
    const mutation = useMutation({
        mutationFn: (data: MemberDTO) => isEdit && currentId ? updateMember(currentId, data) : createMember(data),
        onSuccess: () => {
            message.success(isEdit ? '회원 정보가 수정되었습니다.' : '신규 회원이 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['memberList'] });
        }
    });

    // Delete Mutation (If API exists? adminService.ts didn't show deleteMember. 
    // I need to add `deleteMember` to adminService.ts OR just not implement it yet.
    // User asked for "삭제버튼". I MUST implement it.
    // I will assume `deleteMember` exists or I will add it later.
    // For now I will comment it out or add a TODO placeholder.)
    // Wait, I can't leave it broken. checking adminService.ts... NO deleteMember.
    // I will add deleteMember to adminService.ts in next step. For now I will emit a console log.
    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteMember(id),
        onSuccess: () => {
             message.success('삭제되었습니다.');
             queryClient.invalidateQueries({ queryKey: ['memberList'] });
        }
    });

    const handleOpenModal = async (record?: MemberDTO) => {
        if (record) {
            console.log('DEBUG: Opening modal with record:', record);
            setIsEdit(true);
            setCurrentId(record.memberId || null);
            
            // Fetch managerIds separately
            try {
                const response = await getMemberManagers(record.memberId!);
                const managerIds = (response.data as any)?.data || [];
                console.log('DEBUG: Fetched managerIds:', managerIds);
                
                form.setFieldsValue({
                    ...record,
                    managerIds: managerIds
                });
            } catch (error) {
                console.error('Failed to fetch manager IDs:', error);
                form.setFieldsValue({
                    ...record,
                    managerIds: []
                });
            }
        } else {
            setIsEdit(false);
            setCurrentId(null);
            form.resetFields();
            // Default role based on current filter or fallback to BIZ (or USER if that was the context)
            const defaultRole = (inputRole && inputRole !== 'ALL') ? inputRole : 'ROLE_BIZ';
            form.setFieldValue('role', defaultRole); 
            form.setFieldValue('managerId', undefined); // Reset manager
            form.setFieldValue('managerIds', []); // Reset manager list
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
            render: (role) => {
                let color = 'default';
                let text = role;
                if (role === 'ROLE_MASTER') { color = 'red'; text = '총괄 관리자'; }
                else if (role === 'ROLE_ADMIN') { color = 'blue'; text = '총괄 관리자'; }
                else if (role === 'ROLE_BIZ') { color = 'purple'; text = '작업 담당자'; }
                else if (role === 'ROLE_MANAGER') { color = 'geekblue'; text = '현장 관리자'; }
                else if (role === 'ROLE_USER') { color = 'green'; text = '일반 회원'; }
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '관리자 메모',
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
                    deleteTitle="회원 삭제"
                />
            )
        }
    ];

    // Dynamic Page Title
    const getPageTitle = () => {
        if (inputRole === 'ROLE_USER') return '회원 관리';
        if (inputRole === 'ROLE_BIZ') return '작업 담당자 관리';
        if (inputRole === 'ROLE_MASTER') return '총괄 관리자 관리';
        return '회원 관리'; // Default
    };

    const isRoleFixed = !!searchParams.get('role');

    return (
        <Card title={getPageTitle()} extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => handleOpenModal()}>
            {inputRole === 'ROLE_USER' ? '회원 등록' : '관리자 등록'}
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
                {!isRoleFixed && (
                    <Select value={inputRole} onChange={handleRoleChange} style={{ width: 150 }}>
                        <Option value="ALL">전체</Option>
                        <Option value="ROLE_MASTER">마스터 관리자</Option>
                        <Option value="ROLE_BIZ">일반 관리자 (Biz)</Option>
                        <Option value="ROLE_MANAGER">현장 관리자 (Manager)</Option>
                        <Option value="ROLE_USER">일반 회원</Option>
                    </Select>
                )}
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
                title={isEdit ? "회원 정보 수정" : "신규 회원 등록"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={form} layout="vertical" onFinish={handleFinish}>
                    <Form.Item name="role" label="권한" rules={[{ required: true }]}>
                        <Select disabled={isEdit}>
                            <Option value="ROLE_MASTER">마스터 관리자</Option>
                            <Option value="ROLE_BIZ">일반 관리자 (Biz)</Option>
                            <Option value="ROLE_MANAGER">현장 관리자 (Manager)</Option>
                            <Option value="ROLE_USER">일반 회원</Option>
                        </Select>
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

                    <Form.Item 
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
                    >
                        {({ getFieldValue }) => {
                            const role = getFieldValue('role');
                            return role === 'ROLE_USER' ? (
                                <Form.Item 
                                    name="businessNumber" 
                                    label="사업자 등록번호" 
                                    rules={[{ 
                                        required: true, 
                                        message: '사업자 등록번호를 입력해주세요' 
                                    }]}
                                >
                                    <Input placeholder="000-00-00000 (필수)" />
                                </Form.Item>
                            ) : null;
                        }}
                    </Form.Item>

                    {/* Manager Assignment Dropdown (Only for Biz) */}
                    <Form.Item 
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
                    >
                        {({ getFieldValue }) => {
                            const role = getFieldValue('role');
                            return (role === 'ROLE_BIZ' || role === 'ROLE_MANAGER') ? (
                                    <Form.Item label="담당 현장 관리자 (Manager)">
                                        {/* Hidden Input for Form Submit */}
                                        <Form.Item name="managerIds" noStyle hidden>
                                            <Select mode="multiple" />
                                        </Form.Item>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '4px 0' }}>
                                                {selectedManagers.map(mgr => (
                                                    <Tag 
                                                        key={mgr.memberId} 
                                                        closable 
                                                        onClose={(e) => {
                                                            e.preventDefault();
                                                            handleRemoveManager(mgr.memberId!);
                                                        }}
                                                        color="blue"
                                                        style={{ fontSize: '13px', padding: '4px 8px' }}
                                                    >
                                                        {mgr.memberName} ({mgr.memberLogin})
                                                    </Tag>
                                                ))}
                                                {selectedManagers.length === 0 && <span style={{ color: '#999' }}>지정된 관리자가 없습니다.</span>}
                                            </div>
                                            <Button type="dashed" onClick={() => setIsManagerSearchOpen(true)} icon={<UserAddOutlined />} block>
                                                관리자 추가
                                            </Button>
                                        </div>
                                    </Form.Item>
                                ) : null;
                            }}
                    </Form.Item>

                    {/* Business License Image Display */}
                    {isEdit && form.getFieldValue('businessLicenseImage') && (
                        <Form.Item label="사업자 등록증">
                           <Image
                                width={150}
                                src={`${import.meta.env.VITE_API_BASE_URL}/resources/upload/${form.getFieldValue('businessLicenseImage')}`}
                                alt="Business License"
                            />
                        </Form.Item>
                    )}
                    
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
                    
                    <Form.Item name="memo" label="관리자 메모">
                        <Input.TextArea rows={4} placeholder="관리자 전용 메모입니다." />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={mutation.isPending}>
                        {isEdit ? '수정 저장' : '등록'}
                    </Button>
                </Form>
            </Modal>
            
            {/* Manager Search Modal */}
            <MemberSearchModal
                open={isManagerSearchOpen}
                onCancel={() => setIsManagerSearchOpen(false)}
                onSelect={(member) => handleAddManager(member)}
                roleFilter="ROLE_MANAGER"
                title="현장 관리자 검색"
                disabledIds={form.getFieldValue('managerIds') || []}
                closeOnSelect={false}
            />

            <AddressSearchModal 
                open={isAddressSearchOpen}
                onCancel={() => setIsAddressSearchOpen(false)}
                onComplete={handleAddressComplete}
            />
        </Card>
    );
};

export default MemberListPage;
