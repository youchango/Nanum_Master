import React, { useState } from 'react';
import { Form, Input, Button, Upload, message, Steps, Card, Space, Divider, Typography, Radio } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import DaumPostcode from 'react-daum-postcode';
import { Modal } from 'antd';
import apiClient from '@/services/apiClient';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const ScmSignupForm: React.FC = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const [postcodeTarget, setPostcodeTarget] = useState<'scm' | 'shipping' | 'return'>('scm');

    // Handle Daum Postcode
    const handleComplete = (data: any) => {
        let fullAddress = data.address;
        let extraAddress = '';

        if (data.addressType === 'R') {
            if (data.bname !== '') {
                extraAddress += data.bname;
            }
            if (data.buildingName !== '') {
                extraAddress += (extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName);
            }
            fullAddress += (extraAddress !== '' ? ` (${extraAddress})` : '');
        }

        if (postcodeTarget === 'scm') {
            form.setFieldsValue({
                scmZipcode: data.zonecode,
                scmAddr1: fullAddress
            });
        } else if (postcodeTarget === 'shipping') {
            form.setFieldsValue({
                shippingZipcode: data.zonecode,
                shippingAddr1: fullAddress
            });
        } else if (postcodeTarget === 'return') {
            form.setFieldsValue({
                returnZipcode: data.zonecode,
                returnAddr1: fullAddress
            });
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
            const formData = new FormData();

            // Append all text fields
            Object.keys(values).forEach(key => {
                if (key !== 'businessLicense' && values[key] !== undefined) {
                    formData.append(key, values[key]);
                }
            });

            // Append file
            if (values.businessLicense && values.businessLicense.length > 0) {
                formData.append('businessLicense', values.businessLicense[0].originFileObj);
            }

            await apiClient.post('/admin/auth/signup/scm', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            message.success('회원가입 신청이 완료되었습니다. 관리자 승인 후 이용 가능합니다.');
            navigate('/');
        } catch (error) {
            console.error(error);
            message.error('회원가입 신청 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        {
            title: '기본 정보',
            content: (
                <>
                    <Form.Item name="managerId" label="아이디" rules={[{ required: true, message: '아이디를 입력해주세요' }]}>
                        <Input placeholder="아이디" />
                    </Form.Item>
                    <Form.Item name="password" label="비밀번호" rules={[{ required: true, message: '비밀번호를 입력해주세요' }]}>
                        <Input.Password placeholder="비밀번호" />
                    </Form.Item>
                    <Form.Item
                        name="confirmPassword"
                        label="비밀번호 확인"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: '비밀번호를 한 번 더 입력해주세요' },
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
                    <Form.Item name="managerName" label="이름" rules={[{ required: true, message: '이름을 입력해주세요' }]}>
                        <Input placeholder="이름" />
                    </Form.Item>
                    <Form.Item name="managerEmail" label="이메일" rules={[{ required: true, type: 'email', message: '유효한 이메일을 입력해주세요' }]}>
                        <Input placeholder="이메일" />
                    </Form.Item>
                </>
            ),
        },
        {
            title: '사업자 정보',
            content: (
                <>
                    <Form.Item name="scmType" label="사업자구분" rules={[{ required: true, message: '사업자구분을 선택해주세요' }]}>
                        <Radio.Group>
                            <Radio value="CORP">법인</Radio>
                            <Radio value="INDIV">개인</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item name="supplierName" label="공급사명" rules={[{ required: true, message: '공급사명을 입력해주세요' }]}>
                        <Input placeholder="공급사명" />
                    </Form.Item>
                    <Form.Item name="scmCeo" label="대표자명" rules={[{ required: true, message: '대표자명을 입력해주세요' }]}>
                        <Input placeholder="대표자명" />
                    </Form.Item>
                    <Form.Item name="scmCorp" label="법인명(상호)" rules={[{ required: true, message: '법인명(상호)을 입력해주세요' }]}>
                        <Input placeholder="법인명(상호)" />
                    </Form.Item>
                    <Form.Item name="scmBsn" label="사업자등록번호" rules={[{ required: true, message: '사업자등록번호를 입력해주세요' }]}>
                        <Input placeholder="사업자등록번호" />
                    </Form.Item>
                    <Form.Item name="businessLicense" label="사업자등록증" valuePropName="fileList" getValueFromEvent={(e: any) => {
                        if (Array.isArray(e)) {
                            return e;
                        }
                        return e?.fileList;
                    }}>
                        <Upload beforeUpload={() => false} maxCount={1}>
                            <Button icon={<UploadOutlined />}>파일 첨부</Button>
                        </Upload>
                    </Form.Item>
                    <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Form.Item name="scmZipcode" label="우편번호" rules={[{ required: true, message: '주소를 검색해주세요' }]}>
                            <Input readOnly placeholder="우편번호" />
                        </Form.Item>
                        <Button onClick={() => openPostcode('scm')}>주소 검색</Button>
                    </Space>
                    <Form.Item name="scmAddr1" label="주소">
                        <Input readOnly placeholder="기본 주소" />
                    </Form.Item>
                    <Form.Item name="scmAddr2" label="상세 주소">
                        <Input placeholder="상세 주소" />
                    </Form.Item>
                    <Form.Item name="scmUptae" label="업태">
                        <Input placeholder="업태" />
                    </Form.Item>
                    <Form.Item name="scmUpjong" label="업종">
                        <Input placeholder="업종" />
                    </Form.Item>
                    <Form.Item name="scmPhone" label="대표 전화">
                        <Input placeholder="대표 전화" />
                    </Form.Item>
                </>
            ),
        },
        {
            title: '담당자/정산',
            content: (
                <>
                    <Divider titlePlacement="left" plain>담당자 정보</Divider>
                    <Form.Item name="scmDamName" label="담당자명">
                        <Input placeholder="담당자명" />
                    </Form.Item>
                    <Form.Item name="scmDamPhone" label="담당자 연락처">
                        <Input placeholder="담당자 연락처" />
                    </Form.Item>
                    <Form.Item name="scmDamEmail" label="담당자 이메일">
                        <Input placeholder="담당자 이메일" />
                    </Form.Item>

                    <Divider titlePlacement="left" plain>정산 계좌 정보</Divider>
                    <Form.Item name="scmBankName" label="은행명" rules={[{ required: true, message: '은행명을 입력해주세요' }]}>
                        <Input placeholder="은행명" />
                    </Form.Item>
                    <Form.Item name="scmBankAccountNum" label="계좌번호" rules={[{ required: true, message: '계좌번호를 입력해주세요' }]}>
                        <Input placeholder="계좌번호" />
                    </Form.Item>
                    <Form.Item name="scmBankAccountName" label="예금주" rules={[{ required: true, message: '예금주를 입력해주세요' }]}>
                        <Input placeholder="예금주" />
                    </Form.Item>
                </>
            )
        },
        {
            title: '배송/반품',
            content: (
                <>
                    <Divider titlePlacement="left" plain>배송지 정보</Divider>
                    <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Form.Item name="shippingZipcode" label="우편번호">
                            <Input readOnly placeholder="우편번호" />
                        </Form.Item>
                        <Button onClick={() => openPostcode('shipping')}>주소 검색</Button>
                    </Space>
                    <Form.Item name="shippingAddr1" label="주소">
                        <Input readOnly placeholder="기본 주소" />
                    </Form.Item>
                    <Form.Item name="shippingAddr2" label="상세 주소">
                        <Input placeholder="상세 주소" />
                    </Form.Item>

                    <Divider titlePlacement="left" plain>반품지 정보</Divider>
                    <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Form.Item name="returnZipcode" label="우편번호">
                            <Input readOnly placeholder="우편번호" />
                        </Form.Item>
                        <Button onClick={() => openPostcode('return')}>주소 검색</Button>
                    </Space>
                    <Form.Item name="returnAddr1" label="주소">
                        <Input readOnly placeholder="기본 주소" />
                    </Form.Item>
                    <Form.Item name="returnAddr2" label="상세 주소">
                        <Input placeholder="상세 주소" />
                    </Form.Item>
                </>
            )
        }
    ];

    const stepFields = [
        ['managerId', 'password', 'confirmPassword', 'managerName', 'managerEmail'],
        ['supplierName', 'scmType', 'scmCeo', 'scmCorp', 'scmBsn', 'scmZipcode', 'scmAddr1'],
        ['scmBankName', 'scmBankAccountNum', 'scmBankAccountName'],
        ['shippingZipcode', 'shippingAddr1', 'returnZipcode', 'returnAddr1']
    ];

    const next = async () => {
        try {
            await form.validateFields(stepFields[currentStep]);
            setCurrentStep(currentStep + 1);
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };
    const prev = () => setCurrentStep(currentStep - 1);

    return (
        <div style={{ maxWidth: 800, margin: '50px auto' }}>
            <Card title={<Title level={3}>SCM 파트너 회원가입</Title>}>
                <Steps current={currentStep} items={steps.map(item => ({ title: item.title }))} style={{ marginBottom: 24 }} />
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{ scmType: 'CORP' }}
                >
                    <div style={{ minHeight: 400 }}>
                        {steps.map((step, index) => (
                            <div key={step.title} style={{ display: currentStep === index ? 'block' : 'none' }}>
                                {step.content}
                            </div>
                        ))}
                    </div>

                    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
                        <Button onClick={() => navigate('/login')}>
                            취소
                        </Button>
                        <div>
                            {currentStep > 0 && (
                                <Button style={{ margin: '0 8px' }} onClick={() => prev()}>
                                    이전
                                </Button>
                            )}
                            {currentStep < steps.length - 1 && (
                                <Button type="primary" onClick={() => next()}>
                                    다음
                                </Button>
                            )}
                            {currentStep === steps.length - 1 && (
                                <Button type="primary" htmlType="submit" loading={loading}>
                                    가입신청
                                </Button>
                            )}
                        </div>
                    </div>
                </Form>
            </Card>

            <Modal title="주소 검색" open={isPostcodeOpen} onCancel={() => setIsPostcodeOpen(false)} footer={null} destroyOnHidden>
                <DaumPostcode onComplete={handleComplete} />
            </Modal>
        </div>
    );
};

export default ScmSignupForm;
