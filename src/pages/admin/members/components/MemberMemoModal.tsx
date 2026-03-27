import React, { useEffect } from 'react';
import { Modal, Form, Input, App } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { memberService } from '@/services/admin/member/memberService';

interface MemberMemoModalProps {
    open: boolean;
    onCancel: () => void;
    memberCode: string | null;
    initialMemo?: string;
}

const MemberMemoModal: React.FC<MemberMemoModalProps> = ({
    open,
    onCancel,
    memberCode,
    initialMemo,
}) => {
    const [form] = Form.useForm();
    const { message } = App.useApp();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (open) {
            form.setFieldsValue({ memo: initialMemo });
        }
    }, [open, initialMemo, form]);

    const updateMemoMutation = useMutation({
        mutationFn: (memo: string) => {
            if (!memberCode) throw new Error('회원 코드가 없습니다.');
            return memberService.updateMemo(memberCode, memo);
        },
        onSuccess: () => {
            message.success('메모가 수정되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['memberList'] });
            onCancel();
        },
        onError: (err: any) => {
            message.error(err.response?.data?.message || '메모 수정 중 오류가 발생했습니다.');
        },
    });

    const handleOk = () => {
        form.validateFields().then((values) => {
            updateMemoMutation.mutate(values.memo);
        });
    };

    return (
        <Modal
            title="회원 메모"
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            okText="수정"
            cancelText="닫기"
            confirmLoading={updateMemoMutation.isPending}
            destroyOnHidden
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="memo"
                    label="메모"
                    rules={[{ max: 2000, message: '최대 2000자까지 입력 가능합니다.' }]}
                >
                    <Input.TextArea
                        rows={6}
                        placeholder="회원 메모를 입력하세요."
                        showCount
                        maxLength={2000}
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default MemberMemoModal;
