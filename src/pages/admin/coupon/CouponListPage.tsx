import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Space, Tag, Typography, Select, Input, App, Flex } from 'antd';
import { PlusOutlined, SearchOutlined, SendOutlined } from '@ant-design/icons';
import { couponService, type CouponResponse } from '@/services/admin/coupon/couponService';
import CouponFormModal from './components/CouponFormModal';
import CouponIssueModal from './components/CouponIssueModal';
import SiteTab from '@/components/common/SiteTab';
import { useAuthStore } from '@/store/useAuthStore';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const CouponListPage: React.FC = () => {
    const [coupons, setCoupons] = useState<CouponResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const { message } = App.useApp();
    const { member } = useAuthStore();
    
    // active site tab
    const [activeTab, setActiveTab] = useState('');

    // search state
    const [searchType, setSearchType] = useState('ALL');
    const [keyword, setKeyword] = useState('');

    // modal state
    const [isFormModalVisible, setIsFormModalVisible] = useState(false);
    const [isIssueModalVisible, setIsIssueModalVisible] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState<CouponResponse | null>(null);

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const params: any = {
                siteCd: activeTab || undefined
            };
            if (searchType !== 'ALL') params.searchTargetMemberType = searchType;
            if (keyword) params.searchKeyword = keyword;

            const data = await couponService.getCoupons(params);
            setCoupons(data);
        } catch (error) {
            message.error('쿠폰 목록을 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, [activeTab]);

    const handleSearch = () => {
        fetchCoupons();
    };

    const handleOpenIssueModal = (coupon: CouponResponse) => {
        setSelectedCoupon(coupon);
        setIsIssueModalVisible(true);
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            align: 'center' as const,
            width: 80,
        },
        {
            title: '대상 등급',
            dataIndex: 'targetMemberType',
            key: 'targetMemberType',
            align: 'center' as const,
            width: 100,
            render: (type: string) => {
                const map: Record<string, { color: string; label: string }> = {
                    'ALL': { color: 'default', label: '전체' },
                    'U': { color: 'blue', label: '일반' },
                    'B': { color: 'purple', label: '기업' },
                    'V': { color: 'green', label: '보훈' },
                };
                return <Tag color={map[type]?.color || 'default'}>{map[type]?.label || type}</Tag>;
            }
        },
        {
            title: '쿠폰명',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <Text strong>{text}</Text>
        },
        {
            title: '해택',
            key: 'discount',
            render: (_: any, record: CouponResponse) => (
                <Text type="success" strong>
                    {record.discountType === 'FIXED'
                        ? `${record.discountValue.toLocaleString()}원 할인`
                        : `${record.discountValue}% 할인 (최대 ${record.maxDiscount?.toLocaleString() || '제한없음'}원)`}
                </Text>
            )
        },
        {
            title: '최주문액',
            dataIndex: 'minOrderPrice',
            key: 'minOrderPrice',
            align: 'right' as const,
            render: (val: number) => val > 0 ? `${val.toLocaleString()}원` : '제한 없음'
        },
        {
            title: '유효기간',
            key: 'validity',
            align: 'center' as const,
            render: (_: any, record: CouponResponse) => (
                <div style={{ fontSize: '12px', color: '#666' }}>
                    <div>{dayjs(record.validStartDate).format('YYYY-MM-DD')}</div>
                    <div>~ {dayjs(record.validEndDate).format('YYYY-MM-DD')}</div>
                </div>
            )
        },
        {
            title: '발급 내역',
            key: 'issueStatus',
            align: 'center' as const,
            render: (_: any, record: CouponResponse) => (
                <div>
                    <div><Text type="secondary">발급:</Text> <Text strong>{record.issueCount}</Text></div>
                    {record.issueLimit && <div><Text type="secondary">잔여:</Text> {record.issueLimit - record.issueCount}</div>}
                    <div style={{ fontSize: '12px' }}>(1인: {record.memberIssueLimit}매)</div>
                </div>
            )
        },
        {
            title: '관리',
            key: 'action',
            align: 'center' as const,
            width: 120,
            render: (_: any, record: CouponResponse) => (
                <Space size="middle">
                    <Button
                        type="primary"
                        size="small"
                        icon={<SendOutlined />}
                        onClick={() => handleOpenIssueModal(record)}
                    >
                        지급
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <Flex vertical style={{ width: '100%' }} gap="large">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title level={4} style={{ margin: 0 }}>쿠폰 관리 및 발급</Title>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    style={{ background: '#52c41a' }}
                    onClick={() => {
                        // MASTER/SCM인 경우 사이트 선택 유효성 검사
                        if ((member?.type === 'MASTER' || member?.type === 'SCM') && !activeTab) {
                            message.warning('쿠폰을 등록할 사이트 탭을 먼저 선택해 주세요.');
                            return;
                        }
                        setIsFormModalVisible(true);
                    }}
                >
                    새 쿠폰 등록
                </Button>
            </div>

            <SiteTab 
                value={activeTab} 
                onChange={(siteCd) => {
                    setActiveTab(siteCd);
                }} 
            />

            <Card variant="borderless" styles={{ body: { padding: '20px' } }} style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <Space size="middle" style={{ marginBottom: 16 }}>
                    <Select value={searchType} onChange={setSearchType} style={{ width: 120 }}>
                        <Option value="ALL">전체 등급</Option>
                        <Option value="U">일반회원 (U)</Option>
                        <Option value="B">기업회원 (B)</Option>
                        <Option value="V">보훈회원 (V)</Option>
                    </Select>
                    <Input
                        placeholder="쿠폰명 검색"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        onPressEnter={handleSearch}
                        style={{ width: 250 }}
                    />
                    <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                        검색
                    </Button>
                </Space>

                <Table
                    columns={columns}
                    dataSource={coupons}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 15 }}
                />
            </Card>

            <CouponFormModal
                visible={isFormModalVisible}
                onCancel={() => setIsFormModalVisible(false)}
                onSuccess={() => {
                    setIsFormModalVisible(false);
                    fetchCoupons();
                }}
                siteCd={member?.type === 'ADMIN' ? member.siteCd : activeTab}
            />

            {selectedCoupon && (
                <CouponIssueModal
                    visible={isIssueModalVisible}
                    coupon={selectedCoupon}
                    onCancel={() => setIsIssueModalVisible(false)}
                    onSuccess={() => {
                        setIsIssueModalVisible(false);
                        fetchCoupons();
                    }}
                />
            )}
        </Flex>
    );
};

export default CouponListPage;
