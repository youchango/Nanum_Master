# 📊 프론트엔드 개발 진척도 (Frontend Progress)

## 📌 Summary
- **Total Pages**: 25+
- **Progress**: 0% (Init)

---

## 1. Master (관리자)
- [x] **Dashboard** (`/dashboard`)
    - [x] StatCards
    - [ ] MonthlyChart
    - [x] RecentRequests
    - [x] Layout Customization (Full Width)
- [x] **Service**
    - [x] ServiceRequestList (`/services/requests`)
    - [x] AssetList (`/assets`)
    - [x] AssetForm (`/assets/new`)
    - [x] FacilityManage (`/assets/:id/facilities`)
    - [x] ScheduleGen (`/schedules/generate`)
    - [x] ScheduleList (`/schedules`)
- [x] **Inspection**
    - [x] InspectionList (`/inspections`)
        - [x] InspectionTable
        - [x] PhotoGallery
        - [ ] ApprovalAction
- [x] **Member**
    - [x] MemberList (`/members`)
    - [ ] MemberForm (`/members/new`) (integrated in modal)
- [x] **Billing**
    - [x] BillingList (`/billing`)
        - [x] GenerateBill (Batch)Table
        - [ ] BillGenerateButton
- [x] **Display**
    - [x] BannerList (`/display/banners`)
        - [x] BannerUpload
    - [ ] PopupList (`/display/popups`)
- [x] **Content**
    - [x] NoticeList (`/contents/notices`)
        - [x] NoticeFormt**
- [x] **Support**
    - [x] InquiryList (`/inquiries`)
    - [x] InquiryReply (Modal)
- [x] **System**
    - [x] CodeList (`/codes`)

---

## 2. Biz (업무 담당자)
- [ ] **Home** (`/home`)
    - [ ] TodaySchedule
    - [ ] NoticeWidget
- [ ] **Work**
    - [ ] ScheduleList (`/schedules`)
    - [ ] WorkDetail (`/schedules/:id`)
    - [ ] InspectionForm (`/inspections/:id`)
- [ ] **Attendance**
    - [ ] VacationRequest (`/vacations`)
- [ ] **My Info**
    - [ ] MyPage (`/me`)

---

## 3. User (고객)
- [ ] **Home** (`/`)
    - [ ] LandingPage
- [ ] **Service**
    - [ ] ServiceApply (`/service/apply`)
- [ ] **My Page**
    - [ ] MyDashboard (`/my`)
    - [ ] BillingHistory (`/my/billing`)
- [ ] **Support**
    - [ ] NoticeList (`/support/notices`)
    - [ ] InquiryList (`/support/inquiries`)

---

## 4. Auth (공통)
- [ ] **Login** (`/login`)
    - [x] LoginForm
    - [ ] SocialLogin
- [ ] **Join** (`/join`)
