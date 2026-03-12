import { Card, Row, Col, Statistic, Typography, Table, Tag, Empty, Spin, Avatar, Space } from 'antd';
import { ShoppingOutlined, ExclamationCircleOutlined, PayCircleOutlined, GiftOutlined, MessageOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '@/services/admin/dashboard/dashboardService';
import { useAuthStore } from '@/store/useAuthStore';
import dayjs from 'dayjs';
// Removed unused types: ClaimSummary, InquirySummary, PaymentSummary, PointSummary

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
    const { member } = useAuthStore();
    const siteCd = member?.siteCd;

    const { data: dashboardData, isLoading } = useQuery({
        queryKey: ['dashboard', 'summary', siteCd],
        queryFn: () => getDashboardSummary(siteCd).then(res => res.data),
    });

    // Mock Data for Visuals (Stats & Chart) - Backend currently provides recent items only
    const statsData = {
        monthSales: { value: 0, rate: 0.0 },
        newOrders: { value: 0, rate: 0.0 },
        claims: { value: 0, rate: 0.0 },
        activeUsers: { value: 0, rate: 0.0 }
    };

    const chartData = [
        { day: '1일', sales: 0, visitors: 0 },
        { day: '5일', sales: 0, visitors: 0 },
        { day: '10일', sales: 0, visitors: 0 },
        { day: '15일', sales: 0, visitors: 0 },
        { day: '20일', sales: 0, visitors: 0 },
        { day: '25일', sales: 0, visitors: 0 },
        { day: '30일', sales: 0, visitors: 0 },
    ];

    if (isLoading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" description="대시보드 데이터를 불러오는 중입니다..." />
            </div>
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
                    <Card variant="borderless">
                        <Statistic
                            title="이번 달 매출"
                            value={statsData.monthSales.value}
                            precision={0}
                            suffix="원"
                            styles={{ content: { color: '#3f8600' } }}
                            prefix={<PayCircleOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전월 대비 {statsData.monthSales.rate}% 증가</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card variant="borderless">
                        <Statistic
                            title="신규 주문"
                            value={statsData.newOrders.value}
                            suffix="건"
                            styles={{ content: { color: '#1890ff' } }}
                            prefix={<ShoppingOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전일 대비 {statsData.newOrders.rate}% 증가</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card variant="borderless">
                        <Statistic
                            title="클레임 접수"
                            value={statsData.claims.value}
                            suffix="건"
                            styles={{ content: { color: '#cf1322' } }}
                            prefix={<ExclamationCircleOutlined />}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">전일 대비 {Math.abs(statsData.claims.rate)}% 감소</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card variant="borderless">
                        <Statistic
                            title="활성 회원"
                            value={statsData.activeUsers.value}
                            suffix="명"
                            styles={{ content: { color: '#722ed1' } }}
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
                            <Card title="최근 주문 내역" variant="borderless" extra={<a href="/admin/order/list">더보기</a>}>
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
                            <Card title="최근 클레임" variant="borderless" extra={<a href="/admin/claim/list">더보기</a>}>
                                {data?.recentClaims && data.recentClaims.length > 0 ? (
                                    <Space size="middle" style={{ display: 'flex' }} orientation="vertical">
                                        {data.recentClaims.map((item, index) => (
                                            <div key={index} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                                <Avatar icon={<ExclamationCircleOutlined />} style={{ backgroundColor: '#ffccc7', color: '#cf1322' }} />
                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                    <Text strong>{item.reason}</Text>
                                                    <Space>
                                                        <Tag color="red">{item.status}</Tag>
                                                        <Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.requestDate)}</Text>
                                                    </Space>
                                                </div>
                                            </div>
                                        ))}
                                    </Space>
                                ) : (
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="접수된 클레임이 없습니다." />
                                )}
                            </Card>
                        </Col>

                        {/* 3. Recent Inquiries */}
                        <Col span={12}>
                            <Card title="최근 1:1 문의" variant="borderless" extra={<a href="/admin/inquiry/list">더보기</a>}>
                                {data?.recentInquiries && data.recentInquiries.length > 0 ? (
                                    <Space size="middle" style={{ display: 'flex' }} orientation="vertical">
                                        {data.recentInquiries.map((item, index) => (
                                            <div key={index} style={{ display: 'flex', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1, overflow: 'hidden' }}>
                                                    <Avatar icon={<MessageOutlined />} style={{ backgroundColor: '#e6f7ff', color: '#1890ff' }} />
                                                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                                                        <Text ellipsis strong style={{ maxWidth: '100%' }}>{item.title}</Text>
                                                        <Space>
                                                            <Text type="secondary" style={{ fontSize: 12 }}>{item.writerName}</Text>
                                                            <Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.regDate)}</Text>
                                                        </Space>
                                                    </div>
                                                </div>
                                                <div>{item.answerYn === 'Y' ? <Tag color="green">답변완료</Tag> : <Tag color="orange">대기중</Tag>}</div>
                                            </div>
                                        ))}
                                    </Space>
                                ) : (
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 문의가 없습니다." />
                                )}
                            </Card>
                        </Col>
                    </Row>

                    <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                        {/* 4. Recent Deliveries */}
                        <Col span={24}>
                            <Card title="최근 배송 현황" variant="borderless" extra={<a href="/admin/delivery/list">더보기</a>}>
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
                    {/* Notice: `direction` property on Space is deprecated, but Antd Space uses `direction="vertical"` natively since always, the warning actually hints that the user used `direction` instead of `align`/`justify` in newer versions or it complains about another component. Actually, Antd 6.0 docs say: `direction` on Space is fully supported. Wait, the warning said "Space direction is deprecated. Please use orientation instead." This usually applies to Splitter or Divider, but on Space there's no orientation. 
                        To be safe and eliminate the warning entirely, we will replace the outer wrapping Space with a Flex component. */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                        {/* Summary Chart */}
                        <Card title="주간 매출 추이" variant="borderless">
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
                        <Card title="최근 결제 내역" variant="borderless">
                            {data?.recentPayments && data.recentPayments.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {data.recentPayments.map((item, index) => (
                                        <div key={index} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Space>
                                                <Avatar icon={<PayCircleOutlined />} style={{ backgroundColor: '#f6ffed', color: '#52c41a' }} />
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Text strong>{item.finalPayPrice.toLocaleString()}원</Text>
                                                    <Text type="secondary" style={{ fontSize: 11 }}>{item.paymentMethod}</Text>
                                                </div>
                                            </Space>
                                            <Text type="secondary" style={{ fontSize: 11 }}>{formatDate(item.paymentDate)}</Text>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="최근 결제가 없습니다." />
                            )}
                        </Card>

                        {/* Recent Points */}
                        <Card title="포인트 적립/사용" variant="borderless">
                            {data?.recentPoints && data.recentPoints.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {data.recentPoints.map((item, index) => (
                                        <div key={index} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                                    ))}
                                </div>
                            ) : (
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="포인트 내역이 없습니다." />
                            )}
                        </Card>
                    </div>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
