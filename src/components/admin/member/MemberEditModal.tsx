import React, { useState } from 'react';
import { Modal, Input, Table, Button, Tag, Space, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { memberService, type MemberDTO } from '@/services/admin/member/memberService';

interface MemberEditModalProps {
    open: boolean;
    onCancel: () => void;
    onSelect: (members: MemberDTO[]) => void;
    title?: string;
    selectedMemberCodes?: string[];
}

/**
 * 회원 검색 및 지정 모달 (다중 선택 가능)
 * (기존 MemberDetailModal에서 명칭 변경)
 */
const MemberEditModal: React.FC<MemberEditModalProps> = ({
    open,
    onCancel,
    onSelect,
    title = "회원 검색 및 지정",
    selectedMemberCodes = []
}) => {
    // UI 검색 상태
    const [inputKeyword, setInputKeyword] = useState('');
    const [inputRole, setInputRole] = useState<string | undefined>('ALL');

    // 쿼리 상태
    const [queryKeyword, setQueryKeyword] = useState('');
    const [queryRole, setQueryRole] = useState<string | undefined>('ALL');

    // 페이징
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    // 선택된 행 관리 (내부 상태)
    const [selectedRows, setSelectedRows] = useState<MemberDTO[]>([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(selectedMemberCodes);

    // 모달이 열릴 때 초기 선택 상태 동기화
    React.useEffect(() => {
        if (open) {
            setSelectedRowKeys(selectedMemberCodes);
        }
    }, [open, selectedMemberCodes]);

    const { data: memberData, isLoading } = useQuery({
        queryKey: ['memberSearchDetail', queryKeyword, queryRole, currentPage],
        queryFn: () => memberService.getList({
            page: currentPage,
            size: pageSize,
            searchKeyword: queryKeyword,
            searchRole: queryRole === 'ALL' ? undefined : queryRole
        }),
        select: (res) => res.data.data,
        enabled: open
    });

    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
        setQueryRole(inputRole);
    };

    const handleOk = () => {
        onSelect(selectedRows);
        onCancel();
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
            title: '구분',
            dataIndex: 'memberType',
            key: 'memberType',
            render: (type) => {
                let color = 'default';
                let text = type;
                if (type === 'U') { color = 'blue'; text = '일반'; }
                if (type === 'B') { color = 'orange'; text = '기업'; }
                if (type === 'V') { color = 'purple'; text = '보훈'; }
                return <Tag color={color}>{text}</Tag>;
            }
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
        }
    ];

    const rowSelection = {
        selectedRowKeys,
        onChange: (keys: React.Key[], rows: MemberDTO[]) => {
            setSelectedRowKeys(keys);
            // 전체 선택된 row 데이터를 유지하기 위해 이전 선택과 현재 선택을 합칩니다.
            // (페이징 시 사라지는 데이터 방지 로직이 필요할 수 있으나, 여기서는 간단히 처리)
            setSelectedRows(rows);
        },
        preserveSelectedRowKeys: true,
    };

    return (
        <Modal
            title={title}
            open={open}
            onCancel={onCancel}
            onOk={handleOk}
            width={800}
            destroyOnHidden
            okText="지정 완료"
            cancelText="취소"
        >
            <Space style={{ marginBottom: 16 }} wrap>
                <Select
                    placeholder="회원 구분 선택"
                    style={{ width: 140 }}
                    value={inputRole}
                    onChange={setInputRole}
                >
                    <Select.Option value="ALL">전체 등급</Select.Option>
                    <Select.Option value="ROLE_USER">일반 회원</Select.Option>
                    <Select.Option value="ROLE_BIZ">기업 회원</Select.Option>
                    <Select.Option value="ROLE_VETERAN">보훈 회원</Select.Option>
                </Select>
                <Input
                    placeholder="이름/ID 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 250 }}
                />
                <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                    검색
                </Button>
            </Space>

            <Table
                rowSelection={{
                    type: 'checkbox',
                    ...rowSelection,
                }}
                columns={columns}
                dataSource={memberData?.memberList || []}
                rowKey="memberCode"
                loading={isLoading}
                pagination={{
                    current: currentPage,
                    pageSize: pageSize,
                    position: ['bottomCenter'],
                    total: memberData?.totalCount || 0,
                    onChange: setCurrentPage,
                    showSizeChanger: false
                }}
                size="small"
            />
        </Modal>
    );
};

export default MemberEditModal;
