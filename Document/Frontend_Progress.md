# 📊 프론트엔드 개발 진척도 (Frontend Progress)

## 📌 Summary
- **Total Pages**: 30+
- **Transition Status**: Pivoting to Shopping Mall Platform (Corporate Member Focus)

---

## 1. Master (관리자)
- [x] **Dashboard** (`/dashboard`)
- [ ] **Product (상품 관리)**
    - [x] CategoryManagement (`/products/categories`) - **Refactored**
    - [ ] ProductList (`/products`)
    - [ ] ProductForm (`/products/new`)
- [ ] **Order (주문 관리)**
    - [ ] OrderList (`/orders`)
    - [ ] OrderDetail (`/orders/:id`)
- [x] **Member (회원 관리)**
    - [x] MemberList (`/members/users`)
    - [ ] BizMemberList (`/members/biz`)
- [x] **System**
    - [x] CodeList (`/codes`)
- [ ] **Site Management (사이트 관리)**
    - [ ] SiteSettings (`/site/settings`) - **[New Task]** TextEditor Integration
    - [x] CodeList (`/codes`)
    - [ ] **System Settings**
        - [ ] AuthGroup (`/auth/groups`) - **[New Task]** 권한 그룹 관리
        - [ ] MenuList (`/menus`) - **[New Task]** 메뉴 관리 (Tree)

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
    - [ ] **Corporate Member Signup (Biz Info Form)** - **[New Task]**
