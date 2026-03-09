import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Tag, Modal, Form, App, Select, DatePicker, Image, Switch } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UserAddOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { memberService, type MemberDTO } from '@/services/admin/member/memberService';
import dayjs from 'dayjs';
import TableActionButtons from '@/components/common/TableActionButtons';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import PhoneNumberInput from '@/components/common/PhoneNumberInput';
import AddressSearchModal from '@/components/common/AddressSearchModal';
import MemberSearchModal from '@/components/common/MemberSearchModal';
import { Space } from 'antd';

const { Option } = Select;
const { RangePicker } = DatePicker;

const MEMBER_ROLE_LABELS: Record<string, string> = {
    ROLE_MASTER: '마스터 관리자',
    ROLE_ADMIN: '총괄 관리자',
    ROLE_BIZ: '기업 회원',
    ROLE_MANAGER: '현장 관리자',
    ROLE_USER: '일반 회원'
};

const MemberListPage: React.FC = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();

    // 1. UI States
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputRole, setInputRole] = useState<string>(searchParams.get('role') || 'ROLE_USER');
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');
    const [inputStatus, setInputStatus] = useState<string>('ALL');
    const [inputApplyYn, setInputApplyYn] = useState<string>('ALL');

    // 2. Query States
    const [queryParams, setQueryParams] = useState({
        dateRange: null as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
        role: searchParams.get('role') || 'ROLE_USER',
        type: 'ALL',
        keyword: '',
        status: 'ALL',
        applyYn: 'ALL'
    });

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // 3. Sync URL param
    const roleParam = searchParams.get('role');
    useEffect(() => {
        if (roleParam && roleParam !== queryParams.role) {
            setInputRole(roleParam);
            setQueryParams(prev => ({ ...prev, role: roleParam }));
            setCurrentPage(1);
        }
    }, [roleParam, queryParams.role]);

    const handleRoleChange = (val: string) => {
        setInputRole(val);
    };

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<string | null>(null);
    const [form] = Form.useForm();

    // Fetch Managers
    const { data: managerList } = useQuery({
        queryKey: ['managerList'],
        queryFn: () => memberService.getList({
            page: 1,
            size: 9999,
            searchRole: 'ROLE_MANAGER'
        }),
        select: (res: any) => res.data.data.memberList,
        enabled: isModalOpen
    });

    // Manager Assignment
    const [isManagerSearchOpen, setIsManagerSearchOpen] = useState(false);
    const [selectedManagers, setSelectedManagers] = useState<MemberDTO[]>([]);

    useEffect(() => {
        if (isModalOpen && managerList && managerList.length > 0) {
            const currentIds: string[] = form.getFieldValue('managerIds') || [];
            if (currentIds.length > 0) {
                const initialManagers = managerList.filter((m: MemberDTO) => m.memberCode && currentIds.includes(m.memberCode));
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
        if (manager.memberCode && !currentIds.includes(manager.memberCode)) {
            const newIds = [...currentIds, manager.memberCode];
            form.setFieldValue('managerIds', newIds);
            setSelectedManagers(prev => [...prev, manager]);
        }
        setIsManagerSearchOpen(false);
    };

    const handleRemoveManager = (code: string) => {
        const currentIds = form.getFieldValue('managerIds') || [];
        const newIds = currentIds.filter((mId: string) => mId !== code);
        form.setFieldValue('managerIds', newIds);
        setSelectedManagers(prev => prev.filter(m => m.memberCode !== code));
    };

    // Query
    const { data: memberData, isLoading } = useQuery({
        queryKey: ['memberList', currentPage, pageSize, queryParams],
        queryFn: () => memberService.getList({
            page: currentPage,
            size: pageSize,
            searchStartDate: queryParams.dateRange?.[0] ? queryParams.dateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryParams.dateRange?.[1] ? queryParams.dateRange[1].format('YYYY-MM-DD') : undefined,
            searchType: queryParams.type === 'ALL' ? undefined : queryParams.type,
            keyword: queryParams.keyword,
            searchRole: queryParams.role === 'ALL' ? undefined : queryParams.role,
            searchStatus: queryParams.status === 'ALL' ? undefined : queryParams.status,
            applyYn: queryParams.applyYn === 'ALL' ? undefined : queryParams.applyYn
        }),
        select: (res: any) => res.data.data,
        staleTime: 5000 // optimize
    });

    const onSearch = () => {
        setCurrentPage(1);
        if (inputRole === 'ALL') {
            searchParams.delete('role');
            setSearchParams(searchParams);
        } else {
            setSearchParams({ role: inputRole });
        }

        setQueryParams({
            dateRange: inputDateRange,
            role: inputRole,
            type: inputType,
            keyword: inputKeyword,
            status: inputStatus,
            applyYn: inputApplyYn
        });
    };

    const onReset = () => {
        setInputDateRange(null);
        setInputType('ALL');
        setInputKeyword('');
        setInputStatus('ALL');
        setInputApplyYn('ALL');

        const roleParam = searchParams.get('role');
        const defaultRole = roleParam || 'ROLE_USER';
        setInputRole(defaultRole);

        setQueryParams({
            dateRange: null,
            role: defaultRole,
            type: 'ALL',
            keyword: '',
            status: 'ALL',
            applyYn: 'ALL'
        });
        setCurrentPage(1);
    };

    const mutation = useMutation({
        mutationFn: (data: MemberDTO) => isEdit && currentId ? memberService.update(currentId, data) : memberService.create(data),
        onSuccess: () => {
            message.success(isEdit ? '회원 정보가 수정되었습니다.' : '신규 회원이 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['memberList'] });
        },
        onError: (err: any) => {
            message.error(err.response?.data?.message || '처리 중 오류가 발생했습니다.');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (memberCode: string) => memberService.delete(memberCode),
        onSuccess: () => {
            message.success('상태가 변경되었습니다 (탈퇴 처리).');
            queryClient.invalidateQueries({ queryKey: ['memberList'] });
        },
        onError: (err: any) => {
            message.error(err.response?.data?.message || '삭제 처리 중 오류가 발생했습니다.');
        }
    });

    const applyYnMutation = useMutation({
        mutationFn: ({ memberCode, applyYn }: { memberCode: string; applyYn: string }) =>
            memberService.updateApplyYn(memberCode, applyYn),
        onSuccess: () => {
            message.success('승인 상태가 변경되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['memberList'] });
        },
        onError: (err: any) => {
            message.error(err.response?.data?.message || '상태 변경 중 오류가 발생했습니다.');
        }
    });

    const handleOpenModal = async (record?: MemberDTO) => {
        if (record && record.memberCode) {
            setIsEdit(true);
            setCurrentId(record.memberCode);

            try {
                // Fetch Detail & Manager Info (if backend doesn't return list in detail)
                // Assuming updateMember needs managerIds array
                const response = await memberService.getManagers(record.memberCode);
                const managerIds = (response.data as any)?.data || [];

                // If detail logic needed, call memberService.getDetail(record.memberId) here
                // But using record from list is often enough if fields match
                form.setFieldsValue({
                    ...record,
                    managerIds: managerIds
                });
            } catch (error) {
                console.error('Failed to fetch details:', error);
                form.setFieldsValue({ ...record, managerIds: [] });
            }
        } else {
            setIsEdit(false);
            setCurrentId(null);
            form.resetFields();
            const defaultRole = (inputRole && inputRole !== 'ALL') ? inputRole : 'ROLE_BIZ';
            form.setFieldValue('role', defaultRole);
            form.setFieldValue('managerIds', []);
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
            memberCode: currentId || undefined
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
            dataIndex: 'memberId',
            key: 'memberId',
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
                const colorMap: Record<string, string> = {
                    ROLE_MASTER: 'red',
                    ROLE_ADMIN: 'blue',
                    ROLE_BIZ: 'purple',
                    ROLE_MANAGER: 'geekblue',
                    ROLE_USER: 'green'
                };
                return <Tag color={colorMap[role] || 'default'}>{MEMBER_ROLE_LABELS[role] || role}</Tag>;
            }
        },
        {
            title: '상태',
            dataIndex: 'withdrawYn',
            key: 'withdrawYn',
            render: (withdrawYn) => (
                withdrawYn === 'Y'
                    ? <Tag color="red">탈퇴</Tag>
                    : <Tag color="green">정상</Tag>
            )
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '승인',
            dataIndex: 'applyYn',
            key: 'applyYn',
            render: (applyYn, record) => (
                <Switch
                    checked={applyYn === 'Y'}
                    onChange={(checked) => {
                        const newApplyYn = checked ? 'Y' : 'N';
                        if (record.memberCode) {
                            applyYnMutation.mutate({
                                memberCode: record.memberCode,
                                applyYn: newApplyYn
                            });
                        }
                    }}
                    loading={applyYnMutation.isPending && currentId === record.memberCode}
                />
            )
        },
        {
            title: '관리자 메모',
            dataIndex: 'memo',
            key: 'memo',
            width: 150,
            ellipsis: true,
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => handleOpenModal(record)}
                    onDelete={() => record.memberCode && deleteMutation.mutate(record.memberCode)}
                    deleteTitle="회원 삭제(탈퇴)"
                />
            )
        }
    ];

    const getPageTitle = () => {
        return MEMBER_ROLE_LABELS[inputRole] ? `${MEMBER_ROLE_LABELS[inputRole]} 관리` : '회원 관리';
    };

    const isRoleFixed = !!searchParams.get('role');

    return (
        <Card title={getPageTitle()} extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => handleOpenModal()}>
            등록
        </Button>}>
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
                    <Select value={inputRole} onChange={handleRoleChange} style={{ width: 140 }}>
                        <Option value="ALL">전체 권한</Option>
                        {Object.entries(MEMBER_ROLE_LABELS).map(([key, label]) => (
                            <Option key={key} value={key}>{label}</Option>
                        ))}
                    </Select>
                )}
                <Select value={inputStatus} onChange={setInputStatus} style={{ width: 100 }}>
                    <Option value="ALL">상태 전체</Option>
                    <Option value="ACTIVE">정상</Option>
                    <Option value="WITHDRAW">탈퇴</Option>
                </Select>
                <Select value={inputApplyYn} onChange={setInputApplyYn} style={{ width: 100 }}>
                    <Option value="ALL">승인 전체</Option>
                    <Option value="Y">승인</Option>
                    <Option value="N">미승인</Option>
                </Select>
                <Select value={inputType} onChange={setInputType} style={{ width: 110 }}>
                    <Option value="ALL">검색조건</Option>
                    <Option value="memberId">아이디</Option>
                    <Option value="memberName">이름</Option>
                    <Option value="mobilePhone">연락처</Option>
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
                forceRender
            >
                <Form form={form} layout="vertical" onFinish={handleFinish}>
                    <Form.Item name="role" label="권한" rules={[{ required: true }]}>
                        <Select disabled={isEdit}>
                            {Object.entries(MEMBER_ROLE_LABELS).map(([key, label]) => (
                                <Option key={key} value={key}>{label}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="memberId" label="로그인 ID" rules={[{ required: true }]}>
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
                                >
                                    <Input placeholder="000-00-00000" />
                                </Form.Item>
                            ) : null;
                        }}
                    </Form.Item>

                    {/* Manager Assignment Dropdown (Only for Biz/Manager) */}
                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
                    >
                        {({ getFieldValue }) => {
                            const role = getFieldValue('role');
                            return (role === 'ROLE_BIZ' || role === 'ROLE_MANAGER') ? (
                                <Form.Item label="담당 현장 관리자 (Manager)">
                                    <Form.Item name="managerIds" noStyle hidden>
                                        <Select mode="multiple" />
                                    </Form.Item>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '4px 0' }}>
                                            {selectedManagers.map(mgr => (
                                                <Tag
                                                    key={mgr.memberCode}
                                                    closable
                                                    onClose={(e) => {
                                                        e.preventDefault();
                                                        mgr.memberCode && handleRemoveManager(mgr.memberCode);
                                                    }}
                                                    color="blue"
                                                    style={{ fontSize: '13px', padding: '4px 8px' }}
                                                >
                                                    {mgr.memberName} ({mgr.memberId})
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

                    <Form.Item name="applyYn" label="승인 여부" valuePropName="checked" getValueProps={(val) => ({ checked: val === 'Y' })} getValueFromEvent={(checked) => (checked ? 'Y' : 'N')}>
                        <Switch checkedChildren="승인" unCheckedChildren="미승인" />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={mutation.isPending}>
                        {isEdit ? '수정 저장' : '등록'}
                    </Button>
                </Form>
            </Modal>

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
