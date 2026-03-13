import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, message, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FormOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentService, type ContentDTO } from '@/services/admin/support/contentService';
import dayjs from 'dayjs';
import TextEditor from '@/components/common/TextEditor';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const FaqListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;
    // UI States
    const [inputKeyword, setInputKeyword] = useState('');
    // Query States
    const [queryKeyword, setQueryKeyword] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    const { data: contentData, isLoading } = useQuery({
        queryKey: ['faqList', queryKeyword],
        queryFn: () => contentService.getList({ keyword: queryKeyword, searchType: 'FAQ' }),
        select: (res: any) => res.data.data.contentList || []
    });

    const createMutation = useMutation({
        mutationFn: (data: Partial<ContentDTO>) => contentService.create(data),
        onSuccess: () => {
            message.success('FAQ가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['faqList'] });
        },
        onError: () => message.error('등록 실패')
    });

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

    const handleCreate = (values: any) => {
        createMutation.mutate({
            contentType: 'FAQ',
            ...values
        });
    };

    const columns: ColumnsType<ContentDTO> = [
        {
            title: 'No',
            dataIndex: 'contentId',
            key: 'contentId',
            width: 70,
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
            width: 150,
            render: (val) => dayjs(val).format('YYYY-MM-DD')
        }
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>FAQ 관리</Title>}
            extra={<Button type="primary" icon={<FormOutlined />} onClick={() => setIsModalOpen(true)}>FAQ 등록</Button>}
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
                dataSource={contentData || []}
                rowKey="contentId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={contentData?.length || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title="FAQ 등록"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={800}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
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
        </Card>
    );
};

export default FaqListPage;
