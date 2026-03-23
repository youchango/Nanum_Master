import React, { useEffect, useState } from 'react';
import { Button, Card, Tabs, Typography, message, Space, Spin } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import SitePolicyEditor from '@/components/site/SitePolicyEditor';
import SiteTab from '@/components/common/SiteTab';
import { siteService, type SitePolicyDTO } from '@/services/admin/system/siteService';

const { Title } = Typography;

const SiteSettingsPage: React.FC = () => {
    const { member, isScm } = useAuthStore();
    const [selectedSiteCd, setSelectedSiteCd] = useState<string>('');
    const [policy, setPolicy] = useState<SitePolicyDTO>({
        siteCd: '',
        termsOfUse: '',
        privacyPolicy: '',
        legalNotice: '',
        marketingConsent: '',
        footerInfo: ''
    });
    const [loading, setLoading] = useState(false);

    // `selectedSiteCd`가 변경될 때마다 정책 정보 갱신
    useEffect(() => {
        if (selectedSiteCd) {
            fetchPolicy(selectedSiteCd);
        } else if (member?.role === 'ROLE_ADMIN' && member?.siteCd) {
            // ROLE_ADMIN인 경우: 접속 즉시 본인 소속 사이트 렌더링
            setSelectedSiteCd(member.siteCd);
        }
        // ROLE_MASTER인 경우: 초기 접속 시 selectedSiteCd가 없으면 아무 동작도 하지 않음
    }, [selectedSiteCd, member]);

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
        { key: 'marketing', label: '마케팅활용동의', children: <SitePolicyEditor value={policy.marketingConsent} onChange={(val: string) => setPolicy({ ...policy, marketingConsent: val })} /> },
        { key: 'footer', label: '푸터 정보', children: <SitePolicyEditor value={policy.footerInfo} onChange={(val: string) => setPolicy({ ...policy, footerInfo: val })} /> }
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>사이트 정책 설정</Title>}
            actions={[
                <div key="actions" style={{ padding: '12px 24px', textAlign: 'right' }}>
                    <Button type="primary" onClick={handleSave} size="large">저장</Button>
                </div>
            ]}
        >
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                <SiteTab
                    value={selectedSiteCd}
                    onChange={setSelectedSiteCd}
                    hideAllOption={true}
                />

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Spin size="large" />
                    </div>
                ) : !selectedSiteCd ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                        <h3>사이트를 선택해주세요.</h3>
                    </div>
                ) : (
                    <Tabs type="card" items={tabItems} />
                )}
            </Space>
        </Card>
    );
};

export default SiteSettingsPage;
