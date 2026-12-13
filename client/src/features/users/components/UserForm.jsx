import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { BRANCH_LABELS, DEPARTMENT_LABELS, USER_ROLE_LABELS } from '../../../lib/constants';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const initialData = (user) => ({
  fullName: user?.fullName ?? '',
  email: user?.email ?? '',
  password: '',
  phone: user?.phone ?? '',
  position: user?.position ?? '',
  role: user?.role ?? 'STAFF',
  department: user?.department ?? '',
  branch: user?.branch ?? '',
  status: user?.status ?? 'ACTIVE',
});

const FORM_ID = 'user-form';

// Panel tạo/sửa tài khoản. Nội dung chỉ mount khi mở nên state tự reset mỗi lần mở.
export default function UserForm({ isOpen, onClose, onDelete, user = null }) {
  const isEdit = Boolean(user);
  const [dirty, setDirty] = useState(false);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const pending = createUser.isPending || updateUser.isPending;

  const close = () => {
    setDirty(false);
    onClose();
  };

  const submit = (payload) => {
    if (isEdit) updateUser.mutate({ id: user.id, data: payload }, { onSuccess: close });
    else createUser.mutate(payload, { onSuccess: close });
  };

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={isEdit ? 'Sửa tài khoản' : 'Tạo tài khoản'}
      dirty={dirty}
      footer={
        <>
          {isEdit && (
            <Button variant="ghost" icon={Trash2} className="mr-auto" onClick={() => onDelete(user)}>
              Xóa
            </Button>
          )}
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={pending}>
            {isEdit ? 'Lưu thay đổi' : 'Tạo tài khoản'}
          </Button>
        </>
      }
    >
      {isOpen && <UserFormBody user={user} onSubmit={submit} pending={pending} onDirty={() => setDirty(true)} />}
    </Drawer>
  );
}

function UserFormBody({ user, onSubmit, pending, onDirty }) {
  const isEdit = Boolean(user);
  const [form, setForm] = useState(() => initialData(user));
  const [errors, setErrors] = useState({});

  const onText = (field) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Nhập họ và tên';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = 'Nhập email hợp lệ, ví dụ ten@housef.vn';
    if ((!isEdit || form.password) && form.password.length < 6) nextErrors.password = 'Mật khẩu tối thiểu 6 ký tự';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    // Trường tuỳ chọn để trống gửi null để xoá giá trị cũ; mật khẩu trống khi sửa thì không gửi.
    const payload = { ...form, fullName: form.fullName.trim(), email: form.email.trim() };
    ['phone', 'position', 'department', 'branch'].forEach((key) => {
      if (payload[key] === '') payload[key] = null;
    });
    if (!payload.password) delete payload.password;
    if (!isEdit) delete payload.status;
    onSubmit(payload);
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-6">
        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-text">Thông tin cá nhân</h3>
          <Input label="Họ và tên" required value={form.fullName} onChange={onText('fullName')} error={errors.fullName} autoComplete="off" />
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Số điện thoại" type="tel" value={form.phone} onChange={onText('phone')} autoComplete="off" />
            <Input label="Chức vụ" value={form.position} onChange={onText('position')} placeholder="Ví dụ: Kỹ sư giám sát" />
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-text">Đăng nhập</h3>
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={onText('email')}
            error={errors.email}
            autoComplete="off"
            spellCheck={false}
          />
          <Input
            label={isEdit ? 'Mật khẩu mới' : 'Mật khẩu'}
            type="password"
            required={!isEdit}
            value={form.password}
            onChange={onText('password')}
            error={errors.password}
            hint={isEdit ? 'Để trống nếu không đổi mật khẩu.' : 'Tối thiểu 6 ký tự.'}
            autoComplete="new-password"
          />
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-text">Phân quyền</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Vai trò" required value={form.role} onChange={onText('role')} options={toOptions(USER_ROLE_LABELS)} />
            <Select
              label="Chi nhánh"
              value={form.branch}
              onChange={onText('branch')}
              options={[{ value: '', label: 'Không có' }, ...toOptions(BRANCH_LABELS)]}
            />
            <Select
              label="Phòng ban"
              value={form.department}
              onChange={onText('department')}
              options={[{ value: '', label: 'Không có' }, ...toOptions(DEPARTMENT_LABELS)]}
            />
            {isEdit && (
              <Select
                label="Trạng thái"
                value={form.status}
                onChange={onText('status')}
                options={[
                  { value: 'ACTIVE', label: 'Đang hoạt động' },
                  { value: 'LOCKED', label: 'Đã khóa' },
                ]}
              />
            )}
          </div>
        </section>
      </fieldset>
    </form>
  );
}
