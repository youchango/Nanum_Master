import React, { useState } from 'react';
import { Card, Button, App, Empty, Typography, Row, Col } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleUseYn,
    type ProductCategory,
} from '../../../../services/admin/product/categoryService';
import CategoryTreeView from '@/pages/admin/product/category/components/CategoryTreeView';
import CategoryFormModal from '@/pages/admin/product/category/components/CategoryFormModal';

const { Title } = Typography;

const CategoryManagement: React.FC = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [currentCategory, setCurrentCategory] = useState<Partial<ProductCategory> | undefined>(undefined);
    const [parentCategory, setParentCategory] = useState<ProductCategory | null>(null);

    // 1. 데이터 조회
    const { data: categories = [], isLoading, isError, refetch } = useQuery<ProductCategory[]>({
        queryKey: ['productCategories'],
        queryFn: getCategoryTree,
    });

    // 2. Mutations
    const createMutation = useMutation({
        mutationFn: createCategory,
        onSuccess: () => {
            message.success('카테고리가 생성되었습니다.');
            setIsModalVisible(false);
            queryClient.invalidateQueries({ queryKey: ['productCategories'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || '카테고리 생성 실패');
        }
    });

    const updateMutation = useMutation({
        mutationFn: (vars: { id: number; data: Partial<ProductCategory> }) =>
            updateCategory(vars.id, vars.data),
        onSuccess: () => {
            message.success('카테고리가 수정되었습니다.');
            setIsModalVisible(false);
            queryClient.invalidateQueries({ queryKey: ['productCategories'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || '카테고리 수정 실패');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: deleteCategory,
        onSuccess: () => {
            message.success('카테고리가 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['productCategories'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || '카테고리 삭제 실패');
        },
    });

    const toggleMutation = useMutation({
        mutationFn: (vars: { id: number; useYn: 'Y' | 'N' }) =>
            toggleUseYn(vars.id, vars.useYn),
        onSuccess: () => {
            message.success('상태가 변경되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['productCategories'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || '상태 변경 실패');
        }
    });

    // 3. Handlers
    const handleOpenCreateRoot = () => {
        setCurrentCategory(undefined);
        setParentCategory(null);
        setIsModalVisible(true);
    };

    const handleOpenCreateChild = (parent: ProductCategory) => {
        setCurrentCategory({ parentId: parent.categoryId });
        setParentCategory(parent);
        setIsModalVisible(true);
    };

    const handleOpenEdit = (category: ProductCategory) => {
        setCurrentCategory(category);
        setParentCategory(null);
        setIsModalVisible(true);
    };

    const handleModalOk = (values: Partial<ProductCategory>) => {
        if (currentCategory?.categoryId) {
            updateMutation.mutate({ id: currentCategory.categoryId, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    const handleDelete = (id: number) => {
        deleteMutation.mutate(id);
    };

    const handleToggleUse = (category: ProductCategory) => {
        const newUseYn = category.useYn === 'Y' ? 'N' : 'Y';
        toggleMutation.mutate({ id: category.categoryId, useYn: newUseYn });
    };

    return (
        <div style={{ padding: '24px' }}>
            <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>상품 카테고리 관리</Title>
                </Col>
                <Col>
                    <Button icon={<ReloadOutlined />} onClick={() => refetch()} style={{ marginRight: 8 }}>
                        새로고침
                    </Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreateRoot}>
                        1차 카테고리 등록
                    </Button>
                </Col>
            </Row>

            <Card loading={isLoading}>
                {isError ? (
                    <Empty description="데이터를 불러오는데 실패했습니다." />
                ) : categories.length > 0 ? (
                    <CategoryTreeView
                        categories={categories}
                        onAddChild={handleOpenCreateChild}
                        onEdit={handleOpenEdit}
                        onDelete={handleDelete}
                        onToggleUse={handleToggleUse}
                    />
                ) : (
                    <Empty description="등록된 카테고리가 없습니다." />
                )}
            </Card>

            <CategoryFormModal
                visible={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                onOk={handleModalOk}
                loading={createMutation.isPending || updateMutation.isPending}
                initialValues={currentCategory}
                parentCategory={parentCategory}
            />
        </div>
    );
};

export default CategoryManagement;
