import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from '@/pages/auth/LoginPage';
import ScmSignupForm from '@/components/auth/ScmSignupForm';

import DashboardPage from '@/pages/admin/DashboardPage';
import ShopListPage from '@/pages/admin/shop/ShopListPage';
import ShopRegisterPage from '@/pages/admin/shop/ShopRegisterPage';
import MemberListPage from '@/pages/admin/members/MemberListPage';
import ManagerListPage from '@/pages/admin/members/ManagerListPage';
import ProductForm from '@/pages/admin/product/ProductForm';
import ProductList from '@/pages/admin/product/ProductList';
import ProductSiteList from '@/pages/admin/product/ProductSiteList';
import OrderListPage from '@/pages/admin/order/OrderListPage';
import PaymentListPage from '@/pages/admin/payment/PaymentListPage';
import CashReceiptListPage from '@/pages/admin/payment/CashReceiptListPage';
import TaxInvoiceListPage from '@/pages/admin/payment/TaxInvoiceListPage';
import InboundListPage from '@/pages/admin/inout/InboundListPage';
import InboundFormPage from '@/pages/admin/inout/InboundFormPage';
import OutboundListPage from '@/pages/admin/inout/OutboundListPage';
import OutboundFormPage from '@/pages/admin/inout/OutboundFormPage';
import InoutStatusPage from '@/pages/admin/inout/InoutStatusPage';
import ContentListPage from '@/pages/admin/contents/ContentListPage';
import ContentFormPage from '@/pages/admin/contents/ContentFormPage';
import BannerListPage from '@/pages/admin/display/BannerListPage';
import PopupListPage from '@/pages/admin/display/PopupListPage';
import CouponListPage from '@/pages/admin/coupon/CouponListPage';
import InquiryListPage from '@/pages/admin/support/InquiryListPage';
import CodeListPage from '@/pages/admin/system/CodeListPage';
import SiteSettingsPage from '@/pages/admin/system/SiteSettingsPage';
import AccessDeniedPage from '@/pages/error/AccessDeniedPage';
import CategoryManagement from '@/pages/admin/product/category/CategoryManagement';
import ProfilePage from '@/pages/admin/profile/ProfilePage';
import AuthGroupListPage from '@/pages/admin/manager/AuthGroupListPage';
import MenuManagePage from '@/pages/admin/manager/MenuManagePage';
import AdminLayout from '@/layouts/admin/AdminLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { antdInstance } from '@/utils/antdInstance';

/**
 * Antd 인스턴스를 초기화하기 위한 헬퍼 컴포넌트
 */
const AntdInitializer: React.FC = () => {
  const { message, notification, modal } = AntdApp.useApp();

  // 인스턴스를 정적 유틸에 주입
  antdInstance.setInstances(message, notification, modal);

  return null;
};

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
        <AntdApp>
          <AntdInitializer />
          <BrowserRouter>
            <Routes>
              {/* Unprotected Routes (Common) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup/scm" element={<ScmSignupForm />} />
              <Route path="/403" element={<AccessDeniedPage />} />

              {/* Front(User) Routes (미로그인도 접근 가능한 메인/쇼핑몰) - 향후 확장 라우트 기반 */}
              {/* <Route path="/" element={<UserLayout />}>
              <Route index element={<div style={{ textAlign: 'center', marginTop: 50 }}><h2>나눔 쇼핑몰에 오신걸 환영합니다.</h2></div>} />
            </Route> */}
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Protected Routes (Authenticated Admin Only) */}
              <Route element={<ProtectedRoute allowedRoles={['ROLE_MASTER', 'ROLE_ADMIN', 'ROLE_SCM']} />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route path="dashboard" element={<DashboardPage />} />

                  {/* Shop Routes */}
                  <Route path="shops" element={<ShopListPage />} />
                  <Route path="shops/new" element={<ShopRegisterPage />} />
                  <Route path="shops/:id" element={<ShopRegisterPage />} />

                  {/* Member Routes -> 단일 라우트로 병합 */}
                  <Route path="members/list" element={<MemberListPage />} />
                  <Route path="members/managers" element={<ManagerListPage />} />

                  {/* Product Routes */}
                  <Route path="products" element={<ProductList />} />
                  <Route path="product-sites" element={<ProductSiteList />} />
                  <Route path="products/new" element={<ProductForm />} />
                  <Route path="products/:id" element={<ProductForm />} />
                  <Route path="products/categories" element={<CategoryManagement />} />

                  {/* Order & Delivery Routes */}
                  <Route path="orders" element={<OrderListPage />} />
                  <Route path="delivery" element={<div>배송 관리 (준비중)</div>} />

                  {/* Payment Routes */}
                  <Route path="payments" element={<PaymentListPage />} />
                  <Route path="payments/cash-receipts" element={<CashReceiptListPage />} />
                  <Route path="payments/tax-invoices" element={<TaxInvoiceListPage />} />

                  {/* In/Out Management Routes */}
                  <Route path="inout/inbound" element={<InboundListPage />} />
                  <Route path="inout/inbound/new" element={<InboundFormPage />} />
                  <Route path="inout/outbound" element={<OutboundListPage />} />
                  <Route path="inout/outbound/new" element={<OutboundFormPage />} />
                  <Route path="inout/status" element={<InoutStatusPage />} />

                  {/* Marketing Routes */}
                  <Route path="display/banners" element={<BannerListPage />} />
                  <Route path="display/popups" element={<PopupListPage />} />
                  <Route path="coupons" element={<CouponListPage />} />

                  {/* Customer Service Routes */}
                  <Route path="inquiries" element={<InquiryListPage />} />
                  <Route path="contents/notices" element={<ContentListPage />} />
                  <Route path="contents/faqs" element={<ContentListPage />} />
                  <Route path="contents/new" element={<ContentFormPage />} />

                  {/* System Routes */}
                  <Route path="codes" element={<CodeListPage />} />
                  <Route path="system/settings" element={<SiteSettingsPage />} />
                  <Route path="profile" element={<ProfilePage />} />

                  {/* Manager Authority & Menu Management (ROLE_MASTER ONLY in Layout) */}
                  <Route path="manager/auth-groups" element={<AuthGroupListPage />} />
                  <Route path="manager/menus" element={<MenuManagePage />} />

                  {/* Default redirect for Admin */}
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider >
  );
}

export default App;
