import React, { useState } from 'react';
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
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import ctsoIcon from '../assets/ctso_ico.png';

const { Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
  
  const navigate = useNavigate();
  const location = useLocation();
  const { member, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Master Menu Items
  // Role-based Menu Filtering Logic
  const menuItems = [
    // 0. 대시보드 (Dashboard)
    {
      key: '/admin/dashboard',
      label: '대시보드',
      icon: <DashboardOutlined />,
      onClick: () => navigate('/admin/dashboard'),
      requiredRoles: ['ROLE_MASTER']
    },
    // 1. 업무 관리 (Work Management)
    {
      key: 'work',
      label: '업무 관리',
      icon: <CalendarOutlined />,
      requiredRoles: ['ROLE_MASTER'],
      children: [
        { key: '/admin/schedules', label: '스케줄 관리', onClick: () => navigate('/admin/schedules') },
        { key: '/admin/services', label: '서비스 접수 관리', onClick: () => navigate('/admin/services') },
        { key: '/admin/inspections', label: '점검 관리', onClick: () => navigate('/admin/inspections') },
        
        // { key: '/admin/assets', label: '시설(자산) 관리', onClick: () => navigate('/admin/assets') },

      ],
    },
    // 2. 정산 관리 (Billing Management)
    {
      key: '/admin/billing',
      label: '정산 관리',
      icon: <DollarOutlined />,
      onClick: () => navigate('/admin/billing'),
      requiredRoles: ['ROLE_MASTER']
    },
    // 3. 회원 관리 (Member Management)
    {
      key: 'members',
      label: '회원 관리',
      icon: <TeamOutlined />,
      requiredRoles: ['ROLE_MASTER'],
      children: [
        { key: '/admin/members', label: '회원 관리', onClick: () => navigate('/admin/members?role=ROLE_USER') }, // General members
        { key: '/admin/members/assets', label: '계약/시설 관리', onClick: () => navigate('/admin/members/assets') }
      ],
    },
    // 4. 일반 관리 (General Management)
    {
      key: 'general',
      label: '일반 관리',
      icon: <AppstoreOutlined />,
      requiredRoles: ['ROLE_MASTER'],
      children: [
        { key: '/admin/display/banners', label: '배너 관리', onClick: () => navigate('/admin/display/banners') },
        { key: '/admin/display/popups', label: '팝업 관리', onClick: () => navigate('/admin/display/popups') },
        { key: '/admin/contents', label: '컨텐츠 관리', onClick: () => navigate('/admin/contents') },
        { key: '/admin/inquiries', label: '문의 관리', onClick: () => navigate('/admin/inquiries') },
      ],
    },
    // 5. 환경 설정 (Configuration)
    {
      key: 'config',
      label: '환경 설정',
      icon: <SettingOutlined />,
      requiredRoles: ['ROLE_MASTER'],
      children: [
        { key: '/admin/system/terms', label: '약관 관리', onClick: () => navigate('/admin/system/terms') },
        { 
            key: 'managers', 
            label: '관리자/담당자 관리', 
            children: [
                { key: '/admin/members/biz', label: '작업 담당자', onClick: () => navigate('/admin/members?role=ROLE_BIZ') }, // Biz logic
                { key: '/admin/members/managers', label: '현장 관리자', onClick: () => navigate('/admin/members/managers') },
                { key: '/admin/members/master', label: '총괄 관리자', onClick: () => navigate('/admin/members?role=ROLE_MASTER') },
            ]
        },
        { key: '/admin/codes', label: '코드 관리', onClick: () => navigate('/admin/codes') },
        { key: '/admin/consumables', label: '소모품 관리', onClick: () => navigate('/admin/consumables') },
        { key: '/admin/consumables/map', label: '시설-소모품 매핑', onClick: () => navigate('/admin/consumables/map') },
      ],
    },
  ];

  // Filter items based on user role
  const filteredMenuItems = menuItems.filter(item => {
    if (!item.requiredRoles) return true;
    return member && item.requiredRoles.includes(member.role);
  });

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
        {/* 1. Top Logo Area + Toggle Button */}
        {/* 1. Top Logo Area + Toggle Button */}
        <div style={{ 
            height: 80, // Increased height for better spacing
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: '0 24px', // Increased padding
        }}>
            {!collapsed ? (
                <>
                    <div style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start', // Align left more naturally
                        flex: 1, 
                        transition: 'all 0.2s',
                        marginRight: 16
                    }}>
                        <img 
                            src={ctsoIcon} 
                            alt="CTSO" 
                            style={{ 
                                height: 50, // Increased logo size
                                width: 'auto',
                                objectFit: 'contain' 
                            }} 
                        />
                    </div>
                    
                    <Button
                        type="text"
                        icon={<MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            fontSize: '16px',
                            width: 32,
                            height: 32,
                            color: '#999' // Softer toggle button color
                        }}
                    />
                </>
            ) : (
                <Button
                    type="text"
                    icon={<MenuUnfoldOutlined />}
                    onClick={() => setCollapsed(!collapsed)}
                    style={{
                        fontSize: '16px',
                        width: 32,
                        height: 32,
                        color: '#999'
                    }}
                />
            )}
        </div>

        {/* 2. User Info Section */}
        <div style={{ 
            padding: collapsed ? '16px' : '0 24px 24px 24px', // Adjusted padding
            display: 'flex', 
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderBottom: '1px solid #f0f0f0',
            marginBottom: 8
        }}>
            <Dropdown menu={{ items: [
                { key: '1', label: '내 정보', icon: <UserOutlined /> },
                { type: 'divider' },
                { key: '2', label: '로그아웃', icon: <LogoutOutlined />, onClick: handleLogout, danger: true },
            ] }} placement="bottomCenter">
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
                            <span style={{ fontSize: 15, color: '#555', fontWeight: 600 }}> {/* Darker gray, slightly bolder */}
                                {member?.memberName || '관리자'} 
                                <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 2 }}>님</span> {/* Lighter '님' */}
                            </span>
                            <CaretDownFilled style={{ fontSize: 10, color: '#aaa', marginTop: 2 }} />
                        </>
                    ) : (
                        <UserOutlined style={{ fontSize: 18, color: '#666' }} />
                    )}
                </div>
            </Dropdown>
        </div>

        {/* 3. Menu Section */}
        <Menu
          mode="inline"
          defaultSelectedKeys={[location.pathname]}
          defaultOpenKeys={['work', 'members', 'general', 'config']}
          items={filteredMenuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      
      {/* Content Area */}
      <Layout>
        <Content
          style={{
            margin: location.pathname === '/admin/dashboard' ? '0' : '24px 16px',
            padding: location.pathname === '/admin/dashboard' ? 0 : 24,
            minHeight: 280,
            background: location.pathname === '/admin/dashboard' ? 'transparent' : colorBgContainer,
            borderRadius: location.pathname === '/admin/dashboard' ? 0 : borderRadiusLG,
            overflow: location.pathname === '/admin/dashboard' ? 'hidden' : 'visible'
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
