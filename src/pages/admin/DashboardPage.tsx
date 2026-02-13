import React from 'react';
import { Card, Row, Col, Statistic, Typography, Table, Tag, Empty, Spin, Alert, List, Avatar, Space } from 'antd';
import { ShoppingOutlined, ExclamationCircleOutlined, PayCircleOutlined, GiftOutlined, MessageOutlined } from '@ant-design/icons'; // TruckOutlined removed
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'; // Legend removed
import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '../../services/admin/dashboard/dashboardService';
import { useAuthStore } from '../../store/useAuthStore';
import dayjs from 'dayjs';
import type { ClaimSummary, InquirySummary, PaymentSummary, PointSummary } from '../../types/dashboard';

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
    const { member } = useAuthStore();
    const siteCd = member?.siteCd;

    const { data: dashboardData, isLoading, isError } = useQuery({
        queryKey: ['dashboard', 'summary', siteCd],
        queryFn: () => getDashboardSummary(siteCd).then(res => res.data),
    });

    // Mock Data for Visuals (Stats & Chart) - Backend currently provides recent items only
    const statsData = {
        monthSales: { value: 152000000, rate: 12.5 },
        newOrders: { value: 152, rate: 5.2 },
        claims: { value: 12, rate: -2.1 },
        activeUsers: { value: 1234, rate: 8.4 }
    };

    const chartData = [
        { day: '1일', sales: 420, visitors: 150 },
        { day: '5일', sales: 380, visitors: 200 },
        { day: '10일', sales: 500, visitors: 250 },
        { day: '15일', sales: 450, visitors: 220 },
        { day: '20일', sales: 600, visitors: 300 },
        { day: '25일', sales: 550, visitors: 280 },
        { day: '30일', sales: 700, visitors: 350 },
    ];

    if (isLoading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" tip="대시보드 데이터를 불러오는 중입니다..." />
            </div>
        );
    }

    if (isError) {
        return (
            <Alert
                message="데이터 로딩 실패"
                description="대시보드 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해주세요."
                type="error"
                showIcon
                style={{ margin: 24 }}
            />
        );
    }

    const data = dashboardData?.data;

    // Helper to format date array or string
    const formatDate = (date: string | string[]) => {
        if (Array.isArray(date)) {
            // [2024, 1, 20, 10, 30, 0] format - Ensure conversion to numbers
            const d = date.map(Number);
            return dayjs(new Date(d[0], d[1] - 1, d[2], d[3], d[4], d[5])).format('YYYY-MM-DD HH:mm');
        }
        return dayjs(date).format('YYYY-MM-DD HH:mm');
    };

    return (
        <div style={{ padding: '0 8px' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={2} style={{ marginBottom: 0 }}>안녕하세요, {member?.name || '관리자'}님</Title>
                <Text type="secondary">쇼핑몰 운영 현황을 한눈에 확인하세요.</Text>
            </div>

            {/* Top Stats Row (Visual Only) */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="이번 달 매출"
                            value={statsData.monthSales.value}
                            precision={0}
                            suffix="원"
                            valueStyle={{ color: '#3f8600' }}
                            prefix={<PayCircleOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전월 대비 {statsData.monthSales.rate}% 증가</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="신규 주문"
                            value={statsData.newOrders.value}
                            suffix="건"
                            valueStyle={{ color: '#1890ff' }}
                            prefix={<ShoppingOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전일 대비 {statsData.newOrders.rate}% 증가</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="클레임 접수"
                            value={statsData.claims.value}
                            suffix="건"
                            valueStyle={{ color: '#cf1322' }}
                            prefix={<ExclamationCircleOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전일 대비 {Math.abs(statsData.claims.rate)}% 감소</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="활성 회원"
                            value={statsData.activeUsers.value}
                            suffix="명"
                            valueStyle={{ color: '#722ed1' }}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">최근 7일 기준</Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Main Content Areas */}
            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                {/* Left Column: Recent Items Grids */}
                <Col xs={24} lg={16}>
                    <Row gutter={[16, 16]}>
                        {/* 1. Recent Orders */}
                        <Col span={24}>
                            <Card title="최근 주문 내역" bordered={false} extra={<a href="/admin/order/list">더보기</a>}>
                                <Table
                                    dataSource={data?.recentOrders}
                                    rowKey="orderNo"
                                    pagination={false}
                                    size="small"
                                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 주문이 없습니다." /> }}
                                    columns={[
                                        { title: '주문번호', dataIndex: 'orderNo', key: 'orderNo' },
                                        { title: '상품명', dataIndex: 'productName', key: 'productName', render: (text: string) => <Text ellipsis style={{ maxWidth: 200 }}>{text}</Text> },
                                        { title: '주문자', dataIndex: 'ordererName', key: 'ordererName' },
                                        { title: '상태', dataIndex: 'orderStatus', key: 'orderStatus', render: (status: string) => <Tag color="blue">{status}</Tag> },
                                        { title: '일시', dataIndex: 'orderDate', key: 'orderDate', render: (date: any) => <Text type="secondary" style={{ fontSize: 12 }}>{formatDate(date)}</Text> },
                                    ]}
                                />
                            </Card>
                        </Col>

                        {/* 2. Recent Claims */}
                        <Col span={12}>
                            <Card title="최근 클레임" bordered={false} extra={<a href="/admin/claim/list">더보기</a>}>
                                <List<ClaimSummary>
                                    itemLayout="horizontal"
                                    dataSource={data?.recentClaims}
                                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="접수된 클레임이 없습니다." /> }}
                                    renderItem={(item) => (
                                        <List.Item>
                                            <List.Item.Meta
                                                avatar={<Avatar icon={<ExclamationCircleOutlined />} style={{ backgroundColor: '#ffccc7', color: '#cf1322' }} />}
                                                title={<Text>{item.reason}</Text>}
                                                description={<Space><Tag color="red">{item.status}</Tag><Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.requestDate)}</Text></Space>}
                                            />
                                        </List.Item>
                                    )}
                                />
                            </Card>
                        </Col>

                        {/* 3. Recent Inquiries */}
                        <Col span={12}>
                            <Card title="최근 1:1 문의" bordered={false} extra={<a href="/admin/inquiry/list">더보기</a>}>
                                <List<InquirySummary>
                                    itemLayout="horizontal"
                                    dataSource={data?.recentInquiries}
                                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 문의가 없습니다." /> }}
                                    renderItem={(item) => (
                                        <List.Item>
                                            <List.Item.Meta
                                                avatar={<Avatar icon={<MessageOutlined />} style={{ backgroundColor: '#e6f7ff', color: '#1890ff' }} />}
                                                title={<Text ellipsis style={{ maxWidth: 150 }}>{item.title}</Text>}
                                                description={<Space><Text>{item.writerName}</Text><Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.regDate)}</Text></Space>}
                                            />
                                            <div>{item.answerYn === 'Y' ? <Tag color="green">답변완료</Tag> : <Tag color="orange">대기중</Tag>}</div>
                                        </List.Item>
                                    )}
                                />
                            </Card>
                        </Col>
                    </Row>

                    <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                        {/* 4. Recent Deliveries */}
                        <Col span={24}>
                            <Card title="최근 배송 현황" bordered={false} extra={<a href="/admin/delivery/list">더보기</a>}>
                                <Table
                                    dataSource={data?.recentDeliveries}
                                    rowKey="trackingNo"
                                    pagination={false}
                                    size="small"
                                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 배송 내역이 없습니다." /> }}
                                    columns={[
                                        { title: '운송장', dataIndex: 'trackingNo', key: 'trackingNo' },
                                        { title: '택배사', dataIndex: 'courier', key: 'courier' },
                                        { title: '상태', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color="geekblue">{status}</Tag> },
                                        { title: '배송일', dataIndex: 'deliveryDate', key: 'deliveryDate', render: (date: any) => <Text type="secondary" style={{ fontSize: 12 }}>{formatDate(date)}</Text> },
                                    ]}
                                />
                            </Card>
                        </Col>
                    </Row>
                </Col>

                {/* Right Column: Chart & Secondary Info */}
                <Col xs={24} lg={8}>
                    <Space direction="vertical" style={{ width: '100%' }} size={16}>
                        {/* Summary Chart */}
                        <Card title="주간 매출 추이" bordered={false}>
                            <div style={{ height: 250 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="day" style={{ fontSize: 12 }} />
                                        <YAxis style={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Bar dataKey="sales" fill="#1890ff" radius={[4, 4, 0, 0]} name="매출(만)" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        {/* Recent Payments */}
                        <Card title="최근 결제 내역" bordered={false}>
                            <List<PaymentSummary>
                                dataSource={data?.recentPayments}
                                locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 결제가 없습니다." /> }}
                                renderItem={(item) => (
                                    <List.Item>
                                        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Space>
                                                <Avatar icon={<PayCircleOutlined />} style={{ backgroundColor: '#f6ffed', color: '#52c41a' }} />
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Text strong>{item.finalPayPrice.toLocaleString()}원</Text>
                                                    <Text type="secondary" style={{ fontSize: 11 }}>{item.paymentMethod}</Text>
                                                </div>
                                            </Space>
                                            <Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.paymentDate)}</Text>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        </Card>

                        {/* Recent Points */}
                        <Card title="포인트 적립/사용" bordered={false}>
                            <List<PointSummary>
                                dataSource={data?.recentPoints}
                                locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="포인트 내역이 없습니다." /> }}
                                renderItem={(item) => (
                                    <List.Item>
                                        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Space>
                                                <Avatar icon={<GiftOutlined />} style={{ backgroundColor: '#fff7e6', color: '#fa8c16' }} />
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Text strong>{item.point.toLocaleString()} P</Text>
                                                    <Text type="secondary" style={{ fontSize: 11 }}>{item.type}</Text>
                                                </div>
                                            </Space>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                <Text style={{ fontSize: 12 }}>{item.memberCode}</Text>
                                                <Text type="secondary" style={{ fontSize: 10 }}>{formatDate(item.processDate)}</Text>
                                            </div>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        </Card>
                    </Space>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
