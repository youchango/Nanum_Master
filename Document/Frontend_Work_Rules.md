# 📋 Frontend Development Workflow Rules (프론트엔드 작업 수칙)

Nanum_Master 프론트엔드 프로젝트 작업 시, 아래 절차를 반드시 준수해야 합니다.

## 1. 🎨 Design & UI (디자인 및 UI)
- **Ant Design 사용**: 별도의 CSS 파일 생성을 지양하고, Ant Design 컴포넌트(`Card`, `Space`, `Typography`, `Layout` 등)를 적극 활용한다.
- **Style Object**: 커스텀 스타일이 필요한 경우, `style={{ ... }}` 속성 또는 Emotion/Styled-components(설치된 경우)를 사용한다.
- **Responsive**: `Row`, `Col` 그리드 시스템을 사용하여 반응형 레이아웃을 구성한다.

## 2. 📝 Documentation Updates (문서 최신화)
작업 단위(Feature/Page)가 완료될 때마다 아래 문서들을 **반드시** 업데이트한다.

### 2.1 API Specification (`Document/API_Spec.md`)
- 신규 API가 추가되거나 변경된 경우, 해당 내역(Endpoint, Request, Response)을 반영한다.
- 백엔드와 프론트엔드 간의 인터페이스 계약을 명확히 한다.

### 2.2 Page List (`Document/Frontend_Page_List.md`)
- 신규 페이지나 컴포넌트가 추가되면 경로(`/path`), 컴포넌트명, 관련 스펙을 기록한다.
- 라우팅 구조 변경 시 즉시 반영한다.

### 2.3 Progress (`Document/Frontend_Progress.md`)
- 작업 상태를 `[ ]`(Todo), `[/]`(In Progress), `[x]`(Done)으로 업데이트한다.
- 새로운 기능 요구사항이 생기면 Task 목록에 추가한다.

## 3. ✅ Verification (검증)
- **Lint Check**: 코드 작성 후 `eslint` 오류가 없는지 확인한다.
- **Build Check**: `npm run build` (또는 `tsc`)를 통해 타입스크립트 컴파일 오류를 사전에 방지한다.

## 4. 🔒 Authentication & Security (인증 및 보안)
- **useAuthStore**: 로그인 사용자 정보는 반드시 `useAuthStore`를 통해 접근한다.
- **Helper Functions**: 권한 체크 시 `member.role === 'MASTER'` 대신 `isMaster()`, `isAdmin()`, `isScm()` 헬퍼 함수를 사용한다.
- **Type Safety**: `MemberInfo` 인터페이스는 백엔드 `ManagerDTO`와 항상 동기화되어야 하며, 임의로 필드를 추가하거나 삭제하지 않는다.
