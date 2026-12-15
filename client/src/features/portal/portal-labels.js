// Câu chữ cho khách (DESIGN.md mục 5.4): đời thường, không dùng thuật ngữ nội bộ như "chờ review".
export const PORTAL_TASK_STATUS = {
  TODO: { label: 'Chưa bắt đầu', tone: 'neutral' },
  IN_PROGRESS: { label: 'Đang làm', tone: 'info' },
  PENDING_REVIEW: { label: 'Đang kiểm tra', tone: 'warning' },
  DONE: { label: 'Đã xong', tone: 'success' },
};

export const PORTAL_PROJECT_STATUS = {
  PLANNING: { label: 'Đang chuẩn bị', tone: 'neutral' },
  IN_PROGRESS: { label: 'Đang thi công', tone: 'info' },
  COMPLETED: { label: 'Đã hoàn thành', tone: 'success' },
  CANCELLED: { label: 'Đã dừng', tone: 'neutral' },
};

export const PORTAL_CHANGE_ORDER_STATUS = {
  PENDING_CUSTOMER: { label: 'Chờ bạn duyệt', tone: 'warning' },
  APPROVED: { label: 'Đã duyệt', tone: 'success' },
  REJECTED: { label: 'Đã từ chối', tone: 'danger' },
};

export const PORTAL_DESIGN_STATUS = {
  PENDING_CUSTOMER: { label: 'Chờ bạn duyệt', tone: 'warning' },
  APPROVED: { label: 'Đã duyệt', tone: 'success' },
  CHANGES_REQUESTED: { label: 'Đã yêu cầu sửa', tone: 'danger' },
  SUPERSEDED: { label: 'Đã có bản mới', tone: 'neutral' },
};
