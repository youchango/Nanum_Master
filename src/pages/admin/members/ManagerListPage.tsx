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
    message,
    Card,
    Typography,
} from 'antd';
import {
    PlusOutlined,
    CheckOutlined,
    UserOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import { managerService } from '@/services/admin/member/managerService';
import type { Manager, CreateManagerRequest } from '@/services/admin/member/managerService';
import { shopService } from '@/services/admin/shop/shopService';
import { useAuthStore } from '@/store/useAuthStore';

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
    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const { member } = useAuthStore();

    // Table Pagination state
    const [currentPage, setCurrentPage] = useState(1);

    // Filter state
    const [applyYnFilter, setApplyYnFilter] = useState<string>('');
    const [useYnFilter, setUseYnFilter] = useState<string>('');
    const [mbTypeFilter, setMbTypeFilter] = useState<string>('');

    useEffect(() => {
        fetchManagers(currentPage);
        fetchShops();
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
            // Optional: message.error if needed, but maybe not critical for initial load if filtering isn't used immediately
        }
    };

    const handleCreateOrUpdate = async (values: CreateManagerRequest) => {
        try {
            if (isEditMode && currentEditCode !== null) {
                // 수정
                await managerService.updateManager(currentEditCode, values);
                messageApi.success('관리자 정보가 수정되었습니다.');
            } else {
                // 신규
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

    const openCreateModal = () => {
        setIsEditMode(false);
        setCurrentEditCode(null);
        form.resetFields();
        // default value 설정용
        form.setFieldsValue({ type: 'ADMIN' });
        setIsModalVisible(true);
    };

    const openEditModal = (record: Manager) => {
        setIsEditMode(true);
        setCurrentEditCode(record.managerCode!);
        form.setFieldsValue({
            id: record.id,
            name: record.name,
            email: record.email,
            type: record.type,
            siteCd: record.siteCd,
            // description 등은 목록에 없으면 별도로 fetch 필요 (현 스펙엔 목록 API가 description 줌/안줌 여부 따라 다름)
        });
        setIsModalVisible(true);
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
        <div style={{ padding: 24 }}>
            {contextHolder}
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={2} style={{ margin: 0 }}>관리자 관리</Title>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
                        관리자 등록
                    </Button>
                </div>

                <Card>
                    <Space style={{ marginBottom: 16 }}>
                        <Select
                            defaultValue=""
                            style={{ width: 140 }}
                            onChange={(value) => setMbTypeFilter(value)}
                        >
                            <Option value="">구분 전체</Option>
                            <Option value="MASTER">시스템 관리자</Option>
                            <Option value="ADMIN">쇼핑몰 관리자</Option>
                            <Option value="SCM">SCM 관리자</Option>
                        </Select>
                        <Select
                            defaultValue=""
                            style={{ width: 120 }}
                            onChange={(value) => setApplyYnFilter(value)}
                        >
                            <Option value="">승인 전체</Option>
                            <Option value="Y">승인 완료</Option>
                            <Option value="N">승인 대기</Option>
                        </Select>
                        <Select
                            defaultValue=""
                            style={{ width: 120 }}
                            onChange={(value) => setUseYnFilter(value)}
                        >
                            <Option value="">사용 전체</Option>
                            <Option value="Y">정상</Option>
                            <Option value="N">삭제됨</Option>
                        </Select>
                        <Button icon={<SearchOutlined />} onClick={() => { setCurrentPage(1); fetchManagers(1); }}>조회</Button>
                    </Space>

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
                </Card>
            </Space>

            <Modal
                title={isEditMode ? "관리자 정보 수정" : "관리자 등록"}
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={600}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreateOrUpdate}
                >
                    <Form.Item
                        name="id"
                        label="아이디"
                        rules={[{ required: true, message: '아이디를 입력해주세요.' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="아이디" disabled={isEditMode} />
                    </Form.Item>

                    {!isEditMode && (
                        <Form.Item
                            name="password"
                            label="비밀번호"
                            rules={[{ required: true, message: '비밀번호를 입력해주세요.' }]}
                        >
                            <Input.Password placeholder="비밀번호" />
                        </Form.Item>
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
                        name="type"
                        label="관리자 유형"
                        initialValue="ADMIN"
                        rules={[{ required: true, message: '유형을 선택해주세요.' }]}
                    >
                        <Select onChange={() => form.validateFields(['siteCd'])}>
                            <Option value="ADMIN">쇼핑몰 관리자 (ADMIN)</Option>
                            <Option value="SCM">공급사 (SCM)</Option>
                            <Option value="MASTER">시스템 관리자 (MASTER)</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
                    >
                        {({ getFieldValue }) =>
                            getFieldValue('type') === 'ADMIN' ? (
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
                            ) : null
                        }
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
                            <Button type="primary" htmlType="submit">등록</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ManagerListPage;
