import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from './pages/auth/LoginPage';
import ScmSignupForm from './components/auth/ScmSignupForm';
import DashboardPageV2 from './pages/admin/DashboardPageV2';
import ShopListPage from './pages/admin/shop/ShopListPage';
import ShopRegisterPage from './pages/admin/shop/ShopRegisterPage';
import MemberListPage from './pages/admin/members/MemberListPage';
import ManagerListPage from './pages/admin/members/ManagerListPage';
import NoticeListPage from './pages/admin/contents/NoticeListPage';
import FaqListPage from './pages/admin/contents/FaqListPage';
import BannerListPage from './pages/admin/display/BannerListPage';
import PopupListPage from './pages/admin/display/PopupListPage';
import InquiryListPage from './pages/admin/support/InquiryListPage';
import CodeListPage from './pages/admin/system/CodeListPage';
import TermsManagePage from './pages/admin/system/TermsManagePage';
import SiteSettingsPage from './pages/admin/site/SiteSettingsPage';
import AccessDeniedPage from './pages/error/AccessDeniedPage';
import CategoryManagement from './pages/admin/product/category/CategoryManagement';
import MainLayout from './layouts/MainLayout';
import { useAuthStore } from './store/useAuthStore';

const queryClient = new QueryClient();

// Auth Guard with Role Checking
const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
  const { isAuthenticated, member } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && member && !allowedRoles.includes(member.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1890ff',
            borderRadius: 6,
          },
        }}
      >
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup/scm" element={<ScmSignupForm />} />
            <Route path="/403" element={<AccessDeniedPage />} />

            {/* Protected Routes (Authenticated) */}
            <Route element={<ProtectedRoute />}>
              {/* Admin Role Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ROLE_MASTER', 'ROLE_ADMIN']} />}>
                <Route path="/admin" element={<MainLayout />}>
                  <Route path="dashboard" element={<DashboardPageV2 />} />

                  {/* Shop Routes */}
                  <Route path="shops" element={<ShopListPage />} />
                  <Route path="shops/new" element={<ShopRegisterPage />} />
                  <Route path="shops/:id" element={<ShopRegisterPage />} />

                  {/* Member Routes */}
                  <Route path="members/users" element={<MemberListPage />} />
                  <Route path="members/biz" element={<MemberListPage />} />
                  <Route path="members/managers" element={<ManagerListPage />} />

                  {/* Product Routes */}
                  <Route path="products/categories" element={<CategoryManagement />} />
                  <Route path="products" element={<div>상품 목록 (준비중)</div>} />

                  {/* Order & Delivery Routes - Placeholder */}
                  <Route path="orders" element={<div>주문 관리 (준비중)</div>} />
                  <Route path="delivery" element={<div>배송 관리 (준비중)</div>} />

                  {/* Marketing Routes */}
                  <Route path="display/banners" element={<BannerListPage />} />
                  <Route path="display/popups" element={<PopupListPage />} />

                  {/* Customer Service Routes */}
                  <Route path="inquiries" element={<InquiryListPage />} />
                  <Route path="contents/notices" element={<NoticeListPage />} />
                  <Route path="contents/faqs" element={<FaqListPage />} />

                  {/* System Routes */}
                  <Route path="codes" element={<CodeListPage />} />
                  <Route path="system/terms" element={<TermsManagePage />} />
                  <Route path="site/settings" element={<SiteSettingsPage />} />

                  {/* Default redirect */}
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
