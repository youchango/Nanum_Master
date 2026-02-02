# 📑 프론트엔드 페이지 및 컴포넌트 정의서

## 1. Master (관리자)
> Base Path: `/admin`

| Feature | Page Name | Path | Components (Container/Presentational) | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | DashboardPage | `/dashboard` | `StatCards`, `MonthlyChart`, `RecentRequests` | [Master_Dashboard.md](../../CTSO/Document/Specs/Master_Dashboard.md) |
| **Service** | ServiceRequestList | `/services/requests` | `RequestTable`, `StatusBadge`, `RequestDetailModal` | [Master_Service.md](../../CTSO/Document/Specs/Master_Service.md) |
| | AssetList | `/assets` | `AssetTable`, `SearchFilter` | |
| | AssetForm | `/assets/new` or `/:id` | `AssetBasicForm`, `AssetDetailList`, `ServiceDaySelect` | |
| | FacilityManage | `/assets/:id/facilities` | `FacilityTree`, `FacilityForm` | |
| | ScheduleGen | `/schedules/generate` | `MonthPicker`, `GenerationResult` | |
| **Inspection** | InspectionList | `/inspections` | `InspectionTable`, `PhotoGallery`, `ApprovalAction` | [Master_Inspection.md](../../CTSO/Document/Specs/Master_Inspection.md) |
| **Member** | MemberList | `/members` | `MemberTable`, `RoleFilter` | [Master_Member.md](../../CTSO/Document/Specs/Master_Member.md) |
| | MemberForm | `/members/new` | `MemberBasicForm`, `BizSkillForm` | |
| **Billing** | BillingList | `/billing` | `PaymentTable`, `BillGenerateButton` | [Master_Billing.md](../../CTSO/Document/Specs/Master_Billing.md) |
| **Display** | BannerList | `/display/banners` | `BannerTable`, `BannerUploadForm` | [Master_Display.md](../../CTSO/Document/Specs/Master_Display.md) |
| | PopupList | `/display/popups` | `PopupTable`, `PopupForm` | |
| **Content** | NoticeList | `/contents/notices` | `NoticeTable`, `NoticeEditor` | [Master_Content.md](../../CTSO/Document/Specs/Master_Content.md) |
| **Support** | InquiryList | `/inquiries` | `InquiryTable`, `InquiryReplyForm` | [Master_Inquiry.md](../../CTSO/Document/Specs/Master_Inquiry.md) |

---

## 2. Biz (업무 담당자)
> Base Path: `/biz`

| Feature | Page Name | Path | Components | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Home** | BizHome | `/home` | `TodaySchedule`, `NoticeWidget` | [Biz_Service.md](../../CTSO/Document/Specs/Biz_Service.md) |
| **Work** | ScheduleList | `/schedules` | `CalendarView`, `ListView` | |
| | WorkDetail | `/schedules/:id` | `WorkInfo`, `LocationMap` | |
| | InspectionForm | `/inspections/:id` | `ChecklistForm`, `PhotoUploader` | [Biz_Inspection.md](../../CTSO/Document/Specs/Biz_Inspection.md) |
| **Attendance** | VacationRequest | `/vacations` | `VacationForm`, `VacationHistory` | [Biz_Attendance.md](../../CTSO/Document/Specs/Biz_Attendance.md) |
| **My Info** | MyPage | `/me` | `ProfileForm`, `SkillTags` | [Biz_Member.md](../../CTSO/Document/Specs/Biz_Member.md) |

---

## 3. User (고객)
> Base Path: `/user` (or `/`)

| Feature | Page Name | Path | Components | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Home** | LandingPage | `/` | `MainBanner`, `ServiceIntro`, `PopupModal` | [Master_Display.md](../../CTSO/Document/Specs/Master_Display.md) |
| **Service** | ServiceApply | `/service/apply` | `ServiceTypeSelect`, `AddressForm` | [User_Service.md](../../CTSO/Document/Specs/User_Service.md) |
| **My Page** | MyDashboard | `/my` | `MyAssetList`, `BillingSummary` | |
| | BillingHistory | `/my/billing` | `BillList`, `PaymentAction` | [User_Billing.md](../../CTSO/Document/Specs/User_Billing.md) |
| **Support** | NoticeList | `/support/notices` | `NoticeList` | [User_Content.md](../../CTSO/Document/Specs/User_Content.md) |
| | InquiryList | `/support/inquiries` | `InquiryForm`, `MyInquiries` | [User_Inquiry.md](../../CTSO/Document/Specs/User_Inquiry.md) |

---

## 4. Auth (공통)
> Base Path: `/auth` or Root

| Feature | Page Name | Path | Components | Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Login** | LoginPage | `/login` | `LoginForm`, `SocialLogin` | |
| **Join** | JoinPage | `/join` | `JoinForm`, `TermsAgreement` | |
