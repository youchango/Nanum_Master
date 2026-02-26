import React from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppstoreOutlined, HomeOutlined, ShoppingCartOutlined, UserOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/useAuthStore';

const { Header, Content, Footer } = Layout;

const UserLayout: React.FC = () => {
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, member, logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { key: '/', label: '홈', icon: <HomeOutlined />, onClick: () => navigate('/') },
        { key: '/products', label: '상품 목록', icon: <AppstoreOutlined />, onClick: () => navigate('/products') },
        // 미로그인 시 로그인, 로그인 시 마이페이지/로그아웃 등으로 동적 할당
    ];

    if (!isAuthenticated) {
        menuItems.push({ key: '/login', label: '로그인', icon: <UserOutlined />, onClick: () => navigate('/login') });
    } else {
        menuItems.push({ key: '/mypage', label: '마이페이지', icon: <UserOutlined />, onClick: () => navigate('/mypage') });
        menuItems.push({ key: '/cart', label: '장바구니', icon: <ShoppingCartOutlined />, onClick: () => navigate('/cart') });
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Header style={{ display: 'flex', alignItems: 'center', background: '#fff', padding: '0 50px', borderBottom: '1px solid #f0f0f0' }}>
                <div
                    onClick={() => navigate('/')}
                    style={{
                        fontSize: '20px',
                        fontWeight: 'bold',
                        color: '#1890ff',
                        marginRight: 'auto',
                        cursor: 'pointer'
                    }}
                >
                    NANUM
                </div>
                <Menu
                    mode="horizontal"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    style={{ flex: 1, minWidth: 0, justifyContent: 'flex-end', borderBottom: 'none' }}
                />
                {isAuthenticated && (
                    <div style={{ marginLeft: 20 }}>
                        <span style={{ marginRight: 15 }}>{member?.name}님</span>
                        <a onClick={handleLogout}>로그아웃</a>
                    </div>
                )}
            </Header>

            <Content style={{ padding: '24px 50px', background: '#f5f5f5' }}>
                <div style={{
                    background: colorBgContainer,
                    minHeight: 280,
                    padding: 24,
                    borderRadius: borderRadiusLG,
                }}>
                    <Outlet />
                </div>
            </Content>

            <Footer style={{ textAlign: 'center' }}>
                Nanum ©{new Date().getFullYear()} Created by Nanum Team
            </Footer>
        </Layout>
    );
};

export default UserLayout;
