# Nanum API Specification

본 문서는 `Nanum` 프로젝트의 Spring Boot Application에서 제공하는 REST API 명세서입니다.

## 1. Auth (인증/인가)
Base URL: `/api/v1/auth`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/signup` | 회원가입 | 신규 회원을 등록합니다. **(기업회원 가입 시 `businessNumber`, `companyName`, `ceoName` 필수)** |
| `POST` | `/login` | 로그인 | Login ID/PW로 인증하여 Access/Refresh Token을 발급합니다. (Cookie) |
| `POST` | `/refresh` | 토큰 갱신 | Refresh Token을 사용하여 Access Token을 재발급합니다. |

### 1.2 Admin Auth (관리자 전용)
Base URL: `/api/v1/admin/auth`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/login` | 관리자 로그인 | 관리자 ID/PW로 인증하여 Access/Refresh Token을 발급합니다. |
| `POST` | `/refresh` | 토큰 갱신 | 관리자 전용 Refresh Token을 사용하여 Access Token을 재발급합니다. |
| `POST` | `/signup/scm` | SCM(입점사) 가입 | SCM 입점 파트너 회원가입을 요청합니다. (사업자등록증 첨부 필수) |

## 2. Member (회원)

### 2.1 Admin (관리자용)
Base URL: `/api/v1/admin/members`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 회원 목록 조회 | 검색 조건에 맞는 회원 목록(일반/기업)을 조회합니다. |
| `POST` | `/` | 회원 생성 | 관리자가 회원을 직접 생성합니다. **기업회원 생성 시 `MemberBiz` 정보 포함.** |
| `GET` | `/{memberCode}` | 회원 상세 조회 | Member Code로 회원 상세 정보(기업 정보 포함)를 조회합니다. |
| `PUT` | `/{memberCode}` | 회원 정보 수정 | 회원 정보를 수정합니다. |

