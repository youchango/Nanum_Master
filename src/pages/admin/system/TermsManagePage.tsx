import React, { useState, useEffect } from 'react';
import { Card, Button, message, Select, Form, Spin } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { saveBasic, getBasic, type BasicDTO } from '../../../services/adminService';

import TextEditor from '../../../components/common/TextEditor';

const { Option } = Select;

// 약관 종류 (하드코딩)
const termsTypes = [
    { codeId: 'TERMS_USE', codeName: '이용약관' },
    { codeId: 'PRIVACY_POLICY', codeName: '개인정보처리방침' },
    { codeId: 'MARKETING', codeName: '마케팅활용동의' }
];

const TermsManagePage: React.FC = () => {
    const queryClient = useQueryClient();
    // 1. 초기 로드 시 첫 번째 약관 자동 선택
    const [selectedType, setSelectedType] = useState<string>(termsTypes[0].codeId);
    const [form] = Form.useForm();

    // 2. 선택된 약관 내용 조회
    const { data: termsData, isLoading: isContentLoading } = useQuery({
        queryKey: ['basicTerms', selectedType],
        queryFn: () => getBasic(selectedType),
        enabled: !!selectedType,
        select: (res) => res.data.data
    });

    // 3. 데이터 로드 시 폼 업데이트
    useEffect(() => {
        if (termsData) {
            form.setFieldsValue({
                content: termsData.content
            });
        } else {
            // 데이터가 없거나 새로운 경우
            form.setFieldsValue({
                content: ''
            });
        }
    }, [termsData, selectedType, form]);

    // 4. 저장 Mutation
    const mutation = useMutation({
        mutationFn: (data: BasicDTO) => saveBasic(data),
        onSuccess: () => {
            message.success('저장되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['basicTerms', selectedType] });
        },
        onError: () => {
            message.error('저장 실패');
        }
    });

    const handleSave = (values: { content: string }) => {
        if (!selectedType) {
            message.warning('약관 종류를 선택해주세요.');
            return;
        }

        const payload: BasicDTO = {
            type: selectedType,
            content: values.content
        };
        mutation.mutate(payload);
    };

    const handleTypeChange = (val: string) => {
        setSelectedType(val);
    };

    return (
        <Card title="약관 관리">
            <div style={{ marginBottom: 16 }}>
                <span style={{ marginRight: 8 }}>약관 종류:</span>
                <Select 
                    style={{ width: 200 }} 
                    placeholder="선택하세요" 
                    value={selectedType}
                    onChange={handleTypeChange}
                >
                    {termsTypes.map((code) => (
                        <Option key={code.codeId} value={code.codeId}>
                            {code.codeName}
                        </Option>
                    ))}
                </Select>
            </div>

            {selectedType && (
                <Spin spinning={isContentLoading}>
                    <Form form={form} layout="vertical" onFinish={handleSave}>
                        <Form.Item 
                            name="content" 
                            label="약관 내용" 
                            rules={[{ required: true, message: '내용을 입력하세요.' }]}
                            trigger="onChange" 
                            validateTrigger="onBlur"
                        >
                            <TextEditor 
                                value="" 
                                onChange={() => {}} 
                                placeholder="약관 내용을 입력하세요..." 
                            />
                        </Form.Item>
                        
                        <div style={{ textAlign: 'right' }}>
                            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
                                저장
                            </Button>
                        </div>
                    </Form>
                </Spin>
            )}

            {!selectedType && (
                <div style={{ textAlign: 'center', padding: '50px', color: '#888' }}>
                    약관 종류를 선택하면 내용을 수정할 수 있습니다.
                </div>
            )}
        </Card>
    );
};

export default TermsManagePage;
