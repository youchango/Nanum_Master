import React, { useEffect, useState } from 'react';
import { Button, Card, Tabs, Typography, message, Space, Spin } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import SitePolicyEditor from '@/components/site/SitePolicyEditor';
import SiteTab from '@/components/common/SiteTab';
import { siteService } from '@/services/admin/site/siteService';
import type { SitePolicyDTO } from '@/services/admin/site/siteService';

const { Title } = Typography;

const SiteSettingsPage: React.FC = () => {
    const { member, isScm } = useAuthStore();
    const [selectedSiteCd, setSelectedSiteCd] = useState<string>('');
    const [policy, setPolicy] = useState<SitePolicyDTO>({
        siteCd: '',
        termsOfUse: '',
        privacyPolicy: '',
        legalNotice: '',
        footerInfo: ''
    });
    const [loading, setLoading] = useState(false);

    // `selectedSiteCd`가 변경될 때마다 정책 정보 갱신
    useEffect(() => {
        if (selectedSiteCd) {
            fetchPolicy(selectedSiteCd);
        } else {
            // ROLE_ADMIN이거나 초기 상태일 때, 내 소속 사이트의 정책 1번 호출.
            fetchPolicy();
        }
    }, [selectedSiteCd]);

    const fetchPolicy = async (siteCd?: string) => {
        setLoading(true);
        try {
            const response = siteCd ? await siteService.getPolicyBySiteCd(siteCd) : await siteService.getMyPolicy();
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
            await siteService.updatePolicy(selectedSiteCd, policy);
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
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={2} style={{ margin: 0 }}>사이트 설정 관리</Title>
                    <Button type="primary" onClick={handleSave} size="large">저장</Button>
                </div>

                {/* SiteTab 연동 (MASTER/SCM 역할일 때 탭이 표시되며 ADMIN은 내부에서 렌더링 X) */}
                <SiteTab
                    value={selectedSiteCd}
                    onChange={setSelectedSiteCd}
                    hideAllOption={true}
                />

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
