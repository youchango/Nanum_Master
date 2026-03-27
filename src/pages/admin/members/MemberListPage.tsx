import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Tag, Modal, Form, App, Select, Image, Switch, Typography } from 'antd';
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
import { Space, Tooltip } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import MemberMemoModal from './components/MemberMemoModal';

const { Option } = Select;
const { Title } = Typography;

const MEMBER_TYPE_LABELS: Record<string, string> = {
    B: '기업 회원',
    U: '일반 회원',
    V: '보훈 회원'
};

const MemberListPage: React.FC = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();

    // 1. UI States
    const [inputMemberType, setInputMemberType] = useState<string>(searchParams.get('type') || 'ALL');
    const [inputStatus, setInputStatus] = useState<string>(searchParams.get('status') || 'ALL');
    const [inputApplyYn, setInputApplyYn] = useState<string>(searchParams.get('apply') || 'ALL');
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');

    // 2. Query States
    const [queryParams, setQueryParams] = useState({
        memberType: searchParams.get('type') || 'ALL',
        type: 'ALL',
        keyword: '',
        status: searchParams.get('status') || 'ALL',
        applyYn: searchParams.get('apply') || 'ALL'
    });

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // 3. Sync URL params
    const typeParam = searchParams.get('type');
    const statusParam = searchParams.get('status');
    const applyParam = searchParams.get('apply');

    useEffect(() => {
        const newMemberType = typeParam || 'ALL';
        const newStatus = statusParam || 'ALL';
        const newApply = applyParam || 'ALL';

        if (newMemberType !== queryParams.memberType ||
            newStatus !== queryParams.status ||
            newApply !== queryParams.applyYn) {

            setInputMemberType(newMemberType);
            setInputStatus(newStatus);
            setInputApplyYn(newApply);

            setQueryParams(prev => ({
                ...prev,
                memberType: newMemberType,
                status: newStatus,
                applyYn: newApply
            }));
            setCurrentPage(1);
        }
    }, [typeParam, statusParam, applyParam]);

    const handleMemberTypeChange = (val: string) => {
        updateSearchParam('type', val);
    };

    const handleStatusChange = (val: string) => {
        updateSearchParam('status', val);
    };

    const handleApplyYnChange = (val: string) => {
        updateSearchParam('apply', val);
    };

    const updateSearchParam = (key: string, val: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (val === 'ALL') {
            newParams.delete(key);
        } else {
            newParams.set(key, val);
        }
        setSearchParams(newParams);
        // useEffect에서 queryParams를 동기화하여 검색이 트리거됩니다.
    };

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<string | null>(null);
    const [form] = Form.useForm();

    // Memo Modal States
    const [isMemoModalOpen, setIsMemoModalOpen] = useState(false);
    const [memoTargetMember, setMemoTargetMember] = useState<{ code: string; memo: string } | null>(null);



    // Query
    const { data: memberData, isLoading } = useQuery({
        queryKey: ['memberList', currentPage, pageSize, queryParams],
        queryFn: () => memberService.getList({
            page: currentPage,
            size: pageSize,
            searchType: queryParams.type === 'ALL' ? undefined : queryParams.type,
            keyword: queryParams.keyword,
            memberType: queryParams.memberType === 'ALL' ? undefined : queryParams.memberType,
            searchStatus: queryParams.status === 'ALL' ? undefined : queryParams.status,
            applyYn: queryParams.applyYn === 'ALL' ? undefined : queryParams.applyYn
        }),
        select: (res: any) => res.data.data,
        staleTime: 5000 // optimize
    });

    const onSearch = () => {
        setCurrentPage(1);
        const newParams = new URLSearchParams(searchParams);

        if (inputMemberType === 'ALL') newParams.delete('type');
        else newParams.set('type', inputMemberType);

        if (inputStatus === 'ALL') newParams.delete('status');
        else newParams.set('status', inputStatus);

        if (inputApplyYn === 'ALL') newParams.delete('apply');
        else newParams.set('apply', inputApplyYn);

        setSearchParams(newParams);

        setQueryParams({
            memberType: inputMemberType,
            type: inputType,
            keyword: inputKeyword,
            status: inputStatus,
            applyYn: inputApplyYn
        });
    };

    const onReset = () => {
        setInputType('ALL');
        setInputKeyword('');
        setSearchParams({}); // 모든 URL 파라미터 초기화
        // useEffect에 의해 input들과 queryParams가 'ALL'로 초기화됩니다.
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
                // Fetch Detail (Now returns MemberBiz info together)
                const response = await memberService.getDetail(record.memberCode);
                const detailData = (response.data as any)?.data;
                form.setFieldsValue(detailData);
            } catch (error) {
                console.error('Failed to fetch details:', error);
                form.setFieldsValue(record);
            }
        } else {
            setIsEdit(false);
            setCurrentId(null);
            form.resetFields();
            const defaultType = (inputMemberType && inputMemberType !== 'ALL') ? inputMemberType : 'B';
            form.setFieldValue('memberType', defaultType);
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
            title: '회원유형',
            dataIndex: 'memberType',
            key: 'memberType',
            render: (type) => {
                const colorMap: Record<string, string> = {
                    B: 'purple',
                    V: 'cyan',
                    U: 'green'
                };
                return <Tag color={colorMap[type] || 'default'}>{MEMBER_TYPE_LABELS[type] || type}</Tag>;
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
            title: '메모',
            dataIndex: 'memo',
            key: 'memo',
            width: 150,
            render: (_, record) => (
                <Space>
                    <Tooltip title="메모 수정">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setMemoTargetMember({
                                    code: record.memberCode || '',
                                    memo: record.memo || ''
                                });
                                setIsMemoModalOpen(true);
                            }}
                        >
                            메모
                        </Button>
                    </Tooltip>
                </Space>
            )
        },
        {
            title: '관리',
            key: 'action',
            width: 120, // Adjusted width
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
        return '회원 관리';
    };

    const isTypeFixed = !!searchParams.get('fixedType'); // 주입된 고정 유형이 있는 경우에만 사용 (현재는 없음)

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>{getPageTitle()}</Title>}
            extra={
                <Button type="primary" icon={<UserAddOutlined />} onClick={() => handleOpenModal()}>
                    등록
                </Button>
            }
        >
            <SearchFilterBar
                onSearch={onSearch}
                onReset={onReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                {!isTypeFixed && (
                    <Select value={inputMemberType} onChange={handleMemberTypeChange} style={{ width: 140 }}>
                        <Option value="ALL">전체 유형</Option>
                        {Object.entries(MEMBER_TYPE_LABELS).map(([key, label]) => (
                            <Option key={key} value={key}>{label}</Option>
                        ))}
                    </Select>
                )}
                <Select value={inputStatus} onChange={handleStatusChange} style={{ width: 100 }}>
                    <Option value="ALL">상태 전체</Option>
                    <Option value="ACTIVE">정상</Option>
                    <Option value="WITHDRAW">탈퇴</Option>
                </Select>
                <Select value={inputApplyYn} onChange={handleApplyYnChange} style={{ width: 100 }}>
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
                    <Form.Item name="memberType" label="회원유형" rules={[{ required: true }]}>
                        <Select disabled={isEdit}>
                            {Object.entries(MEMBER_TYPE_LABELS).map(([key, label]) => (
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

                    <Form.Item name="memberName" label="성명" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.memberType !== currentValues.memberType}
                    >
                        {({ getFieldValue }) => {
                            const type = getFieldValue('memberType');
                            if (type !== 'B') return null;

                            return (
                                <Card size="small" title="기업 정보" style={{ marginBottom: 16, backgroundColor: '#fafafa' }}>
                                    <Form.Item name="businessNumber" label="사업자 등록번호" rules={[{ required: true }]}>
                                        <Input placeholder="000-00-00000" />
                                    </Form.Item>
                                    <Form.Item name="companyName" label="상호명(법인명)" rules={[{ required: true }]}>
                                        <Input placeholder="나눔주식회사" />
                                    </Form.Item>
                                    <Form.Item name="ceoName" label="대표자명" rules={[{ required: true }]}>
                                        <Input placeholder="홍길동" />
                                    </Form.Item>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <Form.Item name="businessType" label="업태" style={{ flex: 1 }}>
                                            <Input placeholder="도소매" />
                                        </Form.Item>
                                        <Form.Item name="businessItem" label="종목" style={{ flex: 1 }}>
                                            <Input placeholder="전자상거래" />
                                        </Form.Item>
                                    </div>
                                </Card>
                            );
                        }}
                    </Form.Item>

                    <Form.Item name="mobilePhone" label="휴대폰 번호" rules={[{ required: true }]}>
                        <PhoneNumberInput placeholder="010-0000-0000" />
                    </Form.Item>

                    <Form.Item name="email" label="이메일" rules={[
                        { type: 'email', message: '올바른 이메일 형식이 아닙니다' }
                    ]}>
                        <Input />
                    </Form.Item>



                    {/* Business License Image Display */}
                    {isEdit && form.getFieldValue('businessLicenseImage') && (
                        <Form.Item label="사업자 등록증">
                            <Image
                                width={150}
                                src={form.getFieldValue('businessLicenseImage')}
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


            <MemberMemoModal
                open={isMemoModalOpen}
                onCancel={() => {
                    setIsMemoModalOpen(false);
                    setMemoTargetMember(null);
                }}
                memberCode={memoTargetMember?.code || null}
                initialMemo={memoTargetMember?.memo}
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