### 2.2 User (일반/기업 공통)
Base URL: `/api/v1/members`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/check-id` | 아이디 중복 확인 | 회원가입 시 아이디 중복 여부를 확인합니다. |
| `GET` | `/my/biz-info` | 기업 정보 조회 | **[기업회원 전용]** 본인의 사업자 정보를 조회합니다. |
| `PUT` | `/my/biz-info` | 기업 정보 수정 | **[기업회원 전용]** 본인의 사업자 정보를 수정합니다. |

## 3. System Code (공통 코드)
Base URL: `/api/v1/admin/codes`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 코드 목록 조회 | 검색 조건에 맞는 공통 코드 목록을 조회합니다. |
| `POST` | `/` | 코드 등록 | 새로운 공통 코드를 등록합니다. |
| `GET` | `/upper` | 상위 코드 목록 조회 | 코드 등록/수정 시 참조할 상위 코드를 조회합니다. |
| `GET` | `/{codeId}` | 코드 상세 조회 | ID로 코드 상세 정보를 조회합니다. |
| `PUT` | `/{codeId}` | 코드 수정 | 코드를 수정합니다. |
| `DELETE` | `/{codeId}` | 코드 삭제 | 코드를 삭제합니다. |
| `GET` | `/api/types/{codeType}` | 코드 타입별 조회 | 특정 Type의 코드 목록을 반환합니다. |

## 4. Product (상품)

### 4.1 Admin Category (카테고리 관리)
Base URL: `/api/v1/admin/categories`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 전체 카테고리 조회 | 모든 카테고리를 계층형(Tree) 구조로 조회합니다. |
| `POST` | `/` | 카테고리 생성 | 신규 카테고리를 생성합니다. |
| `PUT` | `/{id}` | 카테고리 수정 | 카테고리 정보를 수정합니다. |
| `DELETE` | `/{id}` | 카테고리 삭제 | 카테고리를 삭제합니다. (하위 카테고리 존재 시 불가) |
| `PATCH` | `/{id}/use-yn` | 사용 여부 변경 | 카테고리의 사용 여부(Y/N)를 토글합니다. |

### 4.2 Admin Product (상품 관리)
Base URL: `/api/v1/admin/products`

| Method | Endpoint | Summary | Description | Request Payload | Response Type | Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | 상품 목록 조회 | 검색 조건에 따른 상품 목록을 조회합니다. | - | `ApiResponse<List<ProductDTO>>` | - |
| `GET` | `/{id}` | 상품 상세 조회 | 상품 ID로 상세 정보를 조회합니다. | - | `ApiResponse<ProductDTO>` | - |
| `POST` | `/` | 상품 생성 | 신규 상품을 등록합니다. (기업 전용 여부 설정 가능) | `ProductDTO.Request` | `ApiResponse<Long>` | - |
| `PUT` | `/{id}` | 상품 수정 | 상품 정보를 수정합니다. | `ProductDTO.Request` | `ApiResponse<Long>` | - |
| `PATCH` | `/{id}/status` | 상품 상태 변경 | 상품의 상태(판매중, 품절 등)를 변경합니다. | `ProductStatus` | `ApiResponse<Long>` | - |
| `DELETE` | `/{id}` | 특정 상품 삭제 | 상품 상태를 'SELL_STOP' 또는 'DELETE'로 변경 | `Long` (Path: 상품 ID) | `ApiResponse<Long>` | - |
| `DELETE` | `/{id}/master` | 상품 완전 삭제 | 상품 마스터 원본을 모든 쇼핑몰 환경에서 삭제합니다. (물리적 삭제 또는 완전 폐기) | `Long` (Path: 상품 ID) | `ApiResponse<Long>` | - |
| `GET` | `/reviews` | 리뷰 목록 조회 | 사이트 전체 상품 리뷰 모니터링 조회를 수행합니다. | - | `ApiResponse<List<ReviewDTO>>` | - |
| `DELETE` | `/reviews/{reviewId}` | 리뷰 삭제 | 관리자 권한으로 특정 리뷰를 삭제합니다. | `Long` (Path: 리뷰 ID) | `ApiResponse<Long>` | - |

### 4.3 User Product (쇼핑몰 상품)
Base URL: `/api/products`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 상품 목록 조회 | 상품 목록을 조회합니다. **(기업회원은 '기업 전용 상품'도 함께 조회됨)** |
| `GET` | `/{id}` | 상품 상세 조회 | 상품 상세 정보를 조회합니다. **(기업 전용 상품은 권한 없는 접근 시 차단)** |

## 5. Order (주문)

### 5.1 Admin Order (주문 관리)
Base URL: `/api/v1/admin/orders`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 전체 주문 목록 | 관리자용 전체 주문 목록을 조회합니다. |
| `PATCH` | `/{id}/status` | 주문 상태 변경 | 주문의 상태(결제완료, 배송중 등)를 변경합니다. |

### 5.2 User Order (주문 하기)
Base URL: `/api/v1/orders`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | 주문 생성 | 상품을 주문합니다. |
| `GET` | `/{id}` | 주문 상세 조회 | 본인의 주문 내역을 상세 조회합니다. |

## 6. Delivery (배송)
Base URL: `/api/deliveries`
- *Current Implementation Empty*

## 7. Site Management (사이트 관리)
Base URL: `/api/v1/admin/sites`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/policy` | 내 사이트 정책 조회 | 로그인한 관리자의 `site_cd`에 해당하는 정책을 조회합니다. (ADMIN 용) |
| `GET` | `/policy/{siteCd}` | 특정 사이트 정책 조회 | 특정 `site_cd`의 정책을 조회합니다. (MASTER 용) |
| `PUT` | `/policy/{siteCd}` | 특정 사이트 정책 수정 | 특정 `site_cd`의 정책을 수정합니다. |
| `GET` | `/` | 사이트 목록 조회 | **[MASTER 전용]** 관리 가능한 모든 사이트 목록을 조회합니다. |

## 8. Auth Group (권한 그룹 관리)
Base URL: `/api/v1/admin/auth-groups`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 권한 그룹 목록 | 전체 권한 그룹 목록을 조회합니다. |
| `POST` | `/` | 권한 그룹 생성 | 신규 권한 그룹을 생성합니다. |
| `PUT` | `/{id}` | 권한 그룹 수정 | 권한 그룹 정보를 수정합니다. |
| `DELETE` | `/{id}` | 권한 그룹 삭제 | 권한 그룹을 삭제합니다. |

## 9. Menu (메뉴 관리)
Base URL: `/api/v1/admin/menus`

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 메뉴 목록 조회 | 전체 메뉴 목록을 트리 구조로 조회합니다. |
| `POST` | `/` | 메뉴 생성 | 신규 메뉴를 생성합니다. (상위 메뉴 ID 포함) |
| `PUT` | `/{id}` | 메뉴 수정 | 메뉴 정보를 수정합니다. |
| `DELETE` | `/{id}` | 메뉴 삭제 | 메뉴를 삭제합니다. |
