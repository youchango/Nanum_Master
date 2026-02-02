import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import DashboardPageV2 from './pages/admin/DashboardPageV2';
import ServiceRequestListPage from './pages/admin/services/ServiceRequestListPage';
import ServiceRequestDetailPage from './pages/admin/services/ServiceRequestDetailPage';
import AssetListPage from './pages/admin/assets/AssetListPage';
import AssetFormPage from './pages/admin/assets/AssetFormPage';
import FacilityManagePage from './pages/admin/assets/FacilityManagePage';
import ScheduleListPage from './pages/admin/schedules/ScheduleListPage';
import BillingListPage from './pages/admin/billing/BillingListPage';
import MemberListPage from './pages/admin/members/MemberListPage';
import ManagerListPage from './pages/admin/members/ManagerListPage';
import InspectionListPage from './pages/admin/inspections/InspectionListPage';
import NoticeListPage from './pages/admin/contents/NoticeListPage';
import FaqListPage from './pages/admin/contents/FaqListPage';
import ContentListPage from './pages/admin/contents/ContentListPage';
import BannerListPage from './pages/admin/display/BannerListPage';
import PopupListPage from './pages/admin/display/PopupListPage';
import InquiryListPage from './pages/admin/support/InquiryListPage';
import CodeListPage from './pages/admin/system/CodeListPage';
import TermsManagePage from './pages/admin/system/TermsManagePage';
import ConsumableListPage from './pages/admin/consumables/ConsumableListPage';
import FacilityConsumableMapPage from './pages/admin/consumables/FacilityConsumableMapPage';
import AccessDeniedPage from './pages/error/AccessDeniedPage';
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
            <Route path="/403" element={<AccessDeniedPage />} />
            
            {/* Protected Routes (Authenticated) */}
            <Route element={<ProtectedRoute />}>
                {/* Admin Role Only Routes */}
                <Route element={<ProtectedRoute allowedRoles={['ROLE_MASTER']} />}>
                    <Route path="/admin" element={<MainLayout />}>
                        <Route path="dashboard" element={<DashboardPageV2 />} />
                        <Route path="dashboard-old" element={<DashboardPage />} />
                        
                        {/* Service & Asset Routes */}
                        <Route path="services" element={<ServiceRequestListPage />} />
                        <Route path="services/:serviceId" element={<ServiceRequestDetailPage />} />
                        <Route path="assets" element={<AssetListPage />} />
                        <Route path="assets/new" element={<AssetFormPage />} />
                        <Route path="assets/:id/facilities" element={<FacilityManagePage />} />
                        
                        {/* Schedule Routes */}
                        <Route path="schedules" element={<ScheduleListPage />} />

                        {/* Billing Routes */}
                        <Route path="billing" element={<BillingListPage />} />

                        {/* Member Routes */}
                        <Route path="members" element={<MemberListPage />} />
                        <Route path="members/managers" element={<ManagerListPage />} />
                        
                        {/* Inspection Routes */}
                        <Route path="inspections" element={<InspectionListPage />} />

                        {/* Content & Display Routes */}
                        <Route path="contents" element={<ContentListPage />} />
                        <Route path="contents/notices" element={<NoticeListPage />} />
                        <Route path="contents/faqs" element={<FaqListPage />} />
                        <Route path="display/banners" element={<BannerListPage />} />
                        <Route path="display/popups" element={<PopupListPage />} />

                        {/* Support Routes */}
                        <Route path="inquiries" element={<InquiryListPage />} />

                        {/* System Routes */}
                        <Route path="codes" element={<CodeListPage />} />
                        <Route path="consumables" element={<ConsumableListPage />} />
                        <Route path="consumables/map" element={<FacilityConsumableMapPage />} />

                        {/* Direct Placeholders for New Menu Structure */}
                        <Route path="work-assignments" element={<Navigate to="schedules" replace />} /> {/* Temp: Redirect to Schedules */}
                        <Route path="members/assets" element={<Navigate to="../assets" replace />} /> {/* Temp: Redirect to Asset List */}
                        <Route path="system/codes" element={<CodeListPage />} />
                        <Route path="system/terms" element={<TermsManagePage />} />
                        {/* Other admin routes */}
                        <Route index element={<Navigate to="dashboard" replace />} />
                    </Route>
                </Route>
            </Route>
            
            {/* User/Biz Routes (TODO) */}
            
            {/* Default Redirect */}
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
