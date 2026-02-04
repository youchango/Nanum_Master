# 🏗️ 시스템 아키텍처 (System Architecture) - Frontend (Nanum_Master)

## 1. 개요
**Nanum 통합 관리 시스템**의 **관리자(Master)** 전용 프론트엔드 아키텍처 문서입니다.
**React + TypeScript + Vite** 기반의 SPA(Single Page Application)로 구축되었으며, 쇼핑몰 운영 관리를 위한 안정적이고 통일된 UI를 위해 **Ant Design System**을 전면 도입했습니다.

> 📝 **참고**: `Nanum_User`(일반/기업 쇼핑몰) 및 `Nanum_Biz`(기업회원 전용) 기능은 본 프로젝트와 유기적으로 연동됩니다.

## 2. 기술 스택 (Tech Stack)

### 2.1 Core
- **Framework**: React 18+
- **Language**: TypeScript 5.x
- **Build Tool**: Vite 4.x (SWC)
- **Package Manager**: yarn / npm

### 2.2 Functional Libraries
- **Routing**: React Router DOM v6 (Nested Routes, Protected Routes)
- **State Management**: 
  - **Zustand**: 전역 UI 상태 및 인증(User Session) 관리 (`useAuthStore`)
  - **TanStack Query (React Query v5)**: 서버 데이터 캐싱, 비동기 상태 관리 (`useQuery`, `useMutation`)
- **API Client**: Axios (Cookie 방식의 토큰 인증 및 Interceptor 통한 401 갱신 처리)
- **Date Handling**: Day.js (Ant Design 권장)
- **Editor**: CKEditor 5 (Rich Text Editor)

### 2.3 UI / UX
- **Component Library**: Ant Design v6
- **Icons**: @ant-design/icons (Standard)
- **Styling**: Inline Styles (Simple) & Pre-defined Common Components (No external CSS processors)

## 3. 폴더 구조 (Directory Structure)

```
src/
├── assets/             # 정적 리소스 (Images, Icons)
├── components/         # 컴포넌트 관리
│   ├── common/         # 재사용 가능한 공통 컴포넌트
│   │   ├── SearchFilterBar.tsx     # 표준 검색 필터 바
│   │   ├── CommonTable.tsx         # AntD Table 공통 래퍼
│   │   ├── ActionButtons.tsx       # 표준 버튼 그룹
│   │   ├── CommonModalForm.tsx     # 표준 모달 폼
│   │   └── ...
│   └── layout/         # 레이아웃 관련 (Header 등)
├── pages/              # 실제 라우팅 페이지 (Feature Based)
│   ├── admin/          # 관리자 기능
│   ├── auth/           # 로그인
│   └── ...
├── services/           # API Service Layer (Typed Functions)
├── store/              # Global State Stores (Zustand)
└── App.tsx             # Root (Router Definition)
```

## 4. 핵심 컴포넌트 및 패턴 (Core Patterns)

### 4.1 리스트 페이지 표준 패턴
모든 목록 조회 페이지는 `SearchFilterBar` (검색 조건)와 `CommonTable` (결과 표시)의 조합으로 구성됩니다.

### 4.2 공통 모달 시스템 (`CommonModalForm`)
- 등록/수정 시 사용되는 팝업은 `CommonModalForm`을 사용하여 일관된 UX를 제공합니다.

### 4.3 권한 관리 (RBAC) - [New]
- **Role**: `ROLE_MASTER` (관리자), `ROLE_USER` (일반회원), **`ROLE_BIZ` (기업회원)**
- **Access Control**:
  - `ROLE_BIZ`는 일반회원 권한 외에 **'기업회원 전용 상품'**에 대한 조회/구매 권한을 가집니다.
  - API 호출 시 토큰 내 Role 정보를 기반으로 Backend에서 접근을 제어합니다.

## 5. 데이터 흐름 및 인증 (Data Flow & Auth)
1. **Request**: `Axios`를 사용하여 API 요청 시 쿠키(Cookie)에 저장된 Access Token이 자동으로 전송됩니다.
2. **Response**: 
   - 200 OK: 성공 응답.
   - 401 Unauthorized: Refresh Token으로 재발급 시도.
3. **Corporate Data Flow**:
   - 로그인 성공 시, Backend는 회원의 타입이 `BIZ`인 경우 `member` 테이블과 `member_biz` 테이블을 조인하여 사업자 정보를 포함한 사용자 정보를 반환합니다.
   - Frontend는 이 정보를 `useAuthStore`에 저장하여 전역에서 활용합니다.

## 6. 배포 전략 (Deployment)
- **CI/CD**: Jenkins Pipeline을 통해 자동 빌드 및 배포.
