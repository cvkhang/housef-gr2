export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  PENDING_REVIEW: 'PENDING_REVIEW',
  DONE: 'DONE',
  CANCELLED: 'CANCELLED',
}

export const TASK_STATUS_LABELS = {
  TODO: 'Cần làm',
  IN_PROGRESS: 'Đang thi công',
  PENDING_REVIEW: 'Chờ duyệt',
  DONE: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
}

export const PROJECT_STATUS = {
  PLANNING: 'PLANNING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
}

export const PROJECT_STATUS_LABELS = {
  PLANNING: 'Chuẩn bị',
  IN_PROGRESS: 'Đang tiến hành',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
}

export const USER_ROLE = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  STAFF: 'STAFF',
  BOD: 'BOD',
}

export const USER_ROLE_LABELS = {
  ADMIN: 'Quản trị hệ thống',
  MANAGER: 'Quản lý',
  STAFF: 'Nhân viên',
  BOD: 'Ban giám đốc',
}

export const DEPARTMENT = {
  DESIGN: 'DESIGN',
  TECHNICAL: 'TECHNICAL',
  CONSTRUCTION: 'CONSTRUCTION',
}

export const DEPARTMENT_LABELS = {
  DESIGN: 'Thiết kế',
  TECHNICAL: 'Kỹ thuật',
  CONSTRUCTION: 'Thi công',
}

export const BRANCH = {
  NORTH: 'NORTH',
  CENTRAL: 'CENTRAL',
  SOUTH: 'SOUTH',
}

export const BRANCH_LABELS = {
  NORTH: 'Miền Bắc',
  CENTRAL: 'Miền Trung',
  SOUTH: 'Miền Nam',
}

export const PROJECT_ROLE = {
  LEAD: 'LEAD',
  DEPUTY: 'DEPUTY',
  SUPERVISOR: 'SUPERVISOR',
  DESIGNER: 'DESIGNER',
  WORKER: 'WORKER',
}

export const PROJECT_ROLE_LABELS = {
  LEAD: 'Trưởng dự án',
  DEPUTY: 'Phó dự án',
  SUPERVISOR: 'Giám sát',
  DESIGNER: 'Thiết kế',
  WORKER: 'Thợ thi công',
}

export const PROJECT_TYPE = {
  RESIDENTIAL: 'RESIDENTIAL',
  COMMERCIAL: 'COMMERCIAL',
  OFFICE: 'OFFICE',
  OTHER: 'OTHER',
}

export const PROJECT_TYPE_LABELS = {
  RESIDENTIAL: 'Nhà ở',
  COMMERCIAL: 'Thương mại',
  OFFICE: 'Văn phòng',
  OTHER: 'Khác',
}

export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
}

export const PRIORITY_LABELS = {
  LOW: 'Thấp',
  MEDIUM: 'Trung bình',
  HIGH: 'Cao',
  URGENT: 'Khẩn cấp',
}

export const PRIORITY_WEIGHT = {
  [PRIORITY.URGENT]: 2.0,
  [PRIORITY.HIGH]: 1.5,
  [PRIORITY.MEDIUM]: 1.0,
  [PRIORITY.LOW]: 0.7,
}

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
export const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf']

// Activity Log Labels
export const ACTIVITY_ACTION_LABELS = {
  CREATE: 'Tạo mới',
  UPDATE: 'Cập nhật',
  DELETE: 'Xóa',
  STATUS_CHANGE: 'Đổi trạng thái',
  UPLOAD: 'Tải lên minh chứng',
  REVIEW: 'Nghiệm thu',
  COMMENT: 'Bình luận',
  // Hai hành động dưới chỉ có trong dữ liệu mẫu cũ.
  SUBMIT: 'Gửi duyệt',
  UPDATE_STATUS: 'Cập nhật trạng thái',
}

