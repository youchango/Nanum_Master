import React, { useEffect } from 'react';
import { Modal, Form, type FormInstance } from 'antd';

export interface CommonModalFormProps {
    open: boolean;
    title: string;
    onCancel: () => void;
    onOk: (values: any) => void;
    confirmLoading?: boolean;
    initialValues?: any;
    children: React.ReactNode;
    width?: number | string;
    form?: FormInstance; // 외부에서 form 제어가 필요할 경우 전달
    layout?: 'horizontal' | 'vertical' | 'inline';
}

const CommonModalForm: React.FC<CommonModalFormProps> = ({
    open,
    title,
    onCancel,
    onOk,
    confirmLoading = false,
    initialValues,
    children,
    width = 520,
    form: externalForm,
    layout = 'vertical'
}) => {
    const [internalForm] = Form.useForm();
    const form = externalForm || internalForm;

    useEffect(() => {
        if (open) {
            form.resetFields();
            if (initialValues) {
                form.setFieldsValue(initialValues);
            }
        }
    }, [open, initialValues, form]);

    const handleOk = () => {
        form.validateFields()
            .then((values) => {
                onOk(values);
            })
            .catch((info) => {
                console.log('Validate Failed:', info);
            });
    };

    return (
        <Modal
            title={title}
            open={open}
            onCancel={onCancel}
            onOk={handleOk}
            confirmLoading={confirmLoading}
            destroyOnHidden
            width={width}
            forceRender // 폼 필드 초기화 이슈 방지
        >
            <Form
                form={form}
                layout={layout}
                preserve={false}
            >
                {children}
            </Form>
        </Modal>
    );
};

export default CommonModalForm;
