# 📊 프론트엔드 개발 진척도 (Frontend Progress)

## 📌 Summary
- **Total Pages**: 30+
- **Transition Status**: Pivoting to Shopping Mall Platform (Corporate Member Focus)

---

## 1. Master (관리자)
- [x] **Dashboard** (`/dashboard`) - **Refactored** (API Integration Completed)
- [ ] **Product (상품 관리)**
    - [x] CategoryManagement (`/products/categories`) - **Refactored**
    - [x] ProductList (`/products`) - **Refactored** (사이트별 가격 관리 분리)
    - [x] ProductSiteList (`/product-sites`) - **[New Task]** 상품 단가(A/B/C) 다중 상점 일괄설정 및 개별 조회/수정/삭제
    - [x] ProductForm (`/products/new`)
- [ ] **Order (주문 관리)**
    - [ ] OrderList (`/orders`)
    - [ ] OrderDetail (`/orders/:id`)
- [x] **Member (회원 관리)**
    - [x] MemberList (`/members/users`)
    - [ ] BizMemberList (`/members/biz`)
- [x] **System**
    - [x] CodeList (`/codes`)
- [x] **Site Management (상점/사이트 관리)**
    - [x] ShopList (`/shops`) - **[New Task]** 목록 조회 개발 완료
    - [x] ShopRegister (`/shops/new`, `/shops/:id`) - **[New Task]** 등록/수정/삭제 폼 개발 및 누락 필드 병합 완료
    - [x] SiteSettings (`/site/settings`) - **[Done]** TextEditor Integration & Moved
    - [x] CodeList (`/codes`)
    - [x] **Frontend Refresh** - Project Structure Cleanup & Dashboard Refactor

---

## 2. Biz (기업회원)
- [ ] **Dashboard** (`/home`)
- [ ] **Info Management** (`/my/biz-info`) - **[New Task]** 사업자 정보 수정
- [ ] **My Orders** (`/orders`)

---

## 3. User (쇼핑몰 고객)
- [ ] **Store Home** (`/`)
- [ ] **Product List/Detail**
    - [ ] Product List & Filter (**Corporate Only Filter**)
   ## 2024-10-25
- [x] Initial Project Setup (Vite + React + TypeScript + Ant Design)
- [x] Router Configuration and Layout Implementation
- [x] Login Page Implementation
- [x] Dashboard Page Implementation (Basic Layout)

## 2025-02-13 (Service Refactoring)
- [x] Refactored `adminService.ts` into domain-specific services under `src/services/admin/`
- [x] Updated all page components to use new service imports
- [x] Cleaned up legacy API calls and unused types
- [x] Verified build and fixed TypeScript errors

---

    - [ ] Product Detail
- [ ] **Cart** (`/cart`)
- [ ] **Checkout** (`/checkout`)
- [ ] **My Page** (`/my`)
    - [ ] Dashboard
    - [ ] Order History

---

## 4. Auth (공통)
- [x] **Login** (`/login`) - **(Manager API Integrated)**
- [ ] **Join** (`/join`)
    - [ ] General Member Signup
    - [x] **Corporate Member Signup (SCM Form)** - **[Done]** SCM Signup Implemented
