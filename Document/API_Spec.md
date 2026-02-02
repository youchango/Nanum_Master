# 📡 CTSO API 명세서 (API Specification) -- Generated from Swagger

**Base URL**: `http://localhost:8080` (Local) / `/api/v1`
**Version**: 1.0.0
**Auth**: Bearer Token (JWT)

---

## 1. 🔐 인증 (Auth)
> `Auth`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/auth/login` | **로그인** | ID/PW로 토큰 발급 (Access/Refresh) |
| **POST** | `/api/v1/auth/signup` | **회원가입** | 신규 회원 등록 |
| **POST** | `/api/v1/auth/refresh` | **토큰 갱신** | Refresh Token으로 Access Token 재발급 |

---

## 2. 👥 회원 관리 (Admin Member)
> `Admin Member`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/members` | **회원 목록 조회** | 검색 조건(SearchDTO)에 따른 회원 목록 |
| **POST** | `/api/v1/admin/members` | **Biz 회원 생성** | 관리자가 Biz 계정 직접 생성 |

---

## 3. 🛠️ 서비스 & 계약 (Admin Service / Asset)
> `Admin Service`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/services` | **서비스 접수 목록** | 검색 조건에 따른 접수 목록 |
| **GET** | `/api/v1/admin/services/{serviceId}` | **서비스 접수 상세** | 접수 정보 및 관련 상세 |
| **PUT** | `/api/v1/admin/services/{serviceId}/status` | **접수 상태 변경** | REQUEST -> PROCESS 등 상태 변경 |
| **GET** | `/api/v1/admin/services/contract-form-data` | **계약 폼 데이터** | 계약 등록 시 필요한 초기 데이터 조회 |
| **POST** | `/api/v1/admin/assets` | **계약 등록** | 신규 계약(AssetMaster) 등록 |

---

## 4. 🏢 시설 관리 (Admin Facility)
> `Admin Facility`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/facility/list/{assetId}` | **시설 목록 조회** | 특정 건물의 시설 트리 조회 |
| **POST** | `/api/v1/admin/facility/add` | **시설 등록** | 시설(층/구역 등) 추가 |
| **PUT** | `/api/v1/admin/facility/update` | **시설 수정** | 시설 정보 수정 |
| **DELETE** | `/api/v1/admin/facility/{facilityId}` | **시설 삭제** | 시설 삭제 |

---

## 5. 📅 스케줄 관리 (Admin Schedule)
> `Admin Schedule`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/admin/schedules/generate` | **스케줄 자동 생성** | `yearMonth` 대상 월 스케줄 일괄 생성 |
| **POST** | `/api/v1/admin/schedules/assign` | **작업자 배정** | 스케줄 상세(Slot)에 작업자(Member) 배정 |
| **POST** | `/api/v1/admin/schedules/status` | **방문 상태 변경** | 스케줄 마스터 상태 변경 (PENDING/COMPLETE) |

---

## 6. 📞 문의 관리 (Admin Inquiry)
> `Admin Inquiry`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/inquiries` | **문의 목록** | 문의 내역 조회 |
| **GET** | `/api/v1/admin/inquiries/{id}` | **문의 상세** | 문의 상세 내용 확인 |
| **POST** | `/api/v1/admin/inquiries/{id}/answer` | **답변 등록** | 문의에 대한 관리자 답변 등록 |

---

## 7. 📰 컨텐츠 관리 (Admin Content / Display)
> `Admin Content`, `Admin Banner`, `Admin Popup`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/contents` | **컨텐츠 목록** | 공지사항/게시물 조회 |
| **POST** | `/api/v1/admin/contents` | **컨텐츠 등록** | |
| **GET** | `/api/v1/admin/contents/{id}` | **컨텐츠 상세** | |
| **PUT** | `/api/v1/admin/contents/{id}` | **컨텐츠 수정** | |
| **DELETE** | `/api/v1/admin/contents/{id}` | **컨텐츠 삭제** | |
| **GET** | `/api/v1/admin/banners` | **배너 목록** | |
| **POST** | `/api/v1/admin/banners` | **배너 등록** | Multipart Upload |
| **GET** | `/api/v1/admin/banners/{id}` | **배너 상세** | |
| **PUT** | `/api/v1/admin/banners/{id}` | **배너 수정** | |
| **DELETE** | `/api/v1/admin/banners/{id}` | **배너 삭제** | |
| **GET** | `/api/v1/admin/popups` | **팝업 목록** | |
| **POST** | `/api/v1/admin/popups` | **팝업 등록** | |
| **GET** | `/api/v1/admin/popups/{id}` | **팝업 상세** | |
| **PUT** | `/api/v1/admin/popups/{id}` | **팝업 수정** | |
| **DELETE** | `/api/v1/admin/popups/{id}` | **팝업 삭제** | |

---

## 8. 💰 정산 및 결제 (Billing)
> `Admin Billing Batch`, `관리자 정산 관리`, `사용자 정산/결제`

| Method | URI | Summary | Authority |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/admin/billing/generate` | **월별 청구서 일괄 발행** | Admin |
| **POST** | `/api/v1/admin/billing/generate/manual` | **청구서 수동 생성** | Admin |
| **GET** | `/api/v1/admin/billing/payments` | **전체 결제 내역 조회** | Admin |
| **GET** | `/api/v1/user/billing/payments` | **내 결제 내역 조회** | User |
| **POST** | `/api/v1/user/billing/payments/{paymentId}/pay` | **결제하기** | User |
| **GET** | `/api/v1/user/billing/points` | **내 포인트 조회** | User |

---

## 9. 🏖️ 근태/휴가 (Vacation)
> `Admin Vacation`, `Biz Vacation`

| Method | URI | Summary | Authority |
| :--- | :--- | :--- | :--- |
| **GET** | `/admin/vacations` | **전체 휴가 신청 조회** | Admin |
| **GET** | `/api/v1/biz/vacations` | **내 휴가 조회** | Biz |
| **POST** | `/api/v1/biz/vacations` | **휴가 신청** | Biz (자동 승인) |

---

## 10. ⚙️ 코드 관리 (Admin Code)
> `Admin Code`

| Method | URI | Summary | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/codes` | **코드 목록** | 계층형 코드 조회 |
| **POST** | `/api/v1/admin/codes` | **코드 등록** | |
| **GET** | `/api/v1/admin/codes/{codeId}` | **코드 상세** | |
| **PUT** | `/api/v1/admin/codes/{codeId}` | **코드 수정** | |
| **DELETE** | `/api/v1/admin/codes/{codeId}` | **코드 삭제** | |
| **GET** | `/api/v1/admin/codes/upper` | **상위 코드 목록** | |
| **GET** | `/api/v1/admin/codes/api/types/{codeType}` | **타입별 조회** | 특정 타입 코드 리스트 |
