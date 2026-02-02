# 🧪 Test Scenarios

## 1. Master (관리자) - Dashboard
### TC-001: Dashboard Layout Verification
- **Description**: Verify that the Dashboard page uses the full width of the content area without default padding/margins.
- **Pre-conditions**: User is logged in as Master.
- **Steps**:
    1. Navigate to `/admin/dashboard`.
    2. Check the edge of the content area.
    3. Verify there is no white space (padding) around the dashboard content.
    4. Navigate to another page (e.g., `/admin/services`).
    5. Verify that the standard padding/margin is present.
- **Expected Result**: Dashboard is full-width; other pages have standard spacing.
