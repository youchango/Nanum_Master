# Nanum Master Frontend Page List

## 1. Auth (인증/공통)
- `/login`: 로그인 페이지 (`LoginPage.tsx`)
- `/signup/scm`: SCM 파트너 가입 (`ScmSignupForm.tsx`)
- `/403`: 접근 거부 페이지 (`AccessDeniedPage.tsx`)
- `/admin/profile`: 내 정보 관리 (`ProfilePage.tsx`) - **UI 표준화 완료**

## 2. Admin: Dashboard (대시보드)
- `/admin/dashboard`: 관리자 대시보드 (`DashboardPage.tsx`) - **Refactored** (통합 요약 데이터 연동)

## 3. Admin: Shop (상점 관리)
- `/admin/shops`: 상점 목록 (`ShopListPage.tsx`) - **UI 표준화 완료**
- `/admin/shops/new`: 상점 등록 (`ShopRegisterPage.tsx`) - **UI 표준화 완료**
- `/admin/shops/:id`: 상점 상세/수정 (`ShopRegisterPage.tsx`) - **UI 표준화 완료**

## 4. Admin: Member (회원 관리)
- `/admin/members/list`: 전체 회원 목록 (`MemberListPage.tsx`) - **UI 표준화 완료**
- `/admin/members/managers`: 관리자 목록 (`ManagerListPage.tsx`) - **UI 표준화 완료**
- `/admin/auth-groups`: 권한 그룹 관리 (`AuthGroupListPage.tsx`) - **UI 표준화 완료**

## 5. Admin: Product (상품 관리)
- `/admin/products`: 상품 목록 (`ProductList.tsx`) - **UI 표준화 완료**
- `/admin/product-sites`: 상품 가격 관리 (`ProductSiteList.tsx`) - **UI 표준화 완료**
- `/admin/products/new`: 상품 등록 (`ProductForm.tsx`) - **UI 표준화 완료**
- `/admin/products/:id`: 상품 상세/수정 (`ProductForm.tsx`) - **UI 표준화 완료**
- `/admin/products/categories`: 카테고리 관리 (`CategoryManagement.tsx`) - **UI 표준화 완료**

## 6. Admin: Order & Delivery (주문/배송)
- `/admin/orders`: 주문 관리 (준비중)
- `/admin/delivery`: 배송 관리 (준비중)

## 7. Admin: Billing (정산 관리)
- `/admin/billing`: 정산 관리 (`BillingListPage.tsx`) - **UI 표준화 완료**

## 8. Admin: Marketing & Display (전시/콘텐츠 관리)
- `/admin/display/banners`: 배너 관리 (`BannerListPage.tsx`) - **UI 표준화 완료**
- `/admin/display/popups`: 팝업 관리 (`PopupListPage.tsx`) - **UI 표준화 완료**
- `/admin/contents/notices`: 공지사항 관리 (`NoticeListPage.tsx`) - **UI 표준화 완료**
- `/admin/contents/faqs`: FAQ 관리 (`FaqListPage.tsx`) - **UI 표준화 완료**
- `/admin/contents/list`: 콘텐츠 관리 (`ContentListPage.tsx`) - **UI 표준화 완료**

## 9. Admin: Customer Service (고객센터)
- `/admin/inquiries`: 1:1 문의 관리 (`InquiryListPage.tsx`) - **UI 표준화 완료**

## 10. Admin: System (시스템 관리)
- `/admin/codes`: 공통 코드 관리 (`CodeListPage.tsx`) - **UI 표준화 완료**
- `/admin/system/settings`: 정책/약관 관리 (`SiteSettingsPage.tsx`) - **UI 표준화 완료**
- `/admin/manager/menus`: 메뉴 관리 (`MenuManagePage.tsx`) - **UI 표준화 완료**