export const ENTITY_TYPE_LABELS = {
  PROJECT: 'Dự án',
  TASK: 'Công việc',
  USER: 'Tài khoản',
  REVIEW: 'Nghiệm thu',
  EVIDENCE: 'Bằng chứng',
  COMMENT: 'Bình luận',
  CUSTOMER: 'Khách hàng',
  CONTRACT: 'Hợp đồng',
  BOQ_ITEM: 'Hạng mục dự toán',
  CHANGE_ORDER: 'Phiếu phát sinh',
  MATERIAL_REQUEST: 'Đề xuất vật tư',
  WARRANTY_REQUEST: 'Yêu cầu bảo hành',
  WARRANTY_HANDOVER: 'Mốc bàn giao',
}

// Nhóm màu của StatusBadge (DESIGN.md mục 6.4):
// neutral · info · warning · success · danger
export const TASK_STATUS_TONES = {
  TODO: 'neutral',
  IN_PROGRESS: 'info',
  PENDING_REVIEW: 'warning',
  DONE: 'success',
  CANCELLED: 'neutral',
}

export const PROJECT_STATUS_TONES = {
  PLANNING: 'neutral',
  IN_PROGRESS: 'info',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
}

export const CONTRACT_STATUS_LABELS = {
  DRAFT: 'Nháp',
  SIGNED: 'Đã ký',
}

export const CONTRACT_STATUS_TONES = {
  DRAFT: 'neutral',
  SIGNED: 'success',
}

export const CHANGE_ORDER_STATUS_LABELS = {
  DRAFT: 'Nháp',
  PENDING_CUSTOMER: 'Chờ khách duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
  CANCELLED: 'Đã hủy',
}

export const CHANGE_ORDER_STATUS_TONES = {
  DRAFT: 'neutral',
  PENDING_CUSTOMER: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
}

export const DESIGN_VERSION_STATUS_LABELS = {
  PENDING_CUSTOMER: 'Chờ khách duyệt',
  APPROVED: 'Khách đã duyệt',
  CHANGES_REQUESTED: 'Khách yêu cầu sửa',
  SUPERSEDED: 'Đã có bản mới',
}

export const DESIGN_VERSION_STATUS_TONES = {
  PENDING_CUSTOMER: 'warning',
  APPROVED: 'success',
  CHANGES_REQUESTED: 'danger',
  SUPERSEDED: 'neutral',
}

export const ACCEPTANCE_STATUS = {
  DRAFT: { label: 'Nháp', tone: 'neutral' },
  PENDING_CUSTOMER: { label: 'Chờ khách xác nhận', tone: 'warning', action: 'gửi phiếu' },
  CHANGES_REQUESTED: { label: 'Cần xử lý lại', tone: 'danger', action: 'yêu cầu xử lý lại' },
  CONFIRMED: { label: 'Đã nghiệm thu', tone: 'success', action: 'xác nhận nghiệm thu' },
};

export const PAYMENT_STATUS = {
  NOT_DUE: { label: 'Chưa đến hạn', tone: 'neutral' },
  DUE: { label: 'Đến hạn', tone: 'warning' },
  PARTIAL: { label: 'Thu một phần', tone: 'warning' },
  PAID: { label: 'Đã thu đủ', tone: 'success' },
};

export const PAYMENT_DUE_TYPE = {
  DATE: 'Theo ngày',
  ACCEPTANCE: 'Sau nghiệm thu',
  WARRANTY_END: 'Hết hạn bảo hành',
};

export const MATERIAL_REQUEST_STATUS = {
  PENDING: { label: 'Chờ duyệt', tone: 'warning' },
  APPROVED: { label: 'Đã duyệt', tone: 'success' },
  REJECTED: { label: 'Từ chối', tone: 'danger' },
};

export const WARRANTY_STATUS = {
  PENDING: { label: 'Chờ tiếp nhận', tone: 'warning' },
  IN_PROGRESS: { label: 'Đang xử lý', tone: 'info' },
  RESOLVED: { label: 'Đã xử lý', tone: 'success' },
  REJECTED: { label: 'Từ chối', tone: 'danger' },
};
