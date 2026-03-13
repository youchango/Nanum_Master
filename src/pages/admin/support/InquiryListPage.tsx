import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, Tag, Descriptions, message, Space, DatePicker, Select, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CommentOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inquiryService, type InquiryDTO } from '@/services/admin/support/inquiryService';
import dayjs from 'dayjs';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Option } = Select;

const InquiryListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;

    // UI States
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputStatus, setInputStatus] = useState<string>('ALL');
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');

    // Query States
    const [queryDateRange, setQueryDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [queryStatus, setQueryStatus] = useState<string>('ALL');
    const [queryType, setQueryType] = useState<string>('ALL');
    const [queryKeyword, setQueryKeyword] = useState<string>('');

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const [selectedInquiry, setSelectedInquiry] = useState<InquiryDTO | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    const { data: inquiryData, isLoading } = useQuery({
        queryKey: ['inquiryList', currentPage, pageSize, queryDateRange, queryStatus, queryType, queryKeyword],
        queryFn: () => inquiryService.getList({
            page: currentPage,
            size: pageSize,
            searchStartDate: queryDateRange?.[0] ? queryDateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryDateRange?.[1] ? queryDateRange[1].format('YYYY-MM-DD') : undefined,
            searchStatus: queryStatus === 'ALL' ? undefined : queryStatus,
            searchType: queryType === 'ALL' ? undefined : queryType,
            searchKeyword: queryKeyword
        } as any),
        select: (res) => ({
            list: res.data.data.inquiryList || [],
            totalCount: res.data.data.totalCount || 0
        })
    });

    const onSearch = () => {
        setCurrentPage(1);
        setQueryDateRange(inputDateRange);
        setQueryStatus(inputStatus);
        setQueryType(inputType);
        setQueryKeyword(inputKeyword);
    };

    const onReset = () => {
        setInputDateRange(null);
        setInputStatus('ALL');
        setInputType('ALL');
        setInputKeyword('');

        setQueryDateRange(null);
        setQueryStatus('ALL');
        setQueryType('ALL');
        setQueryKeyword('');

        setCurrentPage(1);
    };

    const replyMutation = useMutation({
        mutationFn: ({ id, content }: { id: number, content: string }) => inquiryService.reply(id, content),
        onSuccess: () => {
            message.success('답변이 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['inquiryList'] });
        },
        onError: () => message.error('답변 등록 실패')
    });

    const handleView = (record: InquiryDTO) => {
        setSelectedInquiry(record);
        setIsModalOpen(true);
        form.setFieldsValue({ answer: record.answer });
    };

    const handleReply = (values: any) => {
        if (selectedInquiry) {
            replyMutation.mutate({ id: selectedInquiry.inquiryId, content: values.answer });
        }
    };

    const columns: ColumnsType<InquiryDTO> = [
        {
            title: 'No',
            key: 'no',
            render: (_, __, index) => (inquiryData?.totalCount || 0) - ((currentPage - 1) * pageSize) - index
        },
        {
            title: '문의 유형',
            dataIndex: 'inquiryTypeCode',
            key: 'inquiryType',
            render: (_, record) => <Tag>{record.typeCode?.codeName || '-'}</Tag>
        },
        {
            title: '제목',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: '작성자',
            dataIndex: 'writerName',
            key: 'writerName',
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => dayjs(val).format('YYYY-MM-DD')
        },
        {
            title: '답변 상태',
            dataIndex: 'inquiryStatus',
            key: 'inquiryStatus',
            render: (status) => (
                <Tag color={status === 'COMPLETE' ? 'green' : 'gold'}>
                    {status === 'COMPLETE' ? '답변완료' : '대기중'}
                </Tag>
            )
        },
        {
            title: '답변일', // Request: 답변일
            dataIndex: 'answeredAt', // Backend entity has answeredAt
            key: 'answeredAt',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '관리',
            key: 'action',
            render: (_, record) => (
                <Button size="small" icon={<CommentOutlined />} onClick={() => handleView(record)}>
                    상세/답변
                </Button>
            )
        }
    ];

    return (
        <Card title={<Title level={2} style={{ margin: 0 }}>문의 관리</Title>}>
            {/* Search Filter */}
            <SearchFilterBar
                onSearch={onSearch}
                onReset={onReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <RangePicker
                    value={inputDateRange}
                    onChange={setInputDateRange}
                    placeholder={['시작일', '종료일']}
                />
                <Select value={inputStatus} onChange={setInputStatus} style={{ width: 150 }}>
                    <Option value="ALL">전체</Option>
                    <Option value="WAITING">대기중</Option>
                    <Option value="COMPLETE">답변완료</Option>
                </Select>
                <Select
                    value={inputType}
                    onChange={setInputType}
                    style={{ width: 120 }}
                >
                    <Option value="ALL">전체</Option>
                    <Option value="title">제목</Option>
                    <Option value="writer">작성자</Option>
                </Select>
                <Input
                    placeholder="검색어를 입력하세요"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={onSearch}
                    style={{ width: 200 }}
                />
            </SearchFilterBar>

            <CommonTable
                columns={columns}
                dataSource={inquiryData?.list || []}
                rowKey="inquiryId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={inquiryData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title="문의 상세 및 답변"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={700}
            >
                {selectedInquiry && (
                    <Space orientation="vertical" style={{ width: '100%' }} size="middle">
                        <Descriptions bordered column={1} size="small">
                            <Descriptions.Item label="문의 유형">{selectedInquiry.typeCode?.codeName || '-'}</Descriptions.Item>
                            <Descriptions.Item label="제목">{selectedInquiry.title}</Descriptions.Item>
                            <Descriptions.Item label="내용">
                                <pre style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto' }}>
                                    {selectedInquiry.content}
                                </pre>
                            </Descriptions.Item>
                        </Descriptions>

                        <div style={{ fontWeight: 'bold', marginTop: 10 }}>답변 작성</div>
                        <Form form={form} onFinish={handleReply}>
                            <Form.Item name="answer" rules={[{ required: true, message: '답변을 입력하세요' }]}>
                                <TextArea
                                    rows={6}
                                    placeholder="답변 내용을 입력하세요..."
                                />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" block loading={replyMutation.isPending}>
                                {selectedInquiry.inquiryStatus === 'COMPLETE' ? '답변 수정' : '답변 등록'}
                            </Button>
                        </Form>
                    </Space>
                )}
            </Modal>
        </Card>
    );
};

export default InquiryListPage;
