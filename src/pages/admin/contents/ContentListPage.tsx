import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, message, Select, Spin, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FormOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCodesByType } from '@/services/admin/system/codeService';
import { contentService } from '@/services/admin/support/contentService';
import type { ContentDTO } from '@/services/admin/support/contentService';
import dayjs from 'dayjs';
import TextEditor from '@/components/common/TextEditor';
import CommonTable from '@/components/common/CommonTable';
import TableActionButtons from '@/components/common/TableActionButtons';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { Option } = Select;

const ContentListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;



    // UI States
    const [inputKeyword, setInputKeyword] = useState('');
    const [inputContentTypeId, setInputContentTypeId] = useState<number>(18); // Default to PRODUCT (18)

    // Query States
    const [queryKeyword, setQueryKeyword] = useState('');
    const [queryContentTypeId, setQueryContentTypeId] = useState<number>(18);

    // Create Mode
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    // Edit Mode
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm] = Form.useForm();
    const [editingId, setEditingId] = useState<number | null>(null);

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    // Fetch Content Types from Code Table
    const { data: contentTypes, isLoading: isCodesLoading } = useQuery({
        queryKey: ['codes', 'CONTENT_TYPE'],
        queryFn: () => getCodesByType('CONTENT_TYPE'),
        select: (res: any) => res.data.data.filter((c: any) => c.depth === 2)
    });

    const { data: contentData, isLoading } = useQuery({
        queryKey: ['contentList', queryKeyword, queryContentTypeId, currentPage, pageSize],
        queryFn: () => contentService.getList({
            keyword: queryKeyword,
            searchType: queryContentTypeId.toString(),
            page: currentPage,
            size: pageSize
        }),
        select: (res: any) => res.data.data
    });

    // ... (Mutations)

    // const createMutation ...
    // const updateMutation ...
    // const deleteMutation ...



    // Create Mutation
    const createMutation = useMutation({
        mutationFn: (data: Partial<ContentDTO>) => contentService.create(data),
        onSuccess: () => {
            message.success('컨텐츠가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
        },
        onError: () => message.error('등록 실패')
    });

    // Update Mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: Partial<ContentDTO> }) => contentService.update(id, data),
        onSuccess: () => {
            message.success('컨텐츠가 수정되었습니다.');
            setIsEditModalOpen(false);
            editForm.resetFields();
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
        },
        onError: () => message.error('수정 실패')
    });

    // Delete Mutation
    const deleteMutation = useMutation({
        mutationFn: (id: number) => contentService.delete(id),
        onSuccess: () => {
            message.success('컨텐츠가 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    const handleCreate = (values: any) => {
        const payload = {
            ...values,
            contentType: values.contentTypeId
        };
        createMutation.mutate(payload);
    };

    const handleUpdate = (values: any) => {
        if (!editingId) return;
        const payload = {
            ...values,
            contentType: values.contentTypeId
        };
        updateMutation.mutate({ id: editingId, data: payload });
    };

    const openEditModal = (record: ContentDTO) => {
        setEditingId(record.contentId);

        editForm.setFieldsValue({
            contentTypeId: record.contentType,
            subject: record.subject,
            contentBody: record.contentBody
        });
        setIsEditModalOpen(true);
    };

    // 검색 및 초기화 핸들러
    // 검색 및 초기화 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
        setQueryContentTypeId(inputContentTypeId);
    };

    const handleReset = () => {
        setInputKeyword('');
        setInputContentTypeId(18);

        setQueryKeyword('');
        setQueryContentTypeId(18);

        setCurrentPage(1);
    };



    const columns: ColumnsType<ContentDTO> = [
        {
            title: '구분',
            dataIndex: 'contentTypeName',
            key: 'contentTypeName',
            width: 100,
            render: (text, record) => (text || record.contentType)
        },
        {
            title: '제목',
            dataIndex: 'subject',
            key: 'subject',
        },
        {
            title: '작성일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (val) => dayjs(val).format('YYYY-MM-DD')
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => openEditModal(record)}
                    onDelete={() => deleteMutation.mutate(record.contentId)}
                    deleteTitle="컨텐츠 삭제"
                    deleteDescription="정말 삭제하시겠습니까?"
                />
            )
        }
    ];

    if (isCodesLoading) return <Spin size="large" />;

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>컨텐츠 관리</Title>}
            extra={
                <Button type="primary" icon={<FormOutlined />} onClick={() => setIsModalOpen(true)}>
                    컨텐츠 등록
                </Button>
            }
        >
            {/* Search Filter */}
            <SearchFilterBar
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Select
                    value={inputContentTypeId}
                    onChange={(val) => {
                        setInputContentTypeId(val);
                        // Manual trigger: don't search yet
                    }}
                    style={{ width: 150 }}
                >
                    {contentTypes?.map((code: any) => (
                        <Option key={code.codeId} value={code.codeId}>
                            {code.codeName}
                        </Option>
                    ))}
                </Select>
                <Input
                    placeholder="제목 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }}
                    allowClear
                />
            </SearchFilterBar>

            <CommonTable
                columns={columns}
                dataSource={contentData?.contentList || []}
                rowKey="contentId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={contentData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            {/* Create Modal */}
            <Modal
                title="컨텐츠 등록"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={800}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ contentTypeId: 18 }}>
                    <Form.Item name="contentTypeId" label="구분" rules={[{ required: true }]}>
                        <Select>
                            {contentTypes?.map((code: any) => (
                                <Option key={code.codeId} value={code.codeId}>{code.codeName}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="subject" label="제목" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="contentBody"
                        label="내용"
                        rules={[{ required: true, message: '내용을 입력해주세요.' }]}
                        trigger="onChange"
                        validateTrigger="onBlur"
                    >
                        <TextEditor value="" onChange={() => { }} placeholder="내용을 입력하세요..." />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block loading={createMutation.isPending}>
                        등록
                    </Button>
                </Form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                title="컨텐츠 수정"
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                footer={null}
                width={800}
            >
                <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="contentTypeId" label="구분" rules={[{ required: true }]}>
                        <Select>
                            {contentTypes?.map((code: any) => (
                                <Option key={code.codeId} value={code.codeId}>{code.codeName}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="subject" label="제목" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="contentBody"
                        label="내용"
                        rules={[{ required: true, message: '내용을 입력해주세요.' }]}
                        trigger="onChange"
                        validateTrigger="onBlur"
                    >
                        <TextEditor value="" onChange={() => { }} placeholder="내용을 입력하세요..." />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block loading={updateMutation.isPending}>
                        수정 저장
                    </Button>
                </Form>
            </Modal>
        </Card>
    );
};

export default ContentListPage;
