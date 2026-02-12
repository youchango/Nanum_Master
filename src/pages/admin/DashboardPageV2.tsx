import React from 'react';
import { Card, Row, Col, Statistic, Typography, Progress, Button, Space, Table } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const { Title, Text } = Typography;

const DashboardPageV2: React.FC = () => {
    // Mock Data
    const statsData = {
        monthSales: { value: 150000000, rate: 83.3 },
        regular: { total: 152, completed: 75, processing: 45 },
        emergency: { total: 12, completed: 5, processing: 5 }
    };

    // Recharts Data Format
    const chartData = [
        { day: '1일', regular: 31, emergency: 25 },
        { day: '5일', regular: 40, emergency: 32 },
        { day: '10일', regular: 28, emergency: 45 },
        { day: '15일', regular: 51, emergency: 32 },
        { day: '20일', regular: 42, emergency: 34 },
        { day: '25일', regular: 109, emergency: 52 },
        { day: '30일', regular: 100, emergency: 41 },
    ];

    // Worker Status Data
    const workerStatusData = [
        { key: '1', region: '서울 강남', cleaning: 5, quarantine: 2, maintenance: 3 },
        { key: '2', region: '서울 서초', cleaning: 4, quarantine: 1, maintenance: 2 },
        { key: '3', region: '경기 성남', cleaning: 6, quarantine: 3, maintenance: 4 },
        { key: '4', region: '경기 수원', cleaning: 3, quarantine: 2, maintenance: 2 },
    ];

    const workerColumns = [
        { title: '지역', dataIndex: 'region', key: 'region' },
        { title: '청소', dataIndex: 'cleaning', key: 'cleaning', align: 'center' as const },
        { title: '방역', dataIndex: 'quarantine', key: 'quarantine', align: 'center' as const },
        { title: '유지보수', dataIndex: 'maintenance', key: 'maintenance', align: 'center' as const },
    ];

    return (
        <div style={{ padding: '0 8px' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={2} style={{ marginBottom: 0 }}>안녕하세요, 관리자님</Title>
                <Text type="secondary">오늘의 서비스 현황을 확인하세요.</Text>
            </div>

            {/* Stats Grid */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="1월 매출 현황"
                            value={1.5}
                            precision={1}
                            suffix="억"
                            valueStyle={{ color: '#3f8600' }}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">수금률 {statsData.monthSales.rate}%</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="정기 서비스"
                            value={statsData.regular.total}
                            suffix="건"
                            valueStyle={{ color: '#1890ff' }}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">완료 {statsData.regular.completed}건</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="긴급 서비스"
                            value={statsData.emergency.total}
                            suffix="건"
                            valueStyle={{ color: '#faad14' }}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">완료 {statsData.emergency.completed}건</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="진행 중인 작업"
                            value={statsData.regular.processing + statsData.emergency.processing}
                            suffix="건"
                        />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">
                                정기 {statsData.regular.processing} / 긴급 {statsData.emergency.processing}
                            </Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                {/* Chart Section */}
                <Col xs={24} lg={16}>
                    <Card title="월간 서비스 추이" bordered={false} extra={
                        <Space>
                            <Button size="small">7D</Button>
                            <Button size="small" type="primary">30D</Button>
                            <Button size="small">90D</Button>
                        </Space>
                    }>
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{
                                        top: 20,
                                        right: 30,
                                        left: 20,
                                        bottom: 5,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="day" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="regular" name="정기 서비스" fill="#1890ff" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="emergency" name="긴급 서비스" fill="#faad14" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>

                {/* Activity/Status Section */}
                <Col xs={24} lg={8}>
                    <Space direction="vertical" style={{ width: '100%' }} size={16}>
                        {/* Performance Metrics */}
                        <Card title="서비스 성과 지표" bordered={false}>
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <Text>고객 만족도</Text>
                                    <Text strong type="success">92%</Text>
                                </div>
                                <Progress percent={92} status="success" showInfo={false} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <Text>응답 시간</Text>
                                    <Text strong style={{ color: '#faad14' }}>78%</Text>
                                </div>
                                <Progress percent={78} strokeColor="#faad14" showInfo={false} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <Text>작업 완료율</Text>
                                    <Text strong type="success">85%</Text>
                                </div>
                                <Progress percent={85} status="success" showInfo={false} />
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <Text>시스템 가동률</Text>
                                    <Text strong type="success">99.9%</Text>
                                </div>
                                <Progress percent={99.9} status="success" showInfo={false} />
                            </div>
                        </Card>

                        {/* Recent Activities (Mock) */}
                        <Card title="최근 주요 활동" bordered={false}>
                            <ul style={{ paddingLeft: 20, margin: 0 }}>
                                <li style={{ marginBottom: 8 }}><Text>정기 서비스 요청 (강남구)</Text> <Text type="secondary" style={{ fontSize: 12 }}>2024-01-20</Text></li>
                                <li style={{ marginBottom: 8 }}><Text>긴급 방역 요청 (서초구)</Text> <Text type="secondary" style={{ fontSize: 12 }}>2024-01-19</Text></li>
                                <li><Text>1:1 문의 접수 (시스템)</Text> <Text type="secondary" style={{ fontSize: 12 }}>2024-01-18</Text></li>
                            </ul>
                        </Card>
                    </Space>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col span={24}>
                    <Card title="지역별 작업자 현황" bordered={false}>
                        <Table
                            columns={workerColumns}
                            dataSource={workerStatusData}
                            pagination={false}
                            size="small"
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPageV2;
