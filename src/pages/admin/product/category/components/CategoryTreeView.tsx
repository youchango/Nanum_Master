import React, { useMemo } from 'react';
import { Tree, Space, Typography, Avatar } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import type { ProductCategory } from '@/services/admin/product/categoryService';
import StatusSwitch from '@/components/common/StatusSwitch';
import ActionButtons from '@/components/common/ActionButtons';

interface CategoryTreeViewProps {
    categories: ProductCategory[];
    onAddChild: (parent: ProductCategory) => void;
    onEdit: (category: ProductCategory) => void;
    onDelete: (id: number) => void;
    onToggleUse: (category: ProductCategory) => void;
}

const CategoryTreeView: React.FC<CategoryTreeViewProps> = ({
    categories,
    onAddChild,
    onEdit,
    onDelete,
    onToggleUse,
}) => {
    // Tree Data 변환
    const treeData = useMemo(() => {
        const convertToDataNode = (list: ProductCategory[]): DataNode[] => {
            return list.map((item) => ({
                key: item.categoryId,
                title: item.categoryName, // titleRender에서 커스텀 렌더링
                children: item.children ? convertToDataNode(item.children) : [],
                data: item, // 원본 데이터 보관
            }));
        };
        return convertToDataNode(categories);
    }, [categories]);

    // 노드 렌더링 (버튼 포함)
    const titleRender = (nodeData: any) => {
        const category = nodeData.data as ProductCategory;
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingRight: 20 }}>
                <Space>
                    {category.imageUrl && (
                        <Avatar src={category.imageUrl} shape="square" size="small" />
                    )}
                    <Typography.Text strong={category.depth === 1} style={{ fontSize: '15px' }}>
                        {category.categoryName} <span style={{ color: '#999', fontSize: '12px' }}>(No.{category.displayOrder})</span>
                    </Typography.Text>
                </Space>

                <Space className="group-actions" onClick={(e) => e.stopPropagation()}>
                    <StatusSwitch
                        size="small"
                        checked={category.useYn === 'Y'}
                        onChange={() => onToggleUse(category)}
                    />
                    <ActionButtons
                        onAdd={() => onAddChild(category)}
                        onEdit={() => onEdit(category)}
                        onDelete={() => onDelete(category.categoryId)}
                        deleteMessage="정말 삭제하시겠습니까? 하위 카테고리가 있으면 삭제할 수 없습니다."
                    />
                </Space>
            </div>
        );
    };

    return (
        <Tree
            treeData={treeData}
            titleRender={titleRender}
            defaultExpandAll
            blockNode
            showLine={{ showLeafIcon: false }}
            switcherIcon={<DownOutlined />}
            style={{
                padding: '10px',
                backgroundColor: '#fff',
                borderRadius: '8px',
                border: '1px solid #f0f0f0'
            }}
        />
    );
};

export default CategoryTreeView;
