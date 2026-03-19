import React, { useEffect } from 'react';
import { Card, Form, Input, Select, Button, Typography, App } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import TextEditor from '@/components/common/TextEditor';
import { contentService } from '@/services/admin/support/contentService';
import type { ContentDTO } from '@/services/admin/support/contentService';

const { Title } = Typography;
const { Option } = Select;

/**
 * 게시물 등록 전용 페이지 컴포넌트.
 * - 목록 페이지에서 navigate state로 siteCd, contentType을 전달받습니다.
 * - siteCd가 없으면 목록 페이지로 리다이렉트합니다.
 * - ADMIN: member.siteCd 자동 적용 (목록에서 state로 수신)
 * - MASTER/SCM: 선택된 사이트 탭의 siteCd를 state로 수신
 */
const ContentFormPage: React.FC = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const [form] = Form.useForm();

    // 목록 페이지에서 전달받은 siteCd, contentType
    const { siteCd, contentType } = (location.state as { siteCd: string; contentType: string }) || {};

    // siteCd가 없는 경우(직접 URL 접근) 목록으로 돌려보냄
    useEffect(() => {
        if (!siteCd) {
            message.warning('사이트를 먼저 선택해주세요.');
            navigate('/admin/contents/notices', { replace: true });
        }
    }, [siteCd]);

    // 초기값 설정
    useEffect(() => {
        form.setFieldsValue({
            contentType: contentType || 'NOTICE',
        });
    }, [contentType]);

    // 등록 Mutation
    const createMutation = useMutation({
        mutationFn: (data: Partial<ContentDTO>) => contentService.create(data),
        onSuccess: () => {
            message.success('게시물이 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
            navigate('/admin/contents/notices');
        },
        onError: () => message.error('게시물 등록에 실패했습니다.'),
    });

    /**
     * 폼 제출 핸들러.
     * @param values 폼 입력값 (contentType, subject, contentBody)
     */
    const handleSubmit = (values: any) => {
        const payload: Partial<ContentDTO> = {
            ...values,
            type: values.contentType,
            siteCd,
        };
        createMutation.mutate(payload);
    };

    return (
        <Card
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate(-1)}
                        type="text"
                    />
                    <Title level={2} style={{ margin: 0 }}>게시물 등록</Title>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                style={{ maxWidth: 900 }}
            >
                {/* 구분 (공지사항 / FAQ) */}
                <Form.Item
                    name="contentType"
                    label="구분"
                    rules={[{ required: true, message: '구분을 선택해주세요.' }]}
                >
                    <Select style={{ width: 180 }}>
                        <Option value="NOTICE">공지사항</Option>
                        <Option value="FAQ">FAQ</Option>
                    </Select>
                </Form.Item>

                {/* 제목 */}
                <Form.Item
                    name="subject"
                    label="제목"
                    rules={[{ required: true, message: '제목을 입력해주세요.' }]}
                >
                    <Input placeholder="제목을 입력하세요" />
                </Form.Item>

                {/* 내용 (에디터) */}
                <Form.Item
                    name="contentBody"
                    label="내용"
                    rules={[{ required: true, message: '내용을 입력해주세요.' }]}
                >
                    <TextEditor placeholder="내용을 입력하세요" />
                </Form.Item>

                {/* 버튼 영역 */}
                <Form.Item>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <Button onClick={() => navigate(-1)}>
                            취소
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={createMutation.isPending}
                        >
                            등록
                        </Button>
                    </div>
                </Form.Item>
            </Form>
        </Card>
    );
};

export default ContentFormPage;
