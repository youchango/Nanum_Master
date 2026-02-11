# 📑 프론트엔드 페이지 및 컴포넌트 정의서

## 1. Master (관리자)
> Base Path: `/admin`

| Feature | Page Name | Path | Components (Container/Presentational) | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | DashboardPage | `/dashboard` | `StatCards`, `MonthlyChart`, `RecentOrders` | [Master_Dashboard.md](Spec/Master_Dashboard.md) |
| **Product** | CategoryManagement | `/products/categories` | `CategoryTreeView`, `CommonModalForm` | [API_Spec.md](API_Spec.md) |
| | ProductList | `/products` | `CommonTable`, `SearchFilterBar` | |
| | ProductForm | `/products/new` or `/:id` | `ProductBasicForm`, `ProductDetailEditor` | |
| **Order** | OrderList | `/orders` | `OrderTable`, `OrderStatusBadge` | |
| | OrderDetail | `/orders/:id` | `OrderInfo`, `DeliveryTracking` | |
| **Member** | MemberList | `/members/users` | `MemberTable`, `RoleFilter` | |
| | BizMemberList | `/members/biz` | `BizTable`, `ApprovalAction` | |
| **Auth** | AuthGroup | `/auth/groups` | `AuthGroupList`, `AuthGroupModal` | [API_Spec.md](API_Spec.md) |
| **Menu** | MenuList | `/menus` | `MenuTree`, `MenuForm` | |
| **Content** | NoticeList | `/contents/notices` | `NoticeTable`, `NoticeEditor` | |
| **Site** | SiteSettings | `/site/settings` | `SitePolicyEditor`, `SiteTabs` | [API_Spec.md](API_Spec.md) |
| **System** | CodeList | `/codes` | `CodeTree`, `CodeForm` | |

---

## 2. Biz (기업회원)
> Base Path: `/biz` (또는 `/my` 하위)

| Feature | Page Name | Path | Components | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | BizDashboard | `/home` | `MyProductStats`, `OrderSummary` | |
| **Info** | BizInfo | `/my/biz-info` | `BizInfoForm` **(New)** | |
| **Order** | BizOrderList | `/orders` | `OrderTable` | |

---

## 3. User (쇼핑몰 고객 - 일반/기업 공통)
> Base Path: `/`

| Feature | Page Name | Path | Components | Related Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Store** | LandingPage | `/` | `MainBanner`, `CategoryNav`, `ProductGrid` | |
| | ProductDetail | `/products/:id` | `ProductImageGallery`, `OptionSelect` | |
| | ProductList | `/products` | `ProductFilter` **(기업회원 전용 필터 포함)** | |
| **Order** | Cart | `/cart` | `CartItemList`, `PriceSummary` | |
| | Checkout | `/checkout` | `AddressForm`, `PaymentMethod` | |
| **My Page** | MyDashboard | `/my` | `RecentOrders`, `WishListPreview` | |
| | OrderHistory | `/my/orders` | `OrderList`, `ReviewButton` | |

---

## 4. Auth (공통)
> Base Path: `/auth` or Root

| Feature | Page Name | Path | Components | Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Login** | LoginPage | `/login` | `LoginForm`, `SocialLogin` | `ManagerController` (Admin Auth) |
| **Join** | JoinPage | `/join` | `JoinForm` **(일반/기업 분기 처리)** | |
