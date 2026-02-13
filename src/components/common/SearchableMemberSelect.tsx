import React, { useState, useEffect } from 'react';
import { Input, Space } from 'antd';
import { SearchOutlined, CloseCircleOutlined } from '@ant-design/icons';
import MemberSearchModal from './MemberSearchModal';
// Use the type from service
import { type MemberDTO } from '../../services/admin/member/memberService';

interface SearchableMemberSelectProps {
    value?: number;
    onChange?: (value: number | undefined) => void;
    memberList?: MemberDTO[]; // Used for name lookup
    placeholder?: string;
    style?: React.CSSProperties;
    allowClear?: boolean;
    disabled?: boolean;
    roleFilter?: string; // To pass to modal
}

const SearchableMemberSelect: React.FC<SearchableMemberSelectProps> = ({
    value,
    onChange,
    memberList,
    placeholder,
    style,
    allowClear = true,
    disabled = false,
    roleFilter
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [displayName, setDisplayName] = useState('');

    // Sync display name when value or memberList changes
    useEffect(() => {
        if (value) {
            const member = memberList?.find(m => m.memberId === value);
            if (member) {
                setDisplayName(`${member.memberName} (${member.memberLogin})`);
            } else {
                // If not found in list (maybe list not loaded yet or pagination), just show ID or keep previous?
                // For now, if no list, we might show ID if we really have to, but let's assume list covers it for SchedulePage.
                // Or maybe the user selected it via modal, so we have it.
                // But this effect runs on value change.
                // If we selected via modal, we might want to set displayName directly?
                // We'll rely on memberList lookup primarily. If memberList is not provided, this component is limited.
            }
        } else {
            setDisplayName('');
        }
    }, [value, memberList]);

    const handleSelect = (member: MemberDTO) => {
        onChange?.(member.memberId!); // memberId is optional in DTO but usually present
        setDisplayName(`${member.memberName} (${member.memberLogin})`);
        setIsModalOpen(false);
    };

    const handleClear = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        onChange?.(undefined);
        setDisplayName('');
    };

    return (
        <>
            <div style={{ display: 'inline-block', ...style }} onClick={() => !disabled && setIsModalOpen(true)}>
                <Input
                    readOnly
                    placeholder={placeholder}
                    value={displayName}
                    disabled={disabled}
                    style={{ cursor: disabled ? 'not-allowed' : 'pointer', backgroundColor: disabled ? '#f5f5f5' : '#fff' }}
                    suffix={
                        <Space size={4}>
                            {allowClear && value && !disabled && (
                                <CloseCircleOutlined
                                    onClick={handleClear}
                                    style={{ color: '#bfbfbf', cursor: 'pointer' }}
                                />
                            )}
                            <SearchOutlined style={{ color: disabled ? '#d9d9d9' : '#1890ff' }} />
                        </Space>
                    }
                />
            </div>

            <MemberSearchModal
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onSelect={handleSelect}
                roleFilter={roleFilter}
                title={placeholder || "회원 검색"}
            />
        </>
    );
};

export default SearchableMemberSelect;

