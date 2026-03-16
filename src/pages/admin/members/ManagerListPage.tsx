import React, { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Tag,
    Space,
    Modal,
    Form,
    Input,
    Select,
    Card,
    Typography,
    Tabs,
    Divider,
    Image,
    Upload,
    Radio,
    App,
} from 'antd';
import {
    UserAddOutlined,
    CheckOutlined,
    UserOutlined,
    UploadOutlined,
} from '@ant-design/icons';
import { managerService } from '@/services/admin/member/managerService';
import type { Manager } from '@/services/admin/member/managerService';
import { shopService } from '@/services/admin/shop/shopService';
import { useAuthStore } from '@/store/useAuthStore';
import DaumPostcode from 'react-daum-postcode';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { Title } = Typography;
const { Option } = Select;

const ManagerListPage: React.FC = () => {
    const [managers, setManagers] = useState<Manager[]>([]);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [shops, setShops] = useState<any[]>([]); // Using any for simplicity as ShopDTO structure might vary
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentEditCode, setCurrentEditCode] = useState<string | null>(null);
    const [authGroups, setAuthGroups] = useState<any[]>([]); // 권한 그룹 목록
    const [form] = Form.useForm();
    const { message: messageApi } = App.useApp();
    const { member } = useAuthStore();

    // SCM Address Search State
    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const [postcodeTarget, setPostcodeTarget] = useState<'scm' | 'shipping' | 'return'>('scm');

    // Table Pagination state
    const [currentPage, setCurrentPage] = useState(1);

    // Filter state
    const [applyYnFilter, setApplyYnFilter] = useState<string>('');
    const [useYnFilter, setUseYnFilter] = useState<string>('');
    const [mbTypeFilter, setMbTypeFilter] = useState<string>('');
    const [searchType, setSearchType] = useState<string>('all');
    const [searchKeyword, setSearchKeyword] = useState<string>('');

    useEffect(() => {
        fetchManagers(currentPage);
        fetchShops();
        fetchAuthGroups();
    }, [applyYnFilter, useYnFilter, mbTypeFilter, currentPage]);

    const fetchManagers = async (pageValue = currentPage) => {
        setLoading(true);
        try {
            const params: any = {
                page: pageValue,
                recordSize: 10
            };
            if (applyYnFilter) params.applyYn = applyYnFilter;
            if (useYnFilter) params.useYn = useYnFilter;
            if (mbTypeFilter) params.managerType = mbTypeFilter;
            if (searchKeyword) {
                params.searchType = searchType;
                params.keyword = searchKeyword;
            }

            const res = await managerService.getManagers(params);
            const list = res.data?.managerList || [];
            const tCount = res.data?.totalCount || 0;
            setManagers(list);
            setTotalCount(tCount);
        } catch (error) {
            console.error('Failed to fetch managers', error);
            messageApi.error('관리자 목록을 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const fetchShops = async () => {
        try {
            const response = await shopService.getList();
            const shopList = response.data?.data?.data || response.data?.data || response.data;
            if (Array.isArray(shopList)) {
                setShops(shopList);
            } else {
                setShops([]);
            }
        } catch (error) {
            console.error('Failed to fetch shops', error);
        }
    };

    const fetchAuthGroups = async () => {
        try {
            const res = await managerService.getAuthGroups();
            setAuthGroups(res || []);
        } catch (error) {
            console.error('Failed to fetch auth groups', error);
        }
    };

    const handleCreateOrUpdate = async (values: any) => {
        try {
            const formData = new FormData();

            // Basic fields mapping
            Object.keys(values).forEach(key => {
                if (key !== 'businessLicense' && key !== 'scmInfo' && values[key] !== undefined) {
                    formData.append(key, values[key]);
                }
            });

            // SCM info mapping (nested)
            if (values.type === 'SCM' && values.scmInfo) {
                Object.keys(values.scmInfo).forEach(scmKey => {
                    if (values.scmInfo[scmKey] !== undefined) {
                        formData.append(`scmInfo.${scmKey}`, values.scmInfo[scmKey]);
                    }
                });
            }

            // File upload
            if (values.type === 'SCM' && values.businessLicense && values.businessLicense.length > 0) {
                formData.append('businessLicense', values.businessLicense[0].originFileObj);
            }

            if (isEditMode && currentEditCode !== null) {
                // 수정
                await managerService.updateManager(currentEditCode, values); // managerService needs update for multipart if needed, for now assume JSON for update or update service
                messageApi.success('관리자 정보가 수정되었습니다.');
            } else {
                // 신규 (CreateManagerRequest might need adjustment for scmInfo)
                await managerService.createManager(values);
                messageApi.success('관리자가 생성되었습니다. (승인 대기 상태)');
            }
            setIsModalVisible(false);
            form.resetFields();
            fetchManagers(currentPage);
        } catch (error: any) {
            console.error("Save Manager Error", error);
            messageApi.error(error.response?.data?.message || '저장에 실패했습니다.');
        }
    };

    const handleComplete = (data: any) => {
        let fullAddress = data.address;
        let extraAddress = '';

        if (data.addressType === 'R') {
            if (data.bname !== '') extraAddress += data.bname;
            if (data.buildingName !== '') extraAddress += (extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName);
            fullAddress += (extraAddress !== '' ? ` (${extraAddress})` : '');
        }

        const fieldMap: any = {
            scm: ['scmInfo', 'scmZipcode', 'scmAddr1'],
            shipping: ['scmInfo', 'shippingZipcode', 'shippingAddr1'],
            return: ['scmInfo', 'returnZipcode', 'returnAddr1']
        };

        const [parent, zipField, addrField] = fieldMap[postcodeTarget];
        form.setFieldsValue({
            [parent]: {
                ...form.getFieldValue(parent),
                [zipField]: data.zonecode,
                [addrField]: fullAddress
            }
        });
        setIsPostcodeOpen(false);
    };

    const openPostcode = (target: 'scm' | 'shipping' | 'return') => {
        setPostcodeTarget(target);
        setIsPostcodeOpen(true);
    };

    const openCreateModal = () => {
        setIsEditMode(false);
        setCurrentEditCode(null);
        form.resetFields();
        // default value 설정용
        form.setFieldsValue({ type: 'ADMIN' });
        setIsModalVisible(true);
    };

    const openEditModal = async (record: Manager) => {
        setIsEditMode(true);
        setCurrentEditCode(record.managerCode!);
        setLoading(true);
        try {
            const res = await managerService.getManager(record.managerCode!);
            const detail = res.data;
            form.setFieldsValue({
                id: detail.id,
                name: detail.name,
                email: detail.email,
                type: detail.type,
                authGroupSeq: detail.authGroupSeq,
                siteCd: detail.siteCd,
                description: detail.description,
                scmInfo: detail.scmInfo,
            });
            setIsModalVisible(true);
        } catch (error) {
            console.error("Failed to fetch manager detail", error);
            messageApi.error('상세 정보를 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (managerCode: string) => {
        Modal.confirm({
            title: '관리자 삭제',
            content: '정말로 이 관리자를 삭제(비활성화)하시겠습니까?',
            okText: '삭제',
            okType: 'danger',
            cancelText: '취소',
            onOk: async () => {
                try {
                    await managerService.deleteManager(managerCode);
                    messageApi.success('삭제 처리되었습니다.');
                    fetchManagers(currentPage);
                } catch (error) {
                    console.error('Delete error', error);
                    messageApi.error('삭제 처리에 실패했습니다.');
                }
            }
        });
    };

    const handleApprove = async (managerCode: string) => {
        try {
            await managerService.approveManager(managerCode);
            messageApi.success('관리자가 승인되었습니다.');
            fetchManagers(currentPage);
        } catch (error) {
            console.error('Approve Error', error);
            messageApi.error('승인 처리에 실패했습니다.');
        }
    };

    const columns = [
        {
            title: '관리자 코드',
            dataIndex: 'managerCode', // 추가됨
            key: 'managerCode',
            render: (text: string) => text || '-',
        },
        {
            title: '아이디',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: '이름',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '이메일',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: '유형',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => {
                let color = 'default';
                if (type === 'MASTER') color = 'gold';
                if (type === 'SCM') color = 'cyan';
                if (type === 'ADMIN') color = 'blue';
                return <Tag color={color}>{type}</Tag>;
            },
        },
        {
            title: '상점코드',
            dataIndex: 'siteCd',
            key: 'siteCd',
            render: (siteCd: string) => siteCd || '-',
        },
        {
            title: '승인상태',
            dataIndex: 'applyYn',
            key: 'applyYn',
            render: (applyYn: string) => (
                applyYn === 'Y' ? <Tag color="success">승인완료</Tag> : <Tag color="warning">승인대기</Tag>
            )
        },
        {
            title: '사용상태',
            dataIndex: 'useYn',
            key: 'useYn',
            render: (useYn: string) => (
                useYn === 'N' ? <Tag color="error">삭제됨</Tag> : <Tag color="processing">정상</Tag>
            )
        },
        {
            title: '최근 로그인',
            dataIndex: 'lastLoginDate',
            key: 'lastLoginDate',
            render: (date: string) => date ? new Date(date).toLocaleString() : '-',
        },
        {
            title: '관리',
            key: 'action',
            render: (_: any, record: Manager) => {
                if (member?.role !== 'ROLE_MASTER') {
                    return <span style={{ color: '#999' }}>권한없음</span>;
                }
                return (
                    <Space size="middle">
                        <Button
                            size="small"
                            onClick={() => openEditModal(record)}
                        >
                            수정
                        </Button>
                        <Button
                            danger
                            size="small"
                            onClick={() => record.managerCode && handleDelete(record.managerCode)}
                        >
                            삭제
                        </Button>
                        {record.applyYn === 'N' && (
                            <Button
                                type="primary"
                                size="small"
                                icon={<CheckOutlined />}
                                onClick={() => record.managerCode && handleApprove(record.managerCode)}
                            >
                                승인
                            </Button>
                        )}
                    </Space>
                );
            },
        },
    ];

    return (
        <Card
                title={<Title level={2} style={{ margin: 0 }}>관리자 관리</Title>}
                extra={
                    <Button type="primary" icon={<UserAddOutlined />} onClick={openCreateModal}>
                        관리자 등록
                    </Button>
                }
            >
                <SearchFilterBar
                    onSearch={() => { setCurrentPage(1); fetchManagers(1); }}
                    onReset={() => {
                        setMbTypeFilter('');
                        setApplyYnFilter('');
                        setUseYnFilter('');
                        setSearchType('all');
                        setSearchKeyword('');
                        setCurrentPage(1);
                        fetchManagers(1);
                    }}
                >
                    <Select
                        value={mbTypeFilter}
                        style={{ width: 140 }}
                        onChange={(value) => setMbTypeFilter(value)}
                    >
                        <Option value="">구분 전체</Option>
                        <Option value="MASTER">시스템 관리자</Option>
                        <Option value="ADMIN">쇼핑몰 관리자</Option>
                        <Option value="SCM">SCM 관리자</Option>
                    </Select>
                    <Select
                        value={applyYnFilter}
                        style={{ width: 120 }}
                        onChange={(value) => setApplyYnFilter(value)}
                    >
                        <Option value="">승인 전체</Option>
                        <Option value="Y">승인 완료</Option>
                        <Option value="N">승인 대기</Option>
                    </Select>
                    <Select
                        value={useYnFilter}
                        style={{ width: 120 }}
                        onChange={(value) => setUseYnFilter(value)}
                    >
                        <Option value="">사용 전체</Option>
                        <Option value="Y">정상</Option>
                        <Option value="N">삭제됨</Option>
                    </Select>
                    <Select
                        value={searchType}
                        style={{ width: 120 }}
                        onChange={(value) => setSearchType(value)}
                    >
                        <Option value="all">검색 조건</Option>
                        <Option value="id">아이디</Option>
                        <Option value="name">이름</Option>
                        <Option value="email">이메일</Option>
                    </Select>
                    <Input
                        placeholder="검색어를 입력하세요"
                        style={{ width: 200 }}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        onPressEnter={() => { setCurrentPage(1); fetchManagers(1); }}
                    />
                </SearchFilterBar>
                <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                    <div>
                        <Table
                            columns={columns}
                            dataSource={managers}
                            rowKey="seq"
                            loading={loading}
                            pagination={{
                                current: currentPage,
                                pageSize: 10,
                                total: totalCount,
                                onChange: (page) => setCurrentPage(page)
                            }}
                        />
                    </div>
                </Space>

                <Modal
                title={isEditMode ? "관리자 정보 수정" : "관리자 등록"}
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={600}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreateOrUpdate}
                >
                    <Form.Item
                        name="type"
                        label="관리자 유형"
                        initialValue="ADMIN"
                        rules={[{ required: true, message: '유형을 선택해주세요.' }]}
                    >
                        <Select disabled={isEditMode} onChange={() => {
                            form.validateFields(['siteCd']);
                            form.setFieldsValue({ scmInfo: {} }); // Reset SCM info on type change
                        }}>
                            <Option value="ADMIN">쇼핑몰 관리자 (ADMIN)</Option>
                            <Option value="SCM">공급사 (SCM)</Option>
                            <Option value="MASTER">시스템 관리자 (MASTER)</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="authGroupSeq"
                        label="권한 그룹"
                        rules={[{ required: true, message: '권한 그룹을 선택해주세요.' }]}
                    >
                        <Select placeholder="권한 그룹 선택">
                            {authGroups.map((group) => (
                                <Option key={group.authGroupSeq} value={group.authGroupSeq}>
                                    {group.authGroupName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="id"
                        label="아이디"
                        rules={[{ required: true, message: '아이디를 입력해주세요.' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="아이디" disabled={isEditMode} />
                    </Form.Item>

                    {!isEditMode && (
                        <>
                            <Form.Item
                                name="password"
                                label="비밀번호"
                                rules={[{ required: true, message: '비밀번호를 입력해주세요.' }]}
                            >
                                <Input.Password placeholder="비밀번호" />
                            </Form.Item>
                            <Form.Item
                                name="confirmPassword"
                                label="비밀번호 확인"
                                dependencies={['password']}
                                rules={[
                                    { required: true, message: '비밀번호를 한 번 더 입력해주세요.' },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (!value || getFieldValue('password') === value) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error('비밀번호가 일치하지 않습니다.'));
                                        },
                                    }),
                                ]}
                            >
                                <Input.Password placeholder="비밀번호 확인" />
                            </Form.Item>
                        </>
                    )}

                    <Form.Item
                        name="name"
                        label="이름"
                        rules={[{ required: true, message: '이름을 입력해주세요.' }]}
                    >
                        <Input placeholder="관리자 이름" />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label="이메일"
                        rules={[
                            { required: true, message: '이메일을 입력해주세요.' },
                            { type: 'email', message: '올바른 이메일 형식이 아닙니다.' }
                        ]}
                    >
                        <Input placeholder="이메일" />
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
                    >
                        {({ getFieldValue }) => {
                            const type = getFieldValue('type');
                            if (type === 'ADMIN') {
                                return (
                                    <Form.Item
                                        name="siteCd"
                                        label="상점 선택"
                                        rules={[{ required: true, message: '상점을 선택해주세요.' }]}
                                    >
                                        <Select placeholder="상점 선택">
                                            {shops.map((shop) => (
                                                <Option key={shop.siteCd} value={shop.siteCd}>
                                                    {shop.shopName} ({shop.siteCd})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                );
                            } else if (type === 'SCM') {
                                return (
                                    <>
                                        <Divider plain>SCM 상세 정보</Divider>
                                        <Tabs defaultActiveKey="1" items={[
                                            {
                                                key: '1',
                                                label: '사업자 정보',
                                                children: (
                                                    <div style={{ padding: '8px 0' }}>
                                                        <Form.Item name={['scmInfo', 'scmType']} label="사업자구분" rules={[{ required: true, message: '사업자구분을 선택해주세요' }]}>
                                                            <Radio.Group>
                                                                <Radio value="CORP">법인</Radio>
                                                                <Radio value="INDIV">개인</Radio>
                                                            </Radio.Group>
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'supplierName']} label="공급사명" rules={[{ required: true, message: '공급사명을 입력해주세요' }]}>
                                                            <Input placeholder="공급사명" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmCeo']} label="대표자명" rules={[{ required: true, message: '대표자명을 입력해주세요' }]}>
                                                            <Input placeholder="대표자명" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmCorp']} label="법인명(상호)" rules={[{ required: true, message: '법인명(상호)을 입력해주세요' }]}>
                                                            <Input placeholder="법인명(상호)" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmBsn']} label="사업자등록번호" rules={[{ required: true, message: '사업자등록번호를 입력해주세요' }]}>
                                                            <Input placeholder="사업자등록번호" />
                                                        </Form.Item>
                                                        <Form.Item label="사업자등록증">
                                                            <Space orientation="vertical" style={{ width: '100%' }}>
                                                                {form.getFieldValue(['scmInfo', 'businessLicenseUrl']) && (
                                                                    <div style={{ marginBottom: 8 }}>
                                                                        <Image width={100} src={form.getFieldValue(['scmInfo', 'businessLicenseUrl'])} alt="Business License" />
                                                                    </div>
                                                                )}
                                                                <Form.Item name="businessLicense" valuePropName="fileList" getValueFromEvent={(e: any) => Array.isArray(e) ? e : e?.fileList} noStyle>
                                                                    <Upload beforeUpload={() => false} maxCount={1}>
                                                                        <Button icon={<UploadOutlined />}>파일 첨부</Button>
                                                                    </Upload>
                                                                </Form.Item>
                                                            </Space>
                                                        </Form.Item>
                                                        <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                                            <Form.Item name={['scmInfo', 'scmZipcode']} label="우편번호" rules={[{ required: true, message: '주소를 검색해주세요' }]}>
                                                                <Input readOnly placeholder="우편번호" />
                                                            </Form.Item>
                                                            <Button onClick={() => openPostcode('scm')}>주소 검색</Button>
                                                        </Space>
                                                        <Form.Item name={['scmInfo', 'scmAddr1']} label="주소">
                                                            <Input readOnly placeholder="기본 주소" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmAddr2']} label="상세 주소">
                                                            <Input placeholder="상세 주소" />
                                                        </Form.Item>
                                                    </div>
                                                )
                                            },
                                            {
                                                key: '2',
                                                label: '담당자/정산',
                                                children: (
                                                    <div style={{ padding: '8px 0' }}>
                                                        <Divider titlePlacement="left" plain>담당자 정보</Divider>
                                                        <Form.Item name={['scmInfo', 'scmDamName']} label="담당자명">
                                                            <Input placeholder="담당자명" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmDamPhone']} label="담당자 연락처">
                                                            <Input placeholder="담당자 연락처" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmDamEmail']} label="담당자 이메일">
                                                            <Input placeholder="담당자 이메일" />
                                                        </Form.Item>

                                                        <Divider titlePlacement="left" plain>정산 계좌 정보</Divider>
                                                        <Form.Item name={['scmInfo', 'scmBankName']} label="은행명" rules={[{ required: true, message: '은행명을 입력해주세요' }]}>
                                                            <Input placeholder="은행명" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmBankAccountNum']} label="계좌번호" rules={[{ required: true, message: '계좌번호를 입력해주세요' }]}>
                                                            <Input placeholder="계좌번호" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'scmBankAccountName']} label="예금주" rules={[{ required: true, message: '예금주를 입력해주세요' }]}>
                                                            <Input placeholder="예금주" />
                                                        </Form.Item>
                                                    </div>
                                                )
                                            },
                                            {
                                                key: '3',
                                                label: '배송/반품',
                                                children: (
                                                    <div style={{ padding: '8px 0' }}>
                                                        <Divider titlePlacement="left" plain>배송지 정보</Divider>
                                                        <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                                            <Form.Item name={['scmInfo', 'shippingZipcode']} label="우편번호">
                                                                <Input readOnly placeholder="우편번호" />
                                                            </Form.Item>
                                                            <Button onClick={() => openPostcode('shipping')}>주소 검색</Button>
                                                        </Space>
                                                        <Form.Item name={['scmInfo', 'shippingAddr1']} label="주소">
                                                            <Input readOnly placeholder="기본 주소" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'shippingAddr2']} label="상세 주소">
                                                            <Input placeholder="상세 주소" />
                                                        </Form.Item>

                                                        <Divider titlePlacement="left" plain>반품지 정보</Divider>
                                                        <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                                            <Form.Item name={['scmInfo', 'returnZipcode']} label="우편번호">
                                                                <Input readOnly placeholder="우편번호" />
                                                            </Form.Item>
                                                            <Button onClick={() => openPostcode('return')}>주소 검색</Button>
                                                        </Space>
                                                        <Form.Item name={['scmInfo', 'returnAddr1']} label="주소">
                                                            <Input readOnly placeholder="기본 주소" />
                                                        </Form.Item>
                                                        <Form.Item name={['scmInfo', 'returnAddr2']} label="상세 주소">
                                                            <Input placeholder="상세 주소" />
                                                        </Form.Item>
                                                    </div>
                                                )
                                            }
                                        ]} />
                                    </>
                                );
                            }
                            return null;
                        }}
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="설명"
                    >
                        <Input.TextArea rows={3} placeholder="설명 (선택사항)" />
                    </Form.Item>

                    <Form.Item>
                        <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button onClick={() => setIsModalVisible(false)}>취소</Button>
                            <Button type="primary" htmlType="submit">
                                {isEditMode ? '수정' : '등록'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal title="주소 검색" open={isPostcodeOpen} onCancel={() => setIsPostcodeOpen(false)} footer={null} destroyOnHidden>
                <DaumPostcode onComplete={handleComplete} />
            </Modal>
        </Card>
    );
};

export default ManagerListPage;
