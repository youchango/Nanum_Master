# Nanum Master Frontend Page List

## 1. Auth (인증/공통)
- `/login`: 로그인 페이지 (`LoginPage.tsx`)
- `/signup/scm`: SCM 파트너 가입 (`ScmSignupForm.tsx`)
- `/403`: 접근 거부 페이지 (`AccessDeniedPage.tsx`)

## 2. Admin: Dashboard (대시보드)
- `/admin/dashboard`: 관리자 대시보드 (`DashboardPage.tsx`) - **Refactored** (통합 요약 데이터 연동)

## 3. Admin: Shop (상점 관리)
- `/admin/shops`: 상점 목록 (`ShopListPage.tsx`)
- `/admin/shops/new`: 상점 등록 (`ShopRegisterPage.tsx`)
- `/admin/shops/:id`: 상점 상세/수정 (`ShopRegisterPage.tsx`)

### 3.3. Admin: Member (회원 관리)
- `/admin/members/list`: 전체 회원 목록 (`MemberListPage.tsx`)
- `/admin/members/managers`: 관리자 목록 (`ManagerListPage.tsx`)

### 3.4. Admin: Product (상품 관리)
- `/admin/products`: 상품 목록 (`ProductList.tsx`)
- `/admin/product-sites`: 상품 가격 관리 (`ProductSiteList.tsx`)
- `/admin/products/new`: 상품 등록 (`ProductForm.tsx`)
- `/admin/products/:id`: 상품 상세/수정 (`ProductForm.tsx`)
- `/admin/products/categories`: 카테고리 관리 (`CategoryManagement.tsx`)

### 3.5. Admin: Order & Delivery (주문/배송)
- `/admin/orders`: 주문 관리 (준비중)
- `/admin/delivery`: 배송 관리 (준비중)

### 3.6. Admin: Marketing (전시 관리)
- `/admin/display/banners`: 배너 관리 (`BannerListPage.tsx`)
- `/admin/display/popups`: 팝업 관리 (`PopupListPage.tsx`)

### 3.7. Admin: Customer Service (고객센터)
- `/admin/inquiries`: 1:1 문의 관리 (`InquiryListPage.tsx`)
- `/admin/contents/notices`: 공지사항 관리 (`NoticeListPage.tsx`)
- `/admin/contents/faqs`: FAQ 관리 (`FaqListPage.tsx`)

## 9. Admin: System (시스템 관리)
- `/admin/codes`: 공통 코드 관리 (`CodeListPage.tsx`)
- `/admin/system/terms`: 약관 관리 (`TermsManagePage.tsx`)
- `/admin/site/settings`: 사이트 설정 (`SiteSettingsPage.tsx`)
