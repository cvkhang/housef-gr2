import { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';
import { BRANCH_LABELS } from '../../../lib/constants';

const ROLE_OPTIONS = [
  { value: 'STAFF', label: 'Nhân viên (STAFF)' },
  { value: 'MANAGER', label: 'Quản lý (MANAGER)' },
  { value: 'BOD', label: 'Ban Giám đốc (BOD)' },
  { value: 'ADMIN', label: 'Quản trị viên (ADMIN)' },
];

const DEPARTMENT_OPTIONS = [
  { value: '', label: 'Không xác định' },
  { value: 'DESIGN', label: 'Phòng Thiết kế' },
  { value: 'TECHNICAL', label: 'Phòng Kỹ thuật' },
  { value: 'CONSTRUCTION', label: 'Phòng Thi công' },
];

const DEFAULT_FORM = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  position: '',
  role: 'STAFF',
  department: '',
  branch: '',
  status: 'ACTIVE',
};

// Chỉ mount nội dung khi mở: hook luôn được gọi theo cùng thứ tự và state tự reset mỗi lần mở.
export default function UserForm(props) {
  if (!props.isOpen) return null;
  return <UserFormContent {...props} />;
}

function UserFormContent({ onClose, user = null }) {

  const isEdit = !!user;
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const isPending = isCreating || isUpdating;

  const [form, setForm] = useState(() => user ? {
    fullName: user.fullName || '',
    email: user.email || '',
    password: '',
    phone: user.phone || '',
    position: user.position || '',
    role: user.role || 'STAFF',
    department: user.department || '',
    branch: user.branch || '',
    status: user.status || 'ACTIVE',
  } : DEFAULT_FORM);

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    // Cleanup empty optional fields
    Object.keys(payload).forEach(k => { if (payload[k] === '') payload[k] = null; });
    // Don't send empty password on edit
    if (isEdit && !payload.password) delete payload.password;

    if (isEdit) {
      updateUser({ id: user.id, data: payload }, { onSuccess: onClose });
    } else {
      createUser(payload, { onSuccess: onClose });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-md">
      <div className="bg-surface-container-low w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 z-50 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
          <X size={22} />
        </button>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-on-surface">
              {isEdit ? 'Cập nhật tài khoản' : 'Tạo tài khoản mới'}
            </h2>
            <p className="text-on-surface-variant text-sm mt-1">
              {isEdit ? 'Chỉnh sửa thông tin người dùng trong hệ thống.' : 'Thêm nhân sự mới vào Housef.'}
            </p>
          </div>

          {/* Section: Thông tin cơ bản */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b border-outline-variant/10 pb-2">
              Thông tin cơ bản
            </p>

            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Họ và tên *</label>
              <input required value={form.fullName} onChange={e => update('fullName', e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                placeholder="VD: Nguyễn Văn A" />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Email *</label>
                <input required type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: user@housef.vn" />
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">
                  {isEdit ? 'Mật khẩu mới (tuỳ chọn)' : 'Mật khẩu *'}
                </label>
                <input
                  type="password"
                  required={!isEdit}
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder={isEdit ? 'Bỏ trống nếu không đổi' : 'Tối thiểu 6 ký tự'}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Số điện thoại</label>
                <input value={form.phone} onChange={e => update('phone', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="0912 345 678" />
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Chức vụ</label>
                <input value={form.position} onChange={e => update('position', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: Kỹ sư Xây dựng" />
              </div>
            </div>
          </div>

          {/* Section: Phân quyền & Chi nhánh */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b border-outline-variant/10 pb-2">
              Phân quyền & Tổ chức
            </p>

            <div className="grid grid-cols-2 gap-5">
              {/* Role */}
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Vai trò *</label>
                <div className="relative">
                  <select value={form.role} onChange={e => update('role', e.target.value)}
                    className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer">
                    {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                </div>
              </div>
              {/* Department */}
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Phòng ban</label>
                <div className="relative">
                  <select value={form.department || ''} onChange={e => update('department', e.target.value)}
                    className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer">
                    {DEPARTMENT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              {/* Branch */}
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Chi nhánh</label>
                <div className="relative">
                  <select value={form.branch || ''} onChange={e => update('branch', e.target.value)}
                    className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer">
                    <option value="">-- Không xác định --</option>
                    {Object.entries(BRANCH_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                </div>
              </div>
              {/* Status (edit only) */}
              {isEdit && (
                <div className="space-y-2">
                  <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Trạng thái</label>
                  <div className="relative">
                    <select value={form.status} onChange={e => update('status', e.target.value)}
                      className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer">
                      <option value="ACTIVE">Đang hoạt động</option>
                      <option value="LOCKED">Đã khóa</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" disabled={isPending}
              className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-widest text-xs hover:brightness-110 transition-colors disabled:opacity-50 cursor-pointer">
              {isPending ? 'Đang xử lý...' : isEdit ? 'Lưu cập nhật' : 'Tạo tài khoản'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
