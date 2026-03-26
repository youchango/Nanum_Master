import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Dropdown, theme } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  CaretDownFilled,
  DashboardOutlined,
  CalendarOutlined,
  DollarOutlined,
  TeamOutlined,
  AppstoreOutlined,
  SettingOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

const { Sider, Content } = Layout;

/**
 * 관리자 레이아웃 컴포넌트
 * 사이드바 메뉴, 헤더 유저 정보, 콘텐츠 영역을 관리합니다.
 */
const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const navigate = useNavigate();
  const location = useLocation();
  const { member, logout } = useAuthStore();

  // 아코디언 메뉴를 위한 상태 (현재 열려있는 메뉴 그룹 키)
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  // 메뉴 항목 정의
  const menuItems = [
    {
      key: '/admin/dashboard',
      label: '대시보드',
      icon: <DashboardOutlined />,
      onClick: () => navigate('/admin/dashboard'),
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN']
    },
    {
      key: 'shops',
      label: '상점 관리',
      icon: <AppstoreOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/shops', label: '상점 목록', onClick: () => navigate('/admin/shops') },
      ],
    },
    {
      key: 'members',
      label: '회원 관리',
      icon: <TeamOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/members/list', label: '회원 목록', onClick: () => navigate('/admin/members/list') },
        { key: '/admin/members/managers', label: '관리자 관리', onClick: () => navigate('/admin/members/managers') },
      ],
    },
    {
      key: 'products',
      label: '상품 관리',
      icon: <AppstoreOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/products', label: '상품 목록', onClick: () => navigate('/admin/products') },
        { key: '/admin/product-sites', label: '상품 가격 관리', requiredRoles: ['ROLE_MASTER'], onClick: () => navigate('/admin/product-sites') },
        { key: '/admin/products/categories', label: '카테고리 관리', onClick: () => navigate('/admin/products/categories') },
      ],
    },
    {
      key: 'orders',
      label: '주문/배송',
      icon: <CalendarOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/orders', label: '주문 관리', onClick: () => navigate('/admin/orders') },
        { key: '/admin/delivery', label: '배송 관리', onClick: () => navigate('/admin/delivery') },
      ],
    },
    {
      key: 'payments',
      label: '결제 관리',
      icon: <DollarOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        // { key: '/admin/payments', label: '결제 목록', onClick: () => navigate('/admin/payments') },
        { key: '/admin/payments/cash-receipts', label: '현금영수증 신청', onClick: () => navigate('/admin/payments/cash-receipts') },
        { key: '/admin/payments/tax-invoices', label: '세금계산서 신청', onClick: () => navigate('/admin/payments/tax-invoices') }
      ],
    },
    {
      key: 'inout',
      label: '입출고 관리',
      icon: <SwapOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/inout/inbound', label: '입고 관리', onClick: () => navigate('/admin/inout/inbound') },
        { key: '/admin/inout/outbound', label: '출고 관리', onClick: () => navigate('/admin/inout/outbound') },
        { key: '/admin/inout/status', label: '입출고 현황', onClick: () => navigate('/admin/inout/status') },
      ],
    },
    {
      key: 'marketing',
      label: '마케팅',
      icon: <DollarOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/coupons', label: '쿠폰 관리', onClick: () => navigate('/admin/coupons') },
        { key: '/admin/display/banners', label: '배너 관리', onClick: () => navigate('/admin/display/banners') },
        { key: '/admin/display/popups', label: '팝업 관리', onClick: () => navigate('/admin/display/popups') },
      ],
    },
    {
      key: 'cs',
      label: '고객센터',
      icon: <AppstoreOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/inquiries', label: '1:1 문의', onClick: () => navigate('/admin/inquiries') },
        { key: '/admin/contents/notices', label: '공지사항 / FAQ', onClick: () => navigate('/admin/contents/notices') },
      ],
    },
    {
      key: 'authority',
      label: '메뉴/권한 설정',
      icon: <SettingOutlined />,
      requiredRoles: ['ROLE_MASTER'],
      children: [
        { key: '/admin/manager/auth-groups', label: '권한 관리', onClick: () => navigate('/admin/manager/auth-groups') },
        { key: '/admin/manager/menus', label: '메뉴 관리', onClick: () => navigate('/admin/manager/menus') },
      ],
    },
    {
      key: 'config',
      label: '시스템 설정',
      icon: <SettingOutlined />,
      requiredRoles: ['ROLE_MASTER', 'ROLE_SCM', 'ROLE_ADMIN'],
      children: [
        { key: '/admin/codes', label: '코드 관리', onClick: () => navigate('/admin/codes') },
        { key: '/admin/system/settings', label: '정책/약관 관리', onClick: () => navigate('/admin/system/settings') },
      ],
    },
  ];

  // 페이지 이동 시 스크롤 최상단 고정 및 아코디언 메뉴 상태 동기화
  useEffect(() => {
    window.scrollTo(0, 0);

    // 현재 경로에 해당하는 부모 메뉴 그룹 찾기
    const currentPath = location.pathname;
    const parentMenu = menuItems.find(item =>
      item.children?.some(child => child.key === currentPath)
    );

    if (parentMenu) {
      setOpenKeys([parentMenu.key]);
    }
  }, [location.pathname]);

  // 아코디언 방식 동작 (하나의 그룹만 열리도록 제어)
  const onOpenChange = (keys: string[]) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    const rootMenuKeys = menuItems.filter(item => item.children).map(item => item.key);

    if (latestOpenKey && rootMenuKeys.indexOf(latestOpenKey) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 권한에 따른 메뉴 필터링 및 불필요한 속성 제거
  const filterAndCleanMenuItems = (items: any[]): any[] => {
    return items
      .filter(item => {
        if (!item.requiredRoles) return true;
        return member && item.requiredRoles.includes(member.role);
      })
      .map(item => {
        const { requiredRoles, children, ...rest } = item;
        const cleanedItem = { ...rest };
        if (children) {
          cleanedItem.children = filterAndCleanMenuItems(children);
        }
        return cleanedItem;
      });
  };

  const filteredMenuItems = filterAndCleanMenuItems(menuItems);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        width={250}
        style={{
          borderRight: '1px solid #f0f0f0',
        }}
      >
        {/* 상단 로고 및 토글 버튼 */}
        <div style={{
          height: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: '0 24px',
        }}>
          {!collapsed ? (
            <>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                flex: 1,
                transition: 'all 0.2s',
                marginRight: 16
              }}>
                <span style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#1890ff',
                  letterSpacing: '-0.5px'
                }}>
                  NANUM
                </span>
              </div>
              <Button
                type="text"
                icon={<MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{ fontSize: '16px', width: 32, height: 32, color: '#999' }}
              />
            </>
          ) : (
            <Button
              type="text"
              icon={<MenuUnfoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 32, height: 32, color: '#999' }}
            />
          )}
        </div>

        {/* 사용자 정보 섹션 */}
        <div style={{
          padding: collapsed ? '16px' : '0 24px 24px 24px',
          display: 'flex',
          justifyContent: collapsed ? 'center' : 'flex-start',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: 8
        }}>
          <Dropdown menu={{
            items: [
              { key: '1', label: '내 정보', icon: <UserOutlined />, onClick: () => navigate('/admin/profile') },
              { type: 'divider' },
              { key: '2', label: '로그아웃', icon: <LogoutOutlined />, onClick: handleLogout, danger: true },
            ]
          }} placement="bottom">
            <div style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 0',
              borderRadius: 6,
              transition: 'background 0.3s'
            }}>
              {!collapsed ? (
                <>
                  <span style={{ fontSize: 15, color: '#555', fontWeight: 600 }}>
                    {member?.name || '관리자'}
                    <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 2 }}>님</span>
                  </span>
                  <CaretDownFilled style={{ fontSize: 10, color: '#aaa', marginTop: 2 }} />
                </>
              ) : (
                <UserOutlined style={{ fontSize: 18, color: '#666' }} />
              )}
            </div>
          </Dropdown>
        </div>

        {/* 사이드 메뉴 (아코디언 모드) */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          openKeys={openKeys}
          onOpenChange={onOpenChange}
          items={filteredMenuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>

      {/* 콘텐츠 영역 */}
      <Layout>
        <Content
          style={{
            margin: location.pathname === '/admin/dashboard' ? '0' : '24px 16px',
            padding: location.pathname === '/admin/dashboard' ? 0 : 24,
            minHeight: 280,
            background: location.pathname === '/admin/dashboard' ? 'transparent' : colorBgContainer,
            borderRadius: location.pathname === '/admin/dashboard' ? 0 : borderRadiusLG,
            overflow: location.pathname === '/admin/dashboard' ? 'hidden' : 'auto'
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
