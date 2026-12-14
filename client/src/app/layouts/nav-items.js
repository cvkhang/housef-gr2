import { Activity, BarChart2, Bell, Contact, FileText, FolderOpen, LayoutDashboard, ListTodo, UserRound, Users } from 'lucide-react';

const MANAGERS = ['ADMIN', 'BOD', 'MANAGER'];

// Nhóm menu theo nghiệp vụ (DESIGN.md mục 5.1). Nhóm chưa có trang thì chưa thêm vào.
export const NAV_GROUPS = [
  {
    items: [
      { label: 'Tổng quan', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Dự án', to: '/projects', icon: FolderOpen },
      { label: 'Công việc', to: '/tasks', icon: ListTodo },
    ],
  },
  {
    label: 'Hợp đồng & tài chính',
    items: [
      { label: 'Hợp đồng', to: '/contracts', icon: FileText, roles: MANAGERS },
      { label: 'Khách hàng', to: '/customers', icon: Contact, roles: MANAGERS },
    ],
  },
  {
    label: 'Báo cáo',
    items: [{ label: 'Báo cáo quản trị', to: '/reports', icon: BarChart2, roles: MANAGERS }],
  },
  {
    label: 'Quản trị',
    items: [
      { label: 'Người dùng', to: '/users', icon: Users, roles: ['ADMIN'] },
      { label: 'Nhật ký hoạt động', to: '/activity-log', icon: Activity, roles: MANAGERS },
    ],
  },
];

// Thanh dưới đáy trên điện thoại (DESIGN.md mục 5.3).
export const MOBILE_NAV = [
  { label: 'Việc của tôi', to: '/tasks', icon: ListTodo },
  { label: 'Dự án', to: '/projects', icon: FolderOpen },
  { label: 'Thông báo', to: '/notifications', icon: Bell },
  { label: 'Tài khoản', to: '/account', icon: UserRound },
];

export const visibleGroups = (role) =>
  NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);

// Tên trang cho thanh trên, lấy theo đoạn đầu của đường dẫn.
export const SECTION_LABELS = {
  dashboard: 'Tổng quan',
  projects: 'Dự án',
  contracts: 'Hợp đồng',
  customers: 'Khách hàng',
  tasks: 'Công việc',
  reports: 'Báo cáo quản trị',
  users: 'Người dùng',
  'activity-log': 'Nhật ký hoạt động',
  notifications: 'Thông báo',
  account: 'Tài khoản',
};
