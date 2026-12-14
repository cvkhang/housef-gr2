// Dùng chung cho panel khách hàng và ô "Khách hàng mới" trong form dự án.
const emptyCustomer = { name: '', phone: '', email: '', address: '', idNumber: '', notes: '' };

export const initialCustomerData = (customer = null) =>
  Object.fromEntries(Object.keys(emptyCustomer).map((key) => [key, customer?.[key] ?? '']));

// Kiểm tra giống validator ở server, để báo lỗi ngay dưới ô thay vì chờ server trả về.
export const validateCustomer = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Nhập tên khách hàng hoặc tên công ty';
  if (form.phone.trim() && !/^[0-9+ .-]{8,20}$/.test(form.phone.trim())) errors.phone = 'Số điện thoại chỉ gồm chữ số, ví dụ 0912 345 678';
  if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Nhập email hợp lệ, ví dụ ten@gmail.com';
  return errors;
};

// Ô trống gửi null để xoá giá trị cũ khi sửa.
export const toCustomerPayload = (form) =>
  Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim() === '' ? null : value.trim()]));

