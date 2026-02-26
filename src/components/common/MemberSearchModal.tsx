import React, { useState } from 'react';
import { Modal, Input, Table, Button, Tag, Space, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { memberService, type MemberDTO } from '../../services/admin/member/memberService';

interface MemberSearchModalProps {
    open: boolean;
    onCancel: () => void;
    onSelect: (member: MemberDTO) => void;
    roleFilter?: string; // e.g. 'ROLE_BIZ'
    title?: string;
    disabledIds?: string[]; // Code array to be disabled (already selected)
    closeOnSelect?: boolean; // Whether to close modal after selection (default: true)
}

const MemberSearchModal: React.FC<MemberSearchModalProps> = ({
    open,
    onCancel,
    onSelect,
    roleFilter,
    title = "회원 검색",
    disabledIds = [],
    closeOnSelect = true
}) => {
    // UI Search States
    const [inputKeyword, setInputKeyword] = useState('');
    const [inputRole, setInputRole] = useState<string | undefined>(roleFilter);

    // Query States
    const [queryKeyword, setQueryKeyword] = useState('');
    const [queryRole, setQueryRole] = useState<string | undefined>(roleFilter);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const { data: memberData, isLoading } = useQuery({
        queryKey: ['memberSearch', queryKeyword, queryRole, currentPage],
        queryFn: () => memberService.getList({
            page: currentPage,
            size: pageSize,
            searchKeyword: queryKeyword, // memberName or memberLogin
            searchRole: queryRole
        }),
        select: (res) => res.data.data,
        enabled: open
    });

    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
        setQueryRole(inputRole);
    };

    const handleRowSelect = (record: MemberDTO) => {
        if (record.memberCode && disabledIds.includes(record.memberCode)) return; // Prevent selection if disabled
        onSelect(record);
        if (closeOnSelect) {
            onCancel();
        } else {
            // Optional: Show feedback toast
            // message.success(`${record.memberName} 님이 추가되었습니다.`); // Need to import message
        }
    };

    const columns: ColumnsType<MemberDTO> = [
        {
            title: '회원명',
            dataIndex: 'memberName',
            key: 'memberName',
        },
        {
            title: '아이디',
            dataIndex: 'memberId',
            key: 'memberId',
        },
        {
            title: '연락처',
            dataIndex: 'mobilePhone',
            key: 'mobilePhone',
        },
        {
            title: '권한',
            dataIndex: 'role',
            key: 'role',
            render: (role) => {
                let color = 'default';
                if (role === 'ROLE_MASTER') color = 'red';
                if (role === 'ROLE_BIZ') color = 'blue';
                return <Tag color={color}>{role}</Tag>;
            }
        },
        {
            title: '선택',
            key: 'action',
            render: (_, record) => {
                const isDisabled = !!(record.memberCode && disabledIds.includes(record.memberCode));
                return (
                    <Button
                        size="small"
                        type={isDisabled ? 'default' : 'primary'}
                        disabled={isDisabled}
                        onClick={() => handleRowSelect(record)}
                    >
                        {isDisabled ? '선택됨' : '선택'}
                    </Button>
                );
            }
        }
    ];

    return (
        <Modal
            title={title}
            open={open}
            onCancel={onCancel}
            footer={null}
            width={700}
            destroyOnClose
        >
            <Space style={{ marginBottom: 16 }} wrap>
                <Select
                    placeholder="권한 선택"
                    style={{ width: 140 }}
                    value={inputRole}
                    onChange={setInputRole}
                    allowClear
                    disabled={!!roleFilter} // Disable if fixed role is mandated
                >
                    <Select.Option value="ROLE_BIZ">기업 회원</Select.Option>
                    <Select.Option value="ROLE_USER">일반 회원</Select.Option>
                    <Select.Option value="ROLE_VETERAN">보훈 회원</Select.Option>
                </Select>
                <Input
                    placeholder="이름/ID 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }}
                />
                <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                    검색
                </Button>
            </Space>

            <Table
                columns={columns}
                dataSource={memberData?.memberList || []}
                rowKey="memberCode"
                loading={isLoading}
                pagination={{
                    current: currentPage,
                    pageSize: pageSize,
                    total: memberData?.totalCount || 0,
                    onChange: setCurrentPage,
                    showSizeChanger: false
                }}
                size="small"
                onRow={(record) => ({
                    // Disable double click if already selected
                    onDoubleClick: () => record.memberCode && !disabledIds.includes(record.memberCode) && handleRowSelect(record),
                    style: { cursor: record.memberCode && disabledIds.includes(record.memberCode) ? 'not-allowed' : 'pointer' }
                })}
            />
        </Modal>
    );
};

export default MemberSearchModal;
