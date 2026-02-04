import React from 'react';
import { Button, Popconfirm, Space, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';

export interface ActionButtonProps {
    onEdit?: () => void;
    onDelete?: () => void;
    onAdd?: () => void;
    deleteMessage?: string;
    addTooltip?: string;
    editTooltip?: string;
    deleteTooltip?: string;
}

const ActionButtons: React.FC<ActionButtonProps> = ({
    onEdit,
    onDelete,
    onAdd,
    deleteMessage = "정말 삭제하시겠습니까?",
    addTooltip = "추가",
    editTooltip = "수정",
    deleteTooltip = "삭제"
}) => {
    return (
        <Space onClick={(e) => e.stopPropagation()}>
            {onAdd && (
                <Tooltip title={addTooltip}>
                    <Button
                        type="text"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={onAdd}
                    />
                </Tooltip>
            )}
            {onEdit && (
                <Tooltip title={editTooltip}>
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={onEdit}
                    />
                </Tooltip>
            )}
            {onDelete && (
                <Tooltip title={deleteTooltip}>
                    <Popconfirm
                        title={deleteTooltip}
                        description={deleteMessage}
                        onConfirm={onDelete}
                        okText="삭제"
                        cancelText="취소"
                    >
                        <Button
                            type="text"
                            size="small"
                            icon={<DeleteOutlined />}
                            danger
                        />
                    </Popconfirm>
                </Tooltip>
            )}
        </Space>
    );
};

export default ActionButtons;
