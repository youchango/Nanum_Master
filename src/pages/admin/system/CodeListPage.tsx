import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, Select, message, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FolderOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { codeService } from '@/services/admin/system/codeService';
import type { CodeDTO } from '@/services/admin/system/codeService';
import CommonTable from '@/components/common/CommonTable';
import TableActionButtons from '@/components/common/TableActionButtons';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { Option } = Select;

const CodeListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;
    // UI States
    const [inputKeyword, setInputKeyword] = useState('');
    // Query States
    const [queryKeyword, setQueryKeyword] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCode, setEditingCode] = useState<CodeDTO | null>(null);
    const [form] = Form.useForm();

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(100);

    const searchParams = {
        keyword: queryKeyword,
    };

    interface CodeListResponse {
        codeList: CodeDTO[];
        totalCount: number;
    }

    const { data: codeData, isLoading } = useQuery<CodeListResponse>({
        queryKey: ['codeList', JSON.stringify(searchParams), currentPage, pageSize],
        queryFn: () => codeService.getList({
            ...searchParams,
            page: currentPage,
            size: pageSize
        }).then(res => res.data.data),
        placeholderData: (previousData) => previousData,
    });

    const createMutation = useMutation({
        mutationFn: (data: CodeDTO) => codeService.create(data),
        onSuccess: () => {
            message.success('코드가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['codeList'] });
        },
        onError: () => message.error('등록 실패')
    });

    const updateMutation = useMutation({
        mutationFn: (data: CodeDTO) => codeService.update(data.codeId, data),
        onSuccess: () => {
            message.success('코드가 수정되었습니다.');
            setIsModalOpen(false); // Assuming setIsEditModalOpen is setIsModalOpen
            form.resetFields(); // Assuming editForm is form
            setEditingCode(null); // Assuming setEditingId is setEditingCode
            queryClient.invalidateQueries({ queryKey: ['codeList'] });
        },
        onError: () => message.error('수정 실패')
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => codeService.delete(id),
        onSuccess: () => {
            message.success('코드가 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['codeList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCode(null);
        form.resetFields();
    };

    const handleEdit = (record: CodeDTO) => {
        setEditingCode(record);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    // 검색 및 초기화 핸들러
    // 검색 및 초기화 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
    };

    const handleReset = () => {
        setInputKeyword('');
        setQueryKeyword('');
        setCurrentPage(1);
    };



    const onFinish = (values: any) => {
        if (editingCode) {
            updateMutation.mutate({ ...editingCode, ...values });
        } else {
            createMutation.mutate(values);
        }
    };

    const columns: ColumnsType<CodeDTO> = [
        {
            title: '코드 ID',
            dataIndex: 'codeId',
            key: 'codeId',
            width: 150,
        },
        {
            title: '코드명',
            dataIndex: 'codeName',
            key: 'codeName',
        },
        {
            title: '상위코드',
            dataIndex: 'upperCodeId',
            key: 'upperCodeId',
            render: (val) => val || '-'
        },
        {
            title: '순서',
            dataIndex: 'sortOrder',
            key: 'sortOrder',
            width: 80,
        },
        {
            title: '기본',
            dataIndex: 'defaultYn',
            key: 'defaultYn',
            width: 80,
            render: (val) => val === 'Y' ? <Tag color="blue">기본</Tag> : '-'
        },
        {
            title: '사용',
            dataIndex: 'useYn',
            key: 'useYn',
            width: 80,
            render: (val) => <Tag color={val === 'Y' ? 'green' : 'red'}>{val}</Tag>
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => handleEdit(record)}
                    onDelete={() => deleteMutation.mutate(record.codeId as string)} // Ensure ID is string
                    deleteTitle="코드 삭제"
                    deleteDisabled={record.defaultYn === 'Y'}
                />
            )
        }
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>코드 관리</Title>}
            extra={<Button type="primary" icon={<FolderOutlined />} onClick={() => setIsModalOpen(true)}>코드 등록</Button>}
        >
            <SearchFilterBar
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Input
                    placeholder="코드명/ID 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }}
                    allowClear
                />
            </SearchFilterBar>

            <CommonTable
                columns={columns}
                dataSource={codeData?.codeList || []}
                rowKey="codeId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={codeData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title={editingCode ? "코드 수정" : "코드 등록"}
                open={isModalOpen}
                onCancel={closeModal}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ useYn: 'Y', sortOrder: 1 }}>
                    <Form.Item name="codeId" label="코드 ID" rules={[{ required: true }]}>
                        <Input disabled={!!editingCode} placeholder="예: BANK_TYPE" />
                    </Form.Item>
                    <Form.Item name="codeName" label="코드명" rules={[{ required: true }]}>
                        <Input placeholder="예: 은행 구분" />
                    </Form.Item>
                    <Form.Item name="upperCodeId" label="상위코드 ID (선택)">
                        <Input placeholder="최상위인 경우 입력 없음" />
                    </Form.Item>
                    <Form.Item name="sortOrder" label="정렬 순서">
                        <Input type="number" />
                    </Form.Item>
                    <Form.Item name="useYn" label="사용 여부">
                        <Select>
                            <Option value="Y">사용 (Y)</Option>
                            <Option value="N">미사용 (N)</Option>
                        </Select>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={createMutation.isPending || updateMutation.isPending}>
                        {editingCode ? '수정' : '등록'}
                    </Button>
                </Form>
            </Modal>
        </Card>
    );
};

export default CodeListPage;
