import React, { useState } from 'react';
import { App, Card, Button, Input, Modal, Form, Tag, Descriptions, Space, DatePicker, Select, Typography, Divider } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CommentOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inquiryService } from '@/services/admin/support/inquiryService';
import dayjs from 'dayjs';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

import SiteTab from '@/components/common/SiteTab';
import ProductDetailModal from '@/components/admin/product/ProductDetailModal';

const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Option } = Select;
    

const InquiryListPage: React.FC = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();

    // UI States
    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputStatus, setInputStatus] = useState<string>('ALL');
    const [inputType, setInputType] = useState<string>('ALL');
    const [inputKeyword, setInputKeyword] = useState<string>('');
    const [activeTab, setActiveTab] = useState<string>(''); // 사이트 탭 상태

    // Query States
    const [queryDateRange, setQueryDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [queryStatus, setQueryStatus] = useState<string>('ALL');
    const [queryType, setQueryType] = useState<string>('ALL');
    const [queryKeyword, setQueryKeyword] = useState<string>('');

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [viewProductId, setViewProductId] = useState<number | null>(null);
    const [form] = Form.useForm();

    const { data: inquiryData, isLoading } = useQuery({
        queryKey: ['inquiryList', currentPage, pageSize, queryDateRange, queryStatus, queryType, queryKeyword, activeTab],
        queryFn: () => inquiryService.getList({
            page: currentPage,
            size: pageSize,
            startDate: queryDateRange?.[0] ? queryDateRange[0].format('YYYY-MM-DD') : undefined,
            endDate: queryDateRange?.[1] ? queryDateRange[1].format('YYYY-MM-DD') : undefined,
            status: queryStatus === 'ALL' ? undefined : queryStatus,
            searchType: queryType === 'ALL' ? undefined : queryType,
            keyword: queryKeyword,
            siteCd: activeTab || undefined
        }),
        select: (res: any) => ({
            list: res.data.data.content || [],
            totalCount: res.data.data.totalElements || 0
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

    const handleView = (record: any) => {
        setSelectedInquiry(record);
        setIsModalOpen(true);
        form.setFieldsValue({ answer: record.answer });
    };

    const handleReply = (values: any) => {
        if (selectedInquiry) {
            replyMutation.mutate({ id: selectedInquiry.id, content: values.answer });
        }
    };

    const columns: ColumnsType<any> = [
        {
            title: 'No',
            key: 'no',
            width: 70,
            render: (_, __, index) => (inquiryData?.totalCount || 0) - ((currentPage - 1) * pageSize) - index
        },
        {
            title: '구분',
            dataIndex: 'typeDesc',
            key: 'typeDesc',
            width: 120,
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        {
            title: '제목',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <Typography.Link onClick={() => handleView(record)}>
                    {text}
                </Typography.Link>
            )
        },
        {
            title: '작성자',
            dataIndex: 'writerName',
            key: 'writerName',
            width: 120,
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (val) => dayjs(val).format('YYYY-MM-DD')
        },
        {
            title: '답변 상태',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status) => (
                <Tag color={status === 'COMPLETE' ? 'green' : 'gold'}>
                    {status === 'COMPLETE' ? '답변완료' : '대기중'}
                </Tag>
            )
        },
        {
            title: '답변일',
            dataIndex: 'answeredAt',
            key: 'answeredAt',
            width: 120,
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '관리',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Button size="small" icon={<CommentOutlined />} onClick={() => handleView(record)}>
                    답변
                </Button>
            )
        }
    ];

    return (
        <Card title={<Typography.Title level={2} style={{ margin: 0 }}>문의 관리</Typography.Title>}>
            <SiteTab
                value={activeTab}
                onChange={(key) => {
                    setActiveTab(key);
                    setCurrentPage(1);
                }}
            />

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
                <Select
                    value={inputStatus}
                    onChange={(val) => {
                        setInputStatus(val);
                        setQueryStatus(val); // 즉각 반영
                        setCurrentPage(1);
                    }}
                    style={{ width: 120 }}
                >
                    <Option value="ALL">전체상태</Option>
                    <Option value="WAIT">대기중</Option>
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
                rowKey="id"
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
                centered
            >
                {selectedInquiry && (
                    <Space
                        orientation="vertical"
                        style={{ width: '100%' }}
                        size="middle"
                    >
                        <Divider titlePlacement="left" styles={{ content: { margin: 0 } }}>문의 상세 정보</Divider>
                        <Descriptions bordered column={2} size="small">
                            <Descriptions.Item label="구분">{selectedInquiry.typeDesc || '-'}</Descriptions.Item>
                            <Descriptions.Item label="사이트">{selectedInquiry.shopName || selectedInquiry.siteCd || '-'}</Descriptions.Item>
                            <Descriptions.Item label="등록일">{dayjs(selectedInquiry.createdAt).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
                            <Descriptions.Item label="상품명">
                                {selectedInquiry.productId ? (
                                    <Typography.Link onClick={() => {
                                        setViewProductId(selectedInquiry.productId);
                                        setIsProductModalOpen(true);
                                    }}>
                                        {selectedInquiry.productName || `상품 ID: ${selectedInquiry.productId}`}
                                    </Typography.Link>
                                ) : '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="주문명" span={2}>{selectedInquiry.orderName || selectedInquiry.orderNo || '-'}</Descriptions.Item>
                            <Descriptions.Item label="제목" span={2}>{selectedInquiry.title}</Descriptions.Item>
                            <Descriptions.Item label="내용" span={2}>
                                <pre style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto', margin: 0 }}>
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
                                {selectedInquiry.status === 'COMPLETE' ? '답변 수정' : '답변 등록'}
                            </Button>
                        </Form>
                    </Space>
                )}
            </Modal>

            <ProductDetailModal
                visible={isProductModalOpen}
                onCancel={() => setIsProductModalOpen(false)}
                productId={viewProductId}
            />
        </Card>
    );
};

export default InquiryListPage;
