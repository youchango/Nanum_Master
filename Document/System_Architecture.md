# 🏗️ 시스템 아키텍처 (System Architecture) - Frontend (CTSO_Master)

## 1. 개요
CTSO 통합 관리 시스템의 **관리자(Master)** 전용 프론트엔드 아키텍처 문서입니다.
**React + TypeScript + Vite** 기반의 SPA(Single Page Application)로 구축되었으며, 안정적이고 통일된 UI를 위해 **Ant Design System**을 전면 도입했습니다.

> 📝 **참고**: `CTSO_User`(일반 사용자) 및 `CTSO_Biz`(업무자) 프로젝트는 별도의 리포지토리 및 아키텍처로 분리되어 있습니다.

## 2. 기술 스택 (Tech Stack)

### 2.1 Core
- **Framework**: React 18+
- **Language**: TypeScript 5.x
- **Build Tool**: Vite 4.x (SWC)
- **Package Manager**: npm

### 2.2 Functional Libraries
- **Routing**: React Router DOM v6 (Nested Routes, Protected Routes)
- **State Management**: 
  - **Zustand**: 전역 UI 상태 및 인증(User Session) 관리 (`useAuthStore`)
  - **TanStack Query (React Query v5)**: 서버 데이터 캐싱, 비동기 상태 관리 (`useQuery`, `useMutation`)
- **API Client**: Axios (JwtTokenProvider 연동, Interceptor 통한 토큰 자동 주입 및 401 갱신 처리)
- **Date Handling**: Day.js (Ant Design 권장)
- **Editor**: CKEditor 5 (Rich Text Editor)

### 2.3 UI / UX
- **Component Library**: Ant Design v5 (ConfigProvider 기반 테마 커스터마이징)
- **Icons**: @ant-design/icons (Standard)
- **Styling**: Inline Styles (Simple) & CSS Modules (Complex)

## 3. 폴더 구조 (Directory Structure)

```
src/
├── assets/             # 정적 리소스 (Images, Icons)
├── components/         # 컴포넌트 관리
│   ├── common/         # 재사용 가능한 공통 컴포넌트 (Atomic/Molecule)
│   │   ├── SearchFilterBar.tsx     # 표준 검색 필터 바
│   │   ├── PhoneNumberInput.tsx    # 휴대폰 번호 입력 포맷터
│   │   ├── TextEditor.tsx          # CKEditor 래퍼
│   │   ├── AddressSearchModal.tsx  # Daum 우편번호 검색
│   │   ├── MemberSearchModal.tsx   # 회원/담당자 검색 팝업
│   │   └── CommonTable.tsx         # AntD Table 공통 래퍼
│   └── layout/         # 레이아웃 관련 (Header 등)
├── config/             # 환경 설정 (Axios Instance 등)
├── constants/          # 상수 정의 (Enums, API Paths)
├── hooks/              # Custom Hooks (useDebounce, Business Logic Hooks)
├── layouts/            # Page Layouts
│   ├── MainLayout.tsx  # Master Console Main Layout (Sider + Header)
│   └── AuthLayout.tsx  # Login/Public Layout
├── pages/              # 실제 라우팅 페이지 (Feature Based)
│   ├── admin/          # 관리자 기능 (Member, Service, Billing, System...)
│   │   ├── members/    # 회원 관리
│   │   ├── services/   # 서비스/접수 관리
│   │   ├── billing/    # 정산 관리
│   │   └── system/     # 시스템 코드/약관 관리
│   └── auth/           # 로그인
├── services/           # API Service Layer (Typed Functions)
│   ├── adminService.ts # 관리자 전용 API 집합
│   ├── authService.ts  # 인증 API
│   └── codeService.ts  # 공통 코드 API
├── store/              # Global State Stores (Zustand)
│   └── useAuthStore.ts # 인증/세션 스토어
├── styles/             # Global CSS
└── App.tsx             # Root (Router Definition)
```

## 4. 핵심 컴포넌트 및 패턴 (Core Patterns)

### 4.1 리스트 페이지 표준 패턴 (Manual Search Trigger)
모든 목록 조회 페이지는 불필요한 API 호출을 방지하기 위해 **수동 검색 트리거(Manual Trigger)** 패턴을 따릅니다.
- **UI State**: 입력 필드에 바인딩된 상태 (입력 중에는 API 호출 안함).
- **Query State**: '검색' 버튼 클릭 시 업데이트되는 상태 (React Query Key 포함).
- **Component**: `SearchFilterBar`를 통해 통일된 검색 UI 제공.

### 4.2 공통 모달 시스템
- 사용자/담당자 검색, 주소 검색 등 반복되는 팝업 로직을 `components/common` 내 모달 컴포넌트로 캡슐화하여 재사용성을 극대화했습니다.

## 5. 데이터 흐름 및 인증 (Data Flow & Auth)
1. **Request**: `Axios Interceptor`가 `localStorage`의 Access Token을 Header(`Authorization: Bearer`)에 주입.
2. **Response**: 
   - 200 OK: Data Return.
   - 401 Unauthorized: `useAuthStore`의 `logout` 트리거 및 로그인 페이지 리다이렉트 (추후 Silent Refresh 구현 예정).
3. **Editor Upload**: `CommonController` (/api/v1/common/upload)를 통해 이미지 업로드 후 URL 반환.

## 6. 배포 전략 (Deployment)
- **Containerization**: `Dockerfile`을 통해 Nginx 기반의 경량 컨테이너로 빌드.
- **Micro-Frontend Strategy**: Master(9014), User, Biz 각기 다른 포트/컨테이너로 배포되어 독립성 보장.
- **CI/CD**: Jenkins Pipeline을 통해 소스 커밋 시 자동 빌드 및 배포.
