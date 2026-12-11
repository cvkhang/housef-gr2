// Định dạng số liệu theo DESIGN.md mục 7.

const moneyFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const numberFormatter = new Intl.NumberFormat('vi-VN');

const pad = (n) => String(n).padStart(2, '0');

const toDate = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** 1250000 → "1.250.000 ₫" */
export const formatMoney = (value) =>
  value === null || value === undefined || value === '' ? '' : moneyFormatter.format(Number(value));

/** 1250000 → "1.250.000" (dùng trong bảng có "(₫)" ở tiêu đề cột) */
export const formatNumber = (value) =>
  value === null || value === undefined || value === '' ? '' : numberFormatter.format(Number(value));

/** → "dd/MM/yyyy" */
export const formatDateVN = (value) => {
  const d = toDate(value);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '';
};

/** → "dd/MM/yyyy HH:mm" */
export const formatDateTimeVN = (value) => {
  const d = toDate(value);
  return d ? `${formatDateVN(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
};
