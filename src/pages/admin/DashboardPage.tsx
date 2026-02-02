import React from 'react';
import { Card, Col, Row, Table, Tabs, List, Tag, Typography, Avatar, Progress } from 'antd';
import { ClockCircleOutlined, CheckCircleOutlined, AlertOutlined, DollarOutlined, ToolOutlined, SyncOutlined } from '@ant-design/icons';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

const { Title, Text } = Typography;

// --- Mock Data ---
const statsData = {
    regular: { total: 152, scheduled: 32, processing: 45, completed: 75 },
    emergency: { total: 12, request: 2, processing: 5, completed: 5 }
};

const monthlySeries = [
    { name: '정기 서비스', data: [31, 40, 28, 51, 42, 109, 100] },
    { name: '긴급 서비스', data: [11, 32, 45, 32, 34, 52, 41] }
];

const salesSeries = [83]; // 83% collection rate

const workerData = [
    { key: '1', region: '서울 강남', cleaning: 5, pestControl: 2, maintenance: 3 },
    { key: '2', region: '서울 서초', cleaning: 4, pestControl: 1, maintenance: 2 },
    { key: '3', region: '경기 성남', cleaning: 6, pestControl: 3, maintenance: 4 },
    { key: '4', region: '경기 수원', cleaning: 3, pestControl: 2, maintenance: 2 },
];

const workerColumns = [
    { title: '지역', dataIndex: 'region', key: 'region', render: (text: string) => <Text strong>{text}</Text> },
    { title: '청소', dataIndex: 'cleaning', key: 'cleaning', render: (v: number) => <Tag color="blue">{v}</Tag> },
    { title: '방역', dataIndex: 'pestControl', key: 'pestControl', render: (v: number) => <Tag color="green">{v}</Tag> },
    { title: '유지보수', dataIndex: 'maintenance', key: 'maintenance', render: (v: number) => <Tag color="orange">{v}</Tag> },
];

const generateList = (prefix: string) => Array(5).fill(null).map((_, i) => ({
    title: `${prefix} 요청사항입니다. (${i + 1})`,
    date: `2024-01-${20 - i}`,
    status: i === 0 ? 'NEW' : 'DONE'
}));

// --- Custom Components ---

const StatusItem = ({ label, value, color, icon }: any) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
        <div style={{ marginBottom: 4, color: color, fontSize: 16 }}>{icon}</div>
        <div style={{ color: '#6b7280', fontSize: 12, marginBottom: 2 }}>{label}</div>
        <div style={{ color: '#111827', fontSize: 16, fontWeight: 600 }}>{value}</div>
    </div>
);

const DetailedStatCard = ({ title, totalValue, data, type }: any) => {
    const isRegular = type === 'regular';
    const mainColor = isRegular ? '#6366f1' : '#f43f5e';
    const mainIcon = isRegular ? <ToolOutlined /> : <AlertOutlined />;

    return (
        <Card variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }} styles={{ body: { padding: '20px 24px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                    <Text type="secondary" style={{ fontSize: 14 }}>{title}</Text>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                        <Title level={2} style={{ margin: 0, fontWeight: 700 }}>{totalValue}</Title>
                        <Tag color={isRegular ? 'blue' : 'red'}>Total</Tag>
                    </div>
                </div>
                <div style={{ 
                    width: 48, height: 48, borderRadius: 12, 
                    backgroundColor: `${mainColor}20`, color: mainColor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24
                }}>
                    {mainIcon}
                </div>
            </div>
            
            <div style={{ backgroundColor: '#f9fafb', borderRadius: 12, padding: '16px', display: 'flex', justifyContent: 'space-around' }}>
                <StatusItem label={isRegular ? "예정" : "신청"} value={data.scheduled || data.request} color="#3b82f6" icon={<ClockCircleOutlined />} />
                <div style={{ width: 1, backgroundColor: '#e5e7eb' }} />
                <StatusItem label="진행중" value={data.processing} color="#ef4444" icon={<SyncOutlined spin />} />
                <div style={{ width: 1, backgroundColor: '#e5e7eb' }} />
                <StatusItem label="완료" value={data.completed} color="#10b981" icon={<CheckCircleOutlined />} />
            </div>
        </Card>
    );
};

const SalesCard = () => (
    <Card variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }} styles={{ body: { padding: '20px 24px' } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
                <Text type="secondary" style={{ fontSize: 14 }}>1월 매출 현황</Text>
                <Title level={2} style={{ margin: 0, fontWeight: 700 }}>1.5억</Title>
            </div>
            <div style={{ 
                width: 48, height: 48, borderRadius: 12, 
                backgroundColor: '#f59e0b20', color: '#f59e0b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24
            }}>
                <DollarOutlined />
            </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '12px 16px' }}>
            <div>
                <Text type="secondary" style={{ fontSize: 12 }}>수금률</Text>
                <div style={{ color: '#10b981', fontWeight: 700, fontSize: 18 }}>83.3%</div>
            </div>
             <Progress type="circle" percent={83.3} width={40} format={() => ''} strokeColor="#10b981" />
        </div>
    </Card>
);

