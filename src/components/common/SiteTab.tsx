import React, { useEffect, useState } from 'react';
import { Radio } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import { shopService } from '@/services/admin/shop/shopService';
import type { ShopDTO } from '@/services/admin/shop/shopService';

interface SiteTabProps {
    value?: string;
    onChange: (siteCd: string) => void;
    hideAllOption?: boolean;
}

const SiteTab: React.FC<SiteTabProps> = ({ value, onChange, hideAllOption = false }) => {
    const { member } = useAuthStore();
    const [shops, setShops] = useState<ShopDTO[]>([]);

    useEffect(() => {
        const fetchShops = async () => {
            try {
                // SCM이나 MASTER인 경우 전체 상점 목록을 불러옴
                if (member?.role === 'ROLE_MASTER' || member?.role === 'ROLE_SCM') {
                    const response = await shopService.getList();
                    const shopList = response.data?.data?.data || response.data?.data || response.data; // Depending on actual response structure
                    if (Array.isArray(shopList)) {
                        setShops(shopList);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch shop list:', error);
            }
        };

        fetchShops();
    }, [member]);

    // ADMIN 역할인 경우 탭 전체를 렌더링하지 않음 (본인 사이트만 관리하므로 숨김)
    if (member?.role === 'ROLE_ADMIN') {
        return null; // CSS Hide 대신 아예 렌더링을 하지 않아 사이트간 전환 방지
    }

    return (
        <div style={{ marginBottom: 16 }}>
            <Radio.Group
                value={value}
                onChange={(e) => onChange(e.target.value)}
                optionType="button"
                buttonStyle="solid"
            >
                {/* 전체를 보는 옵션은 요구사항에 따라 존재하지 않을 수 있으나 기본값으로 필요 시 추가 가능 */}
                {!hideAllOption && <Radio.Button value="">전체보기(All)</Radio.Button>}
                {shops.map((shop) => (
                    <Radio.Button key={shop.siteCd} value={shop.siteCd}>
                        {shop.shopName}
                    </Radio.Button>
                ))}
            </Radio.Group>
        </div>
    );
};

export default SiteTab;
