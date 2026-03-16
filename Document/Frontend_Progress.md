# 📊 프론트엔드 개발 진척도 (Frontend Progress) - Nanum_Master

## 📌 프로젝트 개요
- **환경**: Vite + React + TypeScript + Ant Design
- **목적**: 통합 쇼핑몰 관리 시스템 (Master/Admin/SCM 전용)
- **상태**: 주요 도메인(상점, 회원, 상품, 입출고) 기초 개발 및 리팩토링 완료

---

## 1. 주요 관리 기능 (Master/Admin)

### 📊 대시보드 및 공통
- [x] **Dashboard** (`/admin/dashboard`) - API 연동 완료
- [x] **Profile** (`/admin/profile`) - 사용자 정보 관리
- [x] **Login** (`/login`) - 관리자 전용 인증 및 권한 처리

### 🏪 상점 관리 (Shop)
- [x] **Shop List** (`/admin/shops`) - 상점 목록 조회
- [x] **Shop Register/Edit** (`/admin/shops/new`, `/admin/shops/:id`) - 상점 등록/수정/삭제

### 👥 회원 관리 (Member)
- [x] **Member List** (`/admin/members/list`) - 전체 회원 정보 조회 (사용자)
- [x] **Manager List** (`/admin/members/managers`) - 관리자(Master/Admin/SCM) 계정 관리

### 📦 상품 관리 (Product)
- [x] **Product List** (`/admin/products`) - 전체 상품 목록 조회
- [x] **Product Form** (`/admin/products/new`, `/admin/products/:id`) - 상품 등록 및 수정
- [x] **Product Site List** (`/admin/product-sites`) - 사이트별 가격 및 노출 관리
- [x] **Category Management** (`/admin/products/categories`) - 상품 카테고리 트리 관리

### 🚛 입출고 및 재고 관리 (In/Out)
- [x] **Inbound List** (`/admin/inout/inbound`) - 입고 내역 조회
- [x] **Inbound Form** (`/admin/inout/inbound/new`) - 신규 입고 등록 (**옵션 추가 모달 개선 완료**)
- [x] **Outbound List** (`/admin/inout/outbound`) - 출고 내역 조회
- [x] **Outbound Form** (`/admin/inout/outbound/new`) - 신규 출고 등록
- [x] **Inventory Status** (`/admin/inout/status`) - 실시간 재고 현황

### 🎨 전시 및 고객 지원 (Display/Support)
- [x] **Banner Management** (`/admin/display/banners`) - 배너 관리
- [x] **Popup Management** (`/admin/display/popups`) - 팝업 관리
- [x] **Inquiry List** (`/admin/inquiries`) - 1:1 문의 관리
- [x] **Notice List** (`/admin/contents/notices`) - 공지사항 관리
- [x] **FAQ List** (`/admin/contents/faqs`) - 자주 묻는 질문 관리

### ⚙️ 시스템 관리 (System)
- [x] **Code Management** (`/admin/codes`) - 공통 코드 관리
- [x] **Site Settings** (`/admin/system/settings`) - 사이트 기본 정보 및 정책 관리
- [x] **Auth Group** (`/admin/manager/auth-groups`) - 권한 그룹 설정
- [x] **Menu Management** (`/admin/manager/menus`) - 관리자 메뉴 구성 관리

---

## 📅 최근 업데이트 이력

### 2026-03-16
- [x] **OptionManager.tsx** 옵션 자동 생성 순서 개선 (직관적인 조합 순서로 조정)
- [x] **ProductForm.tsx** 브랜드명 필수 입력 유효성 검사 추가
- [x] **CommonTable.tsx** TypeScript 타입 오류 수정 (`placement` 속성 타입 정의 준수)
- [x] **OptionSelectModal** 사용성 개선: 입고 등록 시 옵션 선택 후 모달이 닫히지 않도록 수정 (다중 선택 대응)
- [x] **Frontend_Progress.md** 문서 리팩토링: 실제 프로젝트 구조 및 라우팅 기반으로 전면 재작성

### 2025-02-13
- [x] `adminService.ts`를 도메인별 서비스(`src/services/admin/`)로 분리 리팩토링
- [x] 전체 페이지 컴포넌트 Import 경로 업데이트 및 타입 오류 수정
