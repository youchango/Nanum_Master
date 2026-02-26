import React, { useMemo } from 'react';
import { Form, Input, InputNumber } from 'antd';
import type { ProductCategory } from '../../../../../services/admin/product/categoryService';
import CommonModalForm from '../../../../../components/common/CommonModalForm';
import StatusSwitch from '../../../../../components/common/StatusSwitch';

interface CategoryFormModalProps {
    visible: boolean;
    onCancel: () => void;
    onOk: (values: Partial<ProductCategory>) => void;
    loading: boolean;
    initialValues?: Partial<ProductCategory>;
    parentCategory?: ProductCategory | null;
}

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
    visible,
    onCancel,
    onOk,
    loading,
    initialValues,
    parentCategory,
}) => {
    // 폼 초기값 설정 (useYn: 'Y' -> true 변환)
    const normalizedInitialValues = useMemo(() => {
        if (initialValues) {
            return {
                ...initialValues,
                useYn: initialValues.useYn === 'Y',
            };
        }
        return {
            useYn: true,
            displayOrder: 1,
        };
    }, [initialValues]);

    // 폼 제출 핸들러 (true -> 'Y' 변환)
    const handleSubmit = (values: any) => {
        onOk({
            ...values,
            parentId: parentCategory?.categoryId || initialValues?.parentId || null,
            useYn: values.useYn ? 'Y' : 'N',
        });
    };

    const isEdit = !!initialValues?.categoryId;

    return (
        <CommonModalForm
            open={visible}
            title={isEdit ? '카테고리 수정' : '카테고리 등록'}
            onCancel={onCancel}
            onOk={handleSubmit}
            confirmLoading={loading}
            initialValues={normalizedInitialValues}
        >
            {/* 상위 카테고리 표시 (읽기 전용) */}
            {(parentCategory || initialValues?.parentId) && (
                <Form.Item label="상위 카테고리">
                    <Input disabled value={parentCategory?.categoryName || `상위 카테고리 (ID: ${initialValues?.parentId})`} />
                </Form.Item>
            )}

            <Form.Item
                name="categoryName"
                label="카테고리명"
                rules={[{ required: true, message: '카테고리명을 입력해주세요.' }]}
            >
                <Input placeholder="카테고리명 입력" />
            </Form.Item>

            <Form.Item
                name="displayOrder"
                label="노출 순서"
                rules={[{ required: true, message: '노출 순서를 입력해주세요.' }]}
            >
                <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
                name="useYn"
                label="사용 여부"
                valuePropName="checked"
            >
                <StatusSwitch checked={false} onChange={() => { }} />
            </Form.Item>
        </CommonModalForm>
    );
};

export default CategoryFormModal;
