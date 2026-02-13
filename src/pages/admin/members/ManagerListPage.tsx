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
import { managerService } from '../../../services/admin/member/managerService';
import type { Manager, CreateManagerRequest } from '../../../services/admin/member/managerService';
import { shopService } from '../../../services/admin/shop/shopService';
import { useAuthStore } from '../../../store/useAuthStore';

const { Title } = Typography;
const { Option } = Select;

const ManagerListPage: React.FC = () => {
    const [managers, setManagers] = useState<Manager[]>([]);
    const [shops, setShops] = useState<any[]>([]); // Using any for simplicity as ShopDTO structure might vary
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const { member } = useAuthStore();

    // Filter state
    const [applyYnFilter, setApplyYnFilter] = useState<string>('');

    useEffect(() => {
        fetchManagers();
        fetchShops();
    }, [applyYnFilter]);

    const fetchManagers = async () => {
        setLoading(true);
        try {
            const data = await managerService.getManagers(applyYnFilter);
            setManagers(data);
        } catch (error) {
            console.error('Failed to fetch managers', error);
            message.error('관리자 목록을 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const fetchShops = async () => {
        try {
            const response = await shopService.getList();
            setShops(response.data);
        } catch (error) {
            console.error('Failed to fetch shops', error);
            // Optional: message.error if needed, but maybe not critical for initial load if filtering isn't used immediately
        }
    };

    const handleCreate = async (values: CreateManagerRequest) => {
        try {
            await managerService.createManager(values);
            message.success('관리자가 생성되었습니다. (승인 대기 상태)');
            setIsModalVisible(false);
            form.resetFields();
            fetchManagers();
        } catch (error: any) {
            console.error("Create Manager Error", error);
            message.error(error.response?.data?.message || '관리자 생성에 실패했습니다.');
        }
    };

    const handleApprove = async (seq: number) => {
        try {
            await managerService.approveManager(seq);
            message.success('관리자가 승인되었습니다.');
            fetchManagers();
        } catch (error) {
            console.error('Approve Error', error);
            message.error('승인 처리에 실패했습니다.');
        }
    };

    const columns = [
        {
            title: '코드',
            dataIndex: 'id', // Using ID as code for display or actual code if available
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
            title: '최근 로그인',
            dataIndex: 'lastLoginDate',
            key: 'lastLoginDate',
            render: (date: string) => date ? new Date(date).toLocaleString() : '-',
        },
        {
            title: '관리',
            key: 'action',
            render: (_: any, record: Manager) => (
                <Space size="middle">
                    {member?.role === 'ROLE_MASTER' && record.applyYn === 'N' && (
                        <Button
                            type="primary"
                            size="small"
                            icon={<CheckOutlined />}
                            onClick={() => handleApprove(record.seq)}
                        >
                            승인
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={2} style={{ margin: 0 }}>관리자 관리</Title>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                        관리자 등록
                    </Button>
                </div>

                <Card>
                    <Space style={{ marginBottom: 16 }}>
                        <Select
                            defaultValue=""
                            style={{ width: 120 }}
                            onChange={(value) => setApplyYnFilter(value)}
                        >
                            <Option value="">전체 상태</Option>
                            <Option value="Y">승인 완료</Option>
                            <Option value="N">승인 대기</Option>
                        </Select>
                        <Button icon={<SearchOutlined />} onClick={() => fetchManagers()}>조회</Button>
                    </Space>

                    <Table
                        columns={columns}
                        dataSource={managers}
                        rowKey="seq"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                    />
                </Card>
            </Space>

            <Modal
                title="관리자 등록"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={600}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreate}
                >
                    <Form.Item
                        name="id"
                        label="아이디"
                        rules={[{ required: true, message: '아이디를 입력해주세요.' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="아이디" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label="비밀번호"
                        rules={[{ required: true, message: '비밀번호를 입력해주세요.' }]}
                    >
                        <Input.Password placeholder="비밀번호" />
                    </Form.Item>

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
