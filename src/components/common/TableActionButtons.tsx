import React from 'react';
import { Button, Popconfirm, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';

interface TableActionButtonsProps {
    onEdit?: () => void;
    onDelete?: () => void;
    deleteTitle?: string;
    deleteDescription?: string;
    deleteDisabled?: boolean;
}

const TableActionButtons: React.FC<TableActionButtonsProps> = ({ 
    onEdit, 
    onDelete, 
    deleteTitle = "삭제", 
    deleteDescription = "정말 삭제하시겠습니까?",
    deleteDisabled = false
}) => {
    return (
        <Space size="small">
            {onEdit && (
                <Button 
                    icon={<EditOutlined />} 
                    size="small" 
                    onClick={onEdit}
                >
                    수정
                </Button>
            )}
            {onDelete && (
                <Popconfirm
                    title={deleteTitle}
                    description={deleteDescription}
                    onConfirm={onDelete}
                    okText="예"
                    cancelText="아니오"
                    disabled={deleteDisabled}
                >
                    <Button 
                        danger 
                        size="small" 
                        icon={<DeleteOutlined />} 
                        disabled={deleteDisabled}
                    >
                        삭제
                    </Button>
                </Popconfirm>
            )}
        </Space>
    );
};

export default TableActionButtons;
