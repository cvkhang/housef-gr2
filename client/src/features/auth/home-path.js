// Trang đầu sau đăng nhập: khách vào cổng khách hàng, nhân viên vào trang tổng quan nội bộ.
export const homePath = (user) => {
  if (user?.role !== 'CUSTOMER') return '/dashboard';
  return user.mustChangePassword ? '/portal/change-password' : '/portal';
};
