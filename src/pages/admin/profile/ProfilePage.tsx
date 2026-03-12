import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Card, Space, Divider, Typography, Tabs, Radio, message } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';
import { managerService } from '@/services/admin/member/managerService';
import { useAuthStore } from '@/store/useAuthStore';
import DaumPostcode from 'react-daum-postcode';
import { Modal } from 'antd';

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
    const [form] = Form.useForm();
    const { member } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const [postcodeTarget, setPostcodeTarget] = useState<'scm' | 'shipping' | 'return'>('scm');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await managerService.getMyProfile();
            const data = res.data;
            form.setFieldsValue({
                id: data.id,
                name: data.name,
                email: data.email,
                description: data.description,
                type: data.type,
                siteCd: data.siteCd,
                scmInfo: data.scmInfo || {}
            });
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            message.error('내 정보를 불러오는데 실패했습니다.');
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

        if (postcodeTarget === 'scm') {
            form.setFieldsValue({ scmInfo: { ...form.getFieldValue('scmInfo'), scmZipcode: data.zonecode, scmAddr1: fullAddress } });
        } else if (postcodeTarget === 'shipping') {
            form.setFieldsValue({ scmInfo: { ...form.getFieldValue('scmInfo'), shippingZipcode: data.zonecode, shippingAddr1: fullAddress } });
        } else if (postcodeTarget === 'return') {
            form.setFieldsValue({ scmInfo: { ...form.getFieldValue('scmInfo'), returnZipcode: data.zonecode, returnAddr1: fullAddress } });
        }
        setIsPostcodeOpen(false);
    };

    const openPostcode = (target: 'scm' | 'shipping' | 'return') => {
        setPostcodeTarget(target);
        setIsPostcodeOpen(true);
    };

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            await managerService.updateMyProfile(values);
            message.success('내 정보가 성공적으로 수정되었습니다.');
            // 비밀번호를 변경했을 수도 있으므로 필요 시 로그아웃 처리하거나 새 데이터를 다시 불러옴
            fetchProfile();
            form.setFieldsValue({ password: '', confirmPassword: '' }); // 비밀번호 필드 초기화
        } catch (error) {
            console.error('Update failed:', error);
            message.error('정보 수정 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <Title level={2}>내 정보 관리</Title>
            <Divider />
            
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
            >
                <Card title="기본 정보" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="id" label="아이디">
                            <Input prefix={<UserOutlined />} disabled />
                        </Form.Item>
                        <Form.Item name="name" label="이름" rules={[{ required: true, message: '이름을 입력해주세요.' }]}>
                            <Input placeholder="이름" />
                        </Form.Item>
                        <Form.Item name="email" label="이메일" rules={[{ required: true, type: 'email', message: '올바른 이메일 형식을 입력해주세요.' }]}>
                            <Input prefix={<MailOutlined />} placeholder="이메일" />
                        </Form.Item>
                        <Form.Item name="type" label="관리자 유형">
                            <Input disabled />
                        </Form.Item>
                    </div>
                </Card>

                <Card title="비밀번호 변경" style={{ marginBottom: 24 }}>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                        비밀번호를 변경할 경우에만 입력해주세요. 입력하지 않으면 기존 비밀번호가 유지됩니다.
                    </Text>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="password" label="새 비밀번호">
                            <Input.Password prefix={<LockOutlined />} placeholder="새 비밀번호" />
                        </Form.Item>
                        <Form.Item
                            name="confirmPassword"
                            label="새 비밀번호 확인"
                            dependencies={['password']}
                            rules={[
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
                            <Input.Password prefix={<LockOutlined />} placeholder="새 비밀번호 확인" />
                        </Form.Item>
                    </div>
                </Card>

                {member?.role === 'ROLE_SCM' && (
                    <Card title="공급사(SCM) 상세 정보" style={{ marginBottom: 24 }}>
                        <Tabs defaultActiveKey="1" items={[
                            {
                                key: '1',
                                label: '사업자 정보',
                                children: (
                                    <div style={{ padding: '16px 0' }}>
                                        <Form.Item name={['scmInfo', 'scmType']} label="사업자구분" rules={[{ required: true, message: '사업자구분을 선택해주세요' }]}>
                                            <Radio.Group>
                                                <Radio value="CORP">법인</Radio>
                                                <Radio value="INDIV">개인</Radio>
                                            </Radio.Group>
                                        </Form.Item>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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
                                        </div>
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
                                    <div style={{ padding: '16px 0' }}>
                                        <Divider titlePlacement="left" plain>담당자 정보</Divider>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                                            <Form.Item name={['scmInfo', 'scmDamName']} label="담당자명">
                                                <Input placeholder="담당자명" />
                                            </Form.Item>
                                            <Form.Item name={['scmInfo', 'scmDamPhone']} label="담당자 연락처">
                                                <Input placeholder="담당자 연락처" />
                                            </Form.Item>
                                            <Form.Item name={['scmInfo', 'scmDamEmail']} label="담당자 이메일">
                                                <Input placeholder="담당자 이메일" />
                                            </Form.Item>
                                        </div>

                                        <Divider titlePlacement="left" plain>정산 계좌 정보</Divider>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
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
                                    </div>
                                )
                            },
                            {
                                key: '3',
                                label: '배송/반품',
                                children: (
                                    <div style={{ padding: '16px 0' }}>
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
                    </Card>
                )}

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
                    <Button type="primary" htmlType="submit" size="large" loading={loading} style={{ width: 200 }}>
                        저장하기
                    </Button>
                </div>
            </Form>

            <Modal title="주소 검색" open={isPostcodeOpen} onCancel={() => setIsPostcodeOpen(false)} footer={null} destroyOnHidden>
                <DaumPostcode onComplete={handleComplete} />
            </Modal>
        </div>
    );
};

export default ProfilePage;
