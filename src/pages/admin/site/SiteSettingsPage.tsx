import React, { useEffect, useState } from 'react';
import { Button, Card, Tabs, Typography, message, Select, Space, Spin } from 'antd';
import { useAuthStore } from '../../../store/useAuthStore';
import SitePolicyEditor from '../../../components/site/SitePolicyEditor';
import apiClient from '../../../services/apiClient';

const { Title } = Typography;
const { Option } = Select;

interface ShopInfo {
    shopKey: number;
    siteCd: string;
    shopName: string;
}

interface SitePolicy {
    siteCd: string;
    termsOfUse: string;
    privacyPolicy: string;
    legalNotice: string;
    footerInfo: string;
}

const SiteSettingsPage: React.FC = () => {
    const { member, isMaster, isScm } = useAuthStore();
    const [sites, setSites] = useState<ShopInfo[]>([]);
    const [selectedSiteCd, setSelectedSiteCd] = useState<string>('');
    const [policy, setPolicy] = useState<SitePolicy>({
        siteCd: '',
        termsOfUse: '',
        privacyPolicy: '',
        legalNotice: '',
        footerInfo: ''
    });
    const [loading, setLoading] = useState(false);

    // Fetch Sites (MASTER only) or Set default site (ADMIN)
    useEffect(() => {
        const fetchSites = async () => {
            try {
                if (isMaster()) {
                    const response = await apiClient.get('/api/v1/admin/sites/');
                    setSites(response.data);
                    if (response.data.length > 0) {
                        setSelectedSiteCd(response.data[0].siteCd);
                    }
                } else {
                    fetchPolicy();
                }
            } catch (error) {
                console.error("Failed to fetch sites", error);
                message.error("사이트 목록을 불러오지 못했습니다.");
            }
        };

        if (member) fetchSites();
    }, [member]); // Depend on member to ensure auth is ready

    // Fetch Policy when selectedSiteCd changes
    useEffect(() => {
        if (selectedSiteCd) {
            fetchPolicy(selectedSiteCd);
        }
    }, [selectedSiteCd]);

    const fetchPolicy = async (siteCd?: string) => {
        setLoading(true);
        try {
            const url = siteCd ? `/api/v1/admin/sites/policy/${siteCd}` : '/api/v1/admin/sites/policy';
            const response = await apiClient.get(url);
            setPolicy(response.data);
            if (!selectedSiteCd && response.data.siteCd) {
                setSelectedSiteCd(response.data.siteCd);
            }
        } catch (error) {
            console.error("Failed to fetch policy", error);
            message.error("정책 정보를 불러오는데 실패했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!permissionCheck()) return;

        try {
            const url = `/api/v1/admin/sites/policy/${selectedSiteCd}`;
            await apiClient.put(url, policy);
            message.success('저장되었습니다.');
        } catch (error) {
            console.error("Save failed", error);
            message.error('저장에 실패했습니다.');
        }
    };

    const permissionCheck = () => {
        if (isScm()) {
            message.warning('권한이 없습니다.');
            return false;
        }
        return true;
    };

    if (!member) return <div>로그인이 필요합니다.</div>;

    const tabItems = [
        { key: 'terms', label: '이용약관', children: <SitePolicyEditor value={policy.termsOfUse} onChange={(val: string) => setPolicy({ ...policy, termsOfUse: val })} /> },
        { key: 'privacy', label: '개인정보처리방침', children: <SitePolicyEditor value={policy.privacyPolicy} onChange={(val: string) => setPolicy({ ...policy, privacyPolicy: val })} /> },
        { key: 'legal', label: '법적고지', children: <SitePolicyEditor value={policy.legalNotice} onChange={(val: string) => setPolicy({ ...policy, legalNotice: val })} /> },
        { key: 'footer', label: '푸터 정보', children: <SitePolicyEditor value={policy.footerInfo} onChange={(val: string) => setPolicy({ ...policy, footerInfo: val })} /> }
    ];

    return (
        <div style={{ padding: '24px' }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={2} style={{ margin: 0 }}>사이트 설정 관리</Title>
                    <Button type="primary" onClick={handleSave} size="large">저장</Button>
                </div>

                {/* Site Selector for MASTER */}
                {isMaster() && (
                    <Card title="사이트 선택" size="small">
                        <Select
                            value={selectedSiteCd}
                            style={{ width: 300 }}
                            onChange={setSelectedSiteCd}
                            placeholder="사이트를 선택하세요"
                        >
                            {sites.map(site => (
                                <Option key={site.siteCd} value={site.siteCd}>{site.shopName}</Option>
                            ))}
                        </Select>
                    </Card>
                )}

                <Card>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '50px' }}>
                            <Spin size="large" />
                        </div>
                    ) : (
                        <Tabs type="card" items={tabItems} />
                    )}
                </Card>
            </Space>
        </div>
    );
};

export default SiteSettingsPage;
