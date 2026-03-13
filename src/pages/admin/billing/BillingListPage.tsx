import React, { useState } from 'react';
import { Card, Button, DatePicker, Tag, message, Select, Input, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DollarOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentService } from '@/services/admin/billing/paymentService';
import type { PaymentDTO } from '@/services/admin/billing/paymentService';
import dayjs from 'dayjs';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';

const { MonthPicker } = DatePicker;
const { Option } = Select;

const BillingListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;

    // UI States
    const [inputMonth, setInputMonth] = useState(dayjs());
    const [inputStatus, setInputStatus] = useState<string | undefined>(undefined);
    const [inputKeyword, setInputKeyword] = useState('');

    // Query States
    const [queryMonth, setQueryMonth] = useState(dayjs());
    const [queryStatus, setQueryStatus] = useState<string | undefined>(undefined);
    const [queryKeyword, setQueryKeyword] = useState('');

    const [isGenerating, setIsGenerating] = useState(false);

    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    // Fetch Payments
    const { data: paymentData, isLoading } = useQuery({
        queryKey: ['paymentList', queryMonth.format('YYYY-MM'), queryStatus, queryKeyword],
        queryFn: () => {
            const startDate = queryMonth.startOf('month').format('YYYY-MM-DD');
            const endDate = queryMonth.endOf('month').format('YYYY-MM-DD');
            return paymentService.getList({
                startDate,
                endDate,
                paymentStatus: queryStatus,
                memberName: queryKeyword,
                page: currentPage,
                size: pageSize
            }).then(res => res.data);
        },
        select: (res) => res.data.data
    });

    // Generate Bills Mutation
    const generateMutation = useMutation({
        mutationFn: (yearMonth: string) => paymentService.generateMonthlyBills(yearMonth),
        onSuccess: () => {
            message.success('청구서가 발행되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['paymentList'] });
            setIsGenerating(false);
        },
        onError: () => {
            message.error('청구서 발행 실패');
            setIsGenerating(false);
        }
    });

    const handleGenerate = () => {
        if (window.confirm(`${inputMonth.format('YYYY년 MM월')} 청구서를 발행하시겠습니까 ? `)) {
            setIsGenerating(true);
            generateMutation.mutate(inputMonth.format('YYYY-MM'));
        }
    };

    // 초기화 핸들러
    const handleReset = () => {
        setInputStatus(undefined);
        setInputKeyword('');
        setInputMonth(dayjs());

        setQueryStatus(undefined);
        setQueryKeyword('');
        setQueryMonth(dayjs());

        setCurrentPage(1);
    };

    // 검색 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryMonth(inputMonth);
        setQueryStatus(inputStatus);
        setQueryKeyword(inputKeyword);
    };

    const columns: ColumnsType<PaymentDTO> = [
        {
            title: 'No',
            dataIndex: 'paymentId',
            key: 'paymentId',
            width: 80,
        },
        {
            title: '회원명',
            dataIndex: 'memberName',
            key: 'memberName',
        },
        {
            title: '청구 금액',
            dataIndex: 'paymentAmount',
            key: 'paymentAmount',
            render: (val) => `${val?.toLocaleString()} 원`
        },
        {
            title: '사용한 포인트',
            dataIndex: 'usedPoint',
            key: 'usedPoint',
            render: (val) => `${val?.toLocaleString()} P`
        },
        {
            title: '상태',
            dataIndex: 'paymentStatus',
            key: 'paymentStatus',
            render: (status) => (
                <Tag color={status === 'PAID' ? 'green' : status === 'PENDING' ? 'volcano' : 'default'}>
                    {status}
                </Tag>
            )
        },
        {
            title: '발행일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => dayjs(val).format('YYYY-MM-DD HH:mm')
        }
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>정산 관리</Title>}
            extra={
                <Button
                    type="primary"
                    danger
                    icon={<DollarOutlined />}
                    loading={isGenerating}
                    onClick={handleGenerate}
                >
                    청구서 발행 (Batch)
                </Button>
            }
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
                <MonthPicker
                    value={inputMonth}
                    onChange={(val) => val && setInputMonth(val)}
                    allowClear={false}
                    style={{ width: 120 }}
                />

                <Select
                    placeholder="상태 전체"
                    style={{ width: 150 }}
                    value={inputStatus}
                    allowClear
                    onChange={setInputStatus}
                >
                    <Option value="PENDING">미납 (PENDING)</Option>
                    <Option value="PAID">완료 (PAID)</Option>
                    <Option value="CANCELLED">취소 (CANCELLED)</Option>
                </Select>

                <Input
                    placeholder="회원명 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }}
                    allowClear
                />


            </SearchFilterBar>

            <CommonTable
                columns={columns}
                dataSource={paymentData?.content || []}
                rowKey="paymentId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={paymentData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />
        </Card>
    );
};

export default BillingListPage;