const DashboardPage: React.FC = () => {
    // Chart Options
    const areaChartOptions: ApexOptions = {
        chart: { type: 'area', toolbar: { show: false }, fontFamily: 'Pretendard, sans-serif' },
        colors: ['#6366f1', '#f43f5e'],
        fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.3, stops: [0, 90, 100] } },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        xaxis: { categories: ['1일', '5일', '10일', '15일', '20일', '25일', '30일'], axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { show: false },
        grid: { show: true, borderColor: '#f3f4f6', strokeDashArray: 4 },
        tooltip: { theme: 'light' },
        legend: { position: 'top', horizontalAlign: 'right' }
    };

    const donutChartOptions: ApexOptions = {
        chart: { type: 'radialBar', fontFamily: 'Pretendard, sans-serif' },
        plotOptions: {
            radialBar: {
                hollow: { size: '65%' },
                dataLabels: {
                    name: { show: true, color: '#888', fontSize: '14px', offsetY: -10 },
                    value: { show: true, color: '#111', fontSize: '30px', fontWeight: 700, offsetY: 10 }
                }
            }
        },
        labels: ['수금률'],
        colors: ['#10b981'],
        stroke: { lineCap: 'round' }
    };

    // Tab Render
    const renderList = (type: string) => {
        const prefixMap: Record<string, string> = {
            service: '정기 서비스',
            emergency: '긴급 서비스',
            cs: 'C/S',
            inquiry: '1:1 문의',
            consumable: '소모품'
        };
        const data = generateList(prefixMap[type] || '서비스');
        const colorMap: Record<string, string> = { service: '#6366f1', emergency: '#f43f5e', cs: '#f59e0b', inquiry: '#8b5cf6', consumable: '#10b981' };
        
        return (
            <List
                itemLayout="horizontal"
                dataSource={data}
                renderItem={(item) => (
                    <List.Item style={{ padding: '12px 0' }}>
                        <List.Item.Meta
                            avatar={
                                <Avatar 
                                    style={{ backgroundColor: `${colorMap[type]}20`, color: colorMap[type] }} 
                                    icon={item.status === 'NEW' ? <ClockCircleOutlined /> : <CheckCircleOutlined />} 
                                />
                            }
                            title={<a href="#" style={{ color: '#374151', fontWeight: 500 }}>{item.title}</a>}
                            description={<Text type="secondary" style={{ fontSize: 12 }}>{item.date}</Text>}
                        />
                        {item.status === 'NEW' && <Tag color="error" style={{ borderRadius: 10 }}>NEW</Tag>}
                    </List.Item>
                )}
            />
        );
    };

    const tabItems = [
        { key: '1', label: '서비스 접수', children: 'service' },
        { key: '2', label: '긴급 접수', children: 'emergency' },
        { key: '3', label: 'C/S 접수', children: 'cs' },
        { key: '4', label: '1:1 문의', children: 'inquiry' },
    ];

    return (
        <div style={{ padding: '24px', backgroundColor: '#f9fafb', minHeight: '100vh' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={3} style={{ margin: 0, fontWeight: 700, color: '#111827' }}>통합 대시보드</Title>
                <Text type="secondary">금일 서비스 현황 및 주요 지표를 한눈에 확인하세요.</Text>
            </div>
            
            {/* 1. 상단 통계 카드 (Status Detail 포함) */}
            <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                <Col xs={24} md={12} lg={8}>
                    <DetailedStatCard 
                        title="금일 정기 서비스 현황" 
                        totalValue={statsData.regular.total} 
                        data={statsData.regular} 
                        type="regular" 
                    />
                </Col>
                <Col xs={24} md={12} lg={8}>
                    <DetailedStatCard 
                        title="금일 긴급 서비스 현황" 
                        totalValue={statsData.emergency.total} 
                        data={statsData.emergency} 
                        type="emergency" 
                    />
                </Col>
                <Col xs={24} md={24} lg={8}>
                    <SalesCard />
                </Col>
            </Row>

            {/* 2. 메인 차트 및 매출 상세 */}
            <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                <Col xs={24} lg={16}>
                    <Card title="월간 서비스 추이" variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
                         <Chart options={areaChartOptions} series={monthlySeries} type="area" height={350} />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="매출 상세 및 미수금" variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
                         <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                             <Chart options={donutChartOptions} series={salesSeries} type="radialBar" height={280} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f9fafb', borderRadius: 8 }}>
                                <Text>계약 총액</Text>
                                <Text strong>1.5억</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#ecfdf5', borderRadius: 8 }}>
                                <Text style={{ color: '#059669' }}>수금액</Text>
                                <Text strong style={{ color: '#059669' }}>1.25억</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#fff1f2', borderRadius: 8 }}>
                                <Text style={{ color: '#e11d48' }}>미수금액</Text>
                                <Text strong style={{ color: '#e11d48' }}>0.25억</Text>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 3. 하단 섹션 */}
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={10}>
                    <Card title="지역별 작업자 현황" variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%', overflow: 'hidden' }}>
                        <Table 
                            columns={workerColumns} 
                            dataSource={workerData} 
                            pagination={false} 
                            size="middle"
                            rowClassName={() => 'editable-row'}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={14}>
                    <Card title="주요 접수 내역" variant="borderless" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
                        <Tabs 
                            defaultActiveKey="1" 
                            items={tabItems.map(item => ({
                                key: item.key,
                                label: item.label,
                                children: renderList(item.children as string)
                            }))}
                            tabBarStyle={{ marginBottom: 16 }}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
